// تحويل بين شجرتنا (ملف الإعدادات) وبيانات Puck — بلا فقدان.
// حقول داخلية لـ Puck فقط (لا تُحفظ في ملفنا): _vis (= visibility)، _name، _tool، _parent، _depth
import { NODE_TYPES, migrateTokens, topbarOf } from '../core/schema/nodes.js'
import { normalizeHeader } from '../core/schema/headers.js'
import { normalizeFooter } from '../core/schema/footers.js'

export const PRESET_PREFIX = 'preset_'

export function nodeToItem(n, keepId = true) {
  const props = { ...n.settings, _vis: { mobile: n.visibility?.mobile !== false, desktop: n.visibility?.desktop !== false } }
  if (keepId) props.id = n.id
  if (n.name) props._name = n.name
  if (NODE_TYPES[n.type]?.container) props.content = (n.children || []).map((c) => nodeToItem(c, keepId))
  return { type: n.type, props }
}

export function itemToNode(item) {
  const { id, content, _vis, _name, _tool, _parent, _depth, _preset, _shared, ...settings } = item.props || {}
  const type = item.type.startsWith(PRESET_PREFIX) ? 'container' : item.type
  const node = { id, type, settings, visibility: { mobile: _vis?.mobile !== false, desktop: _vis?.desktop !== false } }
  if (_name) node.name = _name
  if (NODE_TYPES[type]?.container) node.children = (content || []).map(itemToNode)
  return node
}

// صفحة واحدة في Puck في كل مرة (page = home | product | رابط صفحة إضافية).
// الشريط العلوي والفوتر مشتركان: يظهران أول وآخر عنصر في كل صفحة، وتعديلهما يُكتب في site.header/footer.
// إعدادات الصفحة (إخفاء الشريط/الفوتر فيها) في root مع ألوان المتجر.
const SHARED = ['topbar', 'header', 'footer']
const PAGE_KEYS = ['_hideHeader', '_hideFooter']

export const toPuck = (site, page = 'home') => {
  const pg = site.pages[page] || {}
  return {
    root: { props: { ...migrateTokens(site.tokens), _hideHeader: !!pg.hideHeader, _hideFooter: !!pg.hideFooter } },
    content: [
      nodeToItem(topbarOf(site)),
      // الشريط حاوية: صيغ سابقة (إعدادات فقط / حاوية واحدة بداخله) تُحوَّل
      nodeToItem({ ...site.header, id: 'header', ...normalizeHeader(site.header) }),
      ...(pg.children || []).map((n) => nodeToItem(n)),
      nodeToItem({ ...site.footer, id: 'footer', ...normalizeFooter(site.footer) }),
    ],
  }
}

export const fromPuck = (data, base, page = 'home') => {
  const items = data.content || []
  const shared = (type) => {
    const it = items.find((x) => x.type === type)
    if (!it) return base[type]
    const node = itemToNode(it)
    return { ...(type === 'topbar' ? { id: 'topbar', type: 'topbar' } : {}), ...base[type], settings: node.settings, ...(node.children ? { children: node.children } : {}) }
  }
  const { _hideHeader, _hideFooter, ...tokens } = data.root?.props || {}
  return {
    ...base,
    tokens: { ...base.tokens, ...Object.fromEntries(Object.entries(tokens).filter(([k]) => !PAGE_KEYS.includes(k) && !k.startsWith('_g_'))) },
    topbar: shared('topbar'),
    header: shared('header'),
    footer: shared('footer'),
    pages: {
      ...base.pages,
      [page]: {
        ...base.pages[page],
        children: items.filter((x) => !SHARED.includes(x.type)).map(itemToNode),
        ...(_hideHeader ? { hideHeader: true } : { hideHeader: undefined }),
        ...(_hideFooter ? { hideFooter: true } : { hideFooter: undefined }),
      },
    },
  }
}
