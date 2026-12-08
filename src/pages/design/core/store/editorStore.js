import { create } from 'zustand'
import { LIMITS, MAX_DEPTH, NODE_TYPES, createNode, isContainer } from '../schema/nodes'
import { buildPreset, defaultSite } from '../schema/presets'
import {
  ROOT, canPlace, childrenOf, cloneWithIds, containerHeight, countNodes, find, insertNode, moveNode, removeNode, shiftNode, unwrapNode, updateNode, wrapNode,
} from '../lib/tree'

const HISTORY_MAX = 100
const MERGE_MS = 800 // كتابة متتالية في نفس الحقل = خطوة تراجع واحدة

const isFixed = (id) => id === 'header' || id === 'footer'

// أبناء الصفحة الحالية ↔ الموقع
const kidsOf = (site, page) => site.pages[page]?.children ?? []
const withKids = (site, page, children) => ({ ...site, pages: { ...site.pages, [page]: { ...site.pages[page], children } } })

// تعديل عقدة واحدة (header/footer خارج الشجرة)
function mapNode(site, page, id, fn) {
  if (id === 'header') return { ...site, header: fn(site.header) }
  if (id === 'footer') return { ...site, footer: fn(site.footer) }
  return withKids(site, page, updateNode(kidsOf(site, page), id, fn))
}

// زر «إضافة» أسفل الطبقات = قسم جديد في الصفحة: بعد القسم الخارجي الذي فيه التحديد، وإلا آخر الصفحة.
// (الإضافة داخل حاوية تكون من زر + بجانبها أو من لوحة إعداداتها)
export function insertionPoint(site, page, selectedId) {
  const list = kidsOf(site, page)
  const hit = selectedId && !isFixed(selectedId) ? find(list, selectedId) : null
  if (!hit) return { parentId: ROOT, index: null }
  const top = hit.path[0] ?? hit.node
  return { parentId: ROOT, index: list.findIndex((n) => n.id === top.id) + 1 }
}

export const useEditor = create((set, get) => ({
  site: defaultSite(),
  page: 'home',
  selectedId: null,
  expanded: {}, // حاويات مفتوحة في شجرة الطبقات
  device: 'desktop', // desktop | mobile
  panels: { sections: true, settings: true },
  catalog: [], // منتجات المتجر لاختيارها في عنصر المنتجات
  pageLinks: [], // صفحات التاجر الإضافية [{ label, href }] — لاختيارها في روابط القائمة والفوتر
  setPageLinks(pageLinks) { set({ pageLinks }) },
  clipboard: null, // عقدة منسوخة (Ctrl+C) — تُلصق بمعرّفات جديدة
  showShortcuts: false,
  setShowShortcuts(v) { set({ showShortcuts: v }) },
  notice: null, // رسالة قصيرة (مثلاً: رفض إضافة بسبب العمق)
  past: [],
  future: [],
  lastKey: null,
  lastAt: 0,
  dirty: false,

  commit(next, key = null) {
    const { site, past, lastKey, lastAt } = get()
    const now = Date.now()
    const merge = key && key === lastKey && now - lastAt < MERGE_MS
    set({ site: next, past: merge ? past : [...past, site].slice(-HISTORY_MAX), future: [], lastKey: key, lastAt: now, dirty: true })
  },

  load(site) { set({ site, past: [], future: [], selectedId: null, dirty: false, lastKey: null }) },
  markSaved() { set({ dirty: false }) },
  setCatalog(catalog) { set({ catalog }) },
  setNotice(notice) { set({ notice }) },

  // اختيار عقدة: يفتح آباءها في الشجرة ويُظهر لوحة الإعدادات
  select(id) {
    const { site, page, expanded, panels } = get()
    const hit = id && !isFixed(id) && id !== 'tokens' ? find(kidsOf(site, page), id) : null
    const open = { ...expanded }
    hit?.path.forEach((a) => { open[a.id] = true })
    set({ selectedId: id, expanded: open, panels: id ? { ...panels, settings: true } : panels })
  },
  toggleExpanded(id) { set((st) => ({ expanded: { ...st.expanded, [id]: !st.expanded[id] } })) },
  setDevice(device) { set({ device }) },
  togglePanel(name) { set((st) => ({ panels: { ...st.panels, [name]: !st.panels[name] } })) },

  undo() {
    const { past, site, future } = get()
    if (!past.length) return
    set({ site: past[past.length - 1], past: past.slice(0, -1), future: [site, ...future], lastKey: null, dirty: true })
  },
  redo() {
    const { past, site, future } = get()
    if (!future.length) return
    set({ site: future[0], future: future.slice(1), past: [...past, site], lastKey: null, dirty: true })
  },

  setToken(key, value) {
    const { site, commit } = get()
    commit({ ...site, tokens: { ...site.tokens, [key]: value } }, `token:${key}`)
  },
  setSetting(id, key, value) {
    const { site, page, commit } = get()
    commit(mapNode(site, page, id, (n) => ({ ...n, settings: { ...n.settings, [key]: value } })), `${id}:${key}`)
  },
  setSettings(id, patch) {
    const { site, page, commit } = get()
    commit(mapNode(site, page, id, (n) => ({ ...n, settings: { ...n.settings, ...patch } })))
  },
  setVisibility(id, device, on) {
    const { site, page, commit } = get()
    commit(mapNode(site, page, id, (n) => ({ ...n, visibility: { ...n.visibility, [device]: on } })))
  },
  toggleHidden(id) {
    const { site, page, commit } = get()
    commit(mapNode(site, page, id, (n) => {
      const hidden = !n.visibility.mobile && !n.visibility.desktop
      return { ...n, visibility: { mobile: hidden, desktop: hidden } }
    }))
  },

  // إضافة عقدة جاهزة (عنصر أو تصميم) في مكان محدد — false إن رُفضت (العمق/الحد)
  insert(node, parentId = ROOT, index = null) {
    const { site, page, commit, expanded } = get()
    const list = kidsOf(site, page)
    if (countNodes(list) + countNodes([node]) > LIMITS.nodesPerPage) {
      set({ notice: 'وصلت الصفحة للحد الأقصى من العناصر' })
      return false
    }
    if (!canPlace(list, parentId, node)) {
      set({ notice: 'لا يمكن الإضافة هنا: الحاويات متداخلة أكثر من اللازم (4 مستويات)' })
      return false
    }
    commit(withKids(site, page, insertNode(list, parentId, index, node)))
    set({ selectedId: node.id, expanded: { ...expanded, ...(parentId !== ROOT ? { [parentId]: true } : {}), [node.id]: true } })
    return true
  },
  addElement(type, parentId, index) {
    if (!NODE_TYPES[type] || NODE_TYPES[type].fixed) return false
    return get().insert(createNode(type), parentId, index)
  },
  addPreset(presetId, parentId, index) {
    const node = buildPreset(presetId)
    return node ? get().insert(node, parentId, index) : false
  },

  // ── اختصارات لوحة المفاتيح (مثل Figma) ──
  copyNode(id) {
    const { site, page } = get()
    const hit = id && find(kidsOf(site, page), id)
    if (hit) set({ clipboard: structuredClone(hit.node), notice: null })
    return !!hit
  },
  cutNode(id) {
    if (get().copyNode(id)) get().removeNode(id)
  },
  // لصق: داخل الحاوية المحددة، أو بعد العنصر المحدد، أو آخر الصفحة
  paste() {
    const { clipboard, site, page, selectedId } = get()
    if (!clipboard) return
    const list = kidsOf(site, page)
    const hit = selectedId && !isFixed(selectedId) ? find(list, selectedId) : null
    const node = cloneWithIds(clipboard)
    if (hit && isContainer(hit.node.type) && canPlace(list, hit.node.id, node)) get().insert(node, hit.node.id, null)
    else if (hit) get().insert(node, hit.parentId, hit.index + 1)
    else get().insert(node, ROOT, null)
  },
  wrapInContainer(id, direction = 'column') {
    const { site, page, commit } = get()
    const list = kidsOf(site, page)
    const wrapper = createNode('container', { direction, padding: 'none' })
    const next = wrapNode(list, id, wrapper)
    if (next === list) { set({ notice: 'لا يمكن التغليف هنا: الحاويات متداخلة أكثر من اللازم (4 مستويات)' }); return }
    commit(withKids(site, page, next))
    set((st) => ({ selectedId: wrapper.id, expanded: { ...st.expanded, [wrapper.id]: true } }))
  },
  unwrapContainer(id) {
    const { site, page, commit } = get()
    const list = kidsOf(site, page)
    const hit = find(list, id)
    if (!hit || !isContainer(hit.node.type)) return
    commit(withKids(site, page, unwrapNode(list, id)))
    set({ selectedId: hit.node.children?.[0]?.id ?? (hit.parentId !== ROOT ? hit.parentId : null) })
  },
  shiftSelected(dir) {
    const { site, page, commit, selectedId } = get()
    if (!selectedId || isFixed(selectedId)) return
    const list = kidsOf(site, page)
    const next = shiftNode(list, selectedId, dir)
    if (next !== list) commit(withKids(site, page, next))
  },
  // تنقّل: الأب (Esc)، أول ابن (Enter)، الأخ السابق/التالي (Shift+Tab / Tab)
  selectRelative(rel) {
    const { site, page, selectedId } = get()
    const list = kidsOf(site, page)
    if (!selectedId || isFixed(selectedId) || selectedId === 'tokens') {
      if (rel === 'next' && list[0]) get().select(list[0].id)
      return
    }
    const hit = find(list, selectedId)
    if (!hit) return
    if (rel === 'parent') return get().select(hit.parentId !== ROOT ? hit.parentId : null)
    if (rel === 'child') return hit.node.children?.[0] && get().select(hit.node.children[0].id)
    const sibs = hit.parentId === ROOT ? list : find(list, hit.parentId).node.children
    const j = hit.index + (rel === 'next' ? 1 : -1)
    if (sibs[j]) get().select(sibs[j].id)
  },
  // محاذاة من لوحة المفاتيح: side = left|hcenter|right|top|vcenter|bottom (فيزيائي، مثل Figma)
  alignSelected(side) {
    const { site, page, selectedId } = get()
    const node = selectedId && !isFixed(selectedId) ? find(kidsOf(site, page), selectedId)?.node : null
    if (!node) return
    // الواجهة RTL: اليسار = النهاية، اليمين = البداية
    const x = { left: 'end', hcenter: 'center', right: 'start' }[side]
    const y = { top: 'start', vcenter: 'center', bottom: 'end' }[side]
    if (isContainer(node.type)) {
      if (x) get().setSetting(node.id, 'alignX', x)
      if (y) get().setSetting(node.id, 'alignY', y)
    } else if (x && NODE_TYPES[node.type].fields.some((f) => f.key === 'align')) {
      get().setSetting(node.id, 'align', x)
    }
  },

  // تقسيم حاوية بخط: 'v' عمودي ← جزءان جنباً إلى جنب، 'h' أفقي ← جزءان فوق بعض.
  // تقسيم ثانٍ بنفس الاتجاه يضيف جزءاً بدل التداخل. المحتوى الموجود ينتقل للجزء الأول.
  splitCell(id, axis) {
    const { site, page, commit, expanded } = get()
    const list = kidsOf(site, page)
    const hit = find(list, id)
    if (!hit || !isContainer(hit.node.type)) return false
    const node = hit.node
    const dir = axis === 'v' ? 'row' : 'column'
    const kids = node.children || []
    const cell = (n, children) => ({ ...createNode('container', { padding: 'none', gap: 'sm' }, children), name: `جزء ${n}` })
    // مقسومة = جزءان أو أكثر كلها حاويات. لا تُقسم في الاتجاه الآخر، والحد 6 أجزاء
    const isSplit = kids.length > 1 && kids.every((c) => isContainer(c.type))
    const splitDir = isSplit ? (node.settings.direction === 'row' ? 'v' : 'h') : null
    if (splitDir && splitDir !== axis) {
      set({ notice: `الحاوية مقسومة ${splitDir === 'v' ? 'عمودياً' : 'أفقياً'} — اختر جزءاً لتقسيمه في الاتجاه الآخر` })
      return false
    }
    if (splitDir === axis && kids.length >= 6) {
      set({ notice: 'الحد الأقصى 6 أجزاء في الحاوية' })
      return false
    }
    const alreadyCells = splitDir === axis
    const extra = cell(kids.length + 1)
    const children = alreadyCells ? [...kids, extra] : [cell(1, kids), cell(2)]
    const next = {
      ...node,
      settings: { ...node.settings, direction: dir, ...(axis === 'v' ? { alignY: 'stretch' } : { alignX: 'stretch' }) },
      children,
    }
    if (hit.depth - 1 + containerHeight(next) > MAX_DEPTH) {
      set({ notice: 'لا يمكن التقسيم هنا: الحاويات متداخلة أكثر من اللازم (4 مستويات)' })
      return false
    }
    commit(withKids(site, page, updateNode(list, id, () => next)))
    const target = children[children.length - 1]
    set({ selectedId: target.id, expanded: { ...expanded, [id]: true } })
    return true
  },

  duplicateNode(id) {
    const { site, page } = get()
    const hit = find(kidsOf(site, page), id)
    if (!hit) return
    get().insert(cloneWithIds(hit.node), hit.parentId, hit.index + 1)
  },
  removeNode(id) {
    const { site, page, commit, selectedId } = get()
    if (isFixed(id)) return
    const hit = find(kidsOf(site, page), id)
    if (!hit) return
    commit(withKids(site, page, removeNode(kidsOf(site, page), id)))
    // حُذف المحدد أو أحد آبائه ← نحدد أب المحذوف
    if (selectedId && find([hit.node], selectedId)) set({ selectedId: hit.parentId !== ROOT ? hit.parentId : null })
  },
  moveNode(id, overId) {
    const { site, page, commit } = get()
    const list = kidsOf(site, page)
    const next = moveNode(list, id, overId)
    if (next === list) return
    commit(withKids(site, page, next))
  },
}))

export const selectNode = (state) => {
  const id = state.selectedId
  if (!id || id === 'tokens') return null
  if (id === 'header') return state.site.header
  if (id === 'footer') return state.site.footer
  return find(kidsOf(state.site, state.page), id)?.node ?? null
}

// سلسلة الآباء للعقدة المحددة (للتنقل في لوحة الإعدادات)
export const selectPath = (state) => {
  const id = state.selectedId
  if (!id || isFixed(id) || id === 'tokens') return []
  return find(kidsOf(state.site, state.page), id)?.path ?? []
}

export { ROOT, childrenOf, kidsOf }
