// عمليات الشجرة — دوال نقية (تعيد نسخة جديدة ولا تغيّر الأصل).
// الجذر = مصفوفة أبناء الصفحة، ومعرّفه الافتراضي 'root'. العمق: أبناء الجذر = 1.

import { MAX_DEPTH, isContainer, newId } from '../schema/nodes'

export const ROOT = 'root'

// { node, parentId, index, depth, path } أو null
export function find(list, id, parentId = ROOT, depth = 1, path = []) {
  for (let i = 0; i < list.length; i++) {
    const node = list[i]
    if (node.id === id) return { node, parentId, index: i, depth, path }
    if (node.children) {
      const hit = find(node.children, id, node.id, depth + 1, [...path, node])
      if (hit) return hit
    }
  }
  return null
}

export function childrenOf(list, parentId) {
  if (parentId === ROOT) return list
  return find(list, parentId)?.node.children ?? null
}

// يطبق fn على مصفوفة أبناء parentId
export function mapChildren(list, parentId, fn) {
  if (parentId === ROOT) return fn(list)
  return list.map((node) => {
    if (node.id === parentId) return { ...node, children: fn(node.children || []) }
    if (node.children) return { ...node, children: mapChildren(node.children, parentId, fn) }
    return node
  })
}

export function updateNode(list, id, fn) {
  return list.map((node) => {
    if (node.id === id) return fn(node)
    if (node.children) return { ...node, children: updateNode(node.children, id, fn) }
    return node
  })
}

export function removeNode(list, id) {
  return list.filter((n) => n.id !== id).map((n) => (n.children ? { ...n, children: removeNode(n.children, id) } : n))
}

// أعمق مستوى حاويات داخل عقدة (العقدة نفسها = 1 إن كانت حاوية)
export function containerHeight(node) {
  if (!isContainer(node.type)) return 0
  return 1 + Math.max(0, ...(node.children || []).map(containerHeight))
}

export const countNodes = (list) => list.reduce((s, n) => s + 1 + (n.children ? countNodes(n.children) : 0), 0)

// هل يمكن وضع node كابن لـ parentId؟ (العمق + لا حاوية داخل نفسها)
export function canPlace(list, parentId, node) {
  let depth = 1
  if (parentId !== ROOT) {
    const p = find(list, parentId)
    if (!p || !isContainer(p.node.type)) return false
    if (p.node.id === node.id || p.path.some((a) => a.id === node.id)) return false
    depth = p.depth + 1
  }
  return depth - 1 + containerHeight(node) <= MAX_DEPTH
}

export function insertNode(list, parentId, index, node) {
  return mapChildren(list, parentId, (kids) => {
    const i = index == null || index < 0 || index > kids.length ? kids.length : index
    return [...kids.slice(0, i), node, ...kids.slice(i)]
  })
}

// نقل عقدة لتأخذ مكان «over» (في نفس الأب أو أب آخر). يرفض العمق الزائد أو النقل داخل نفسها.
export function moveNode(list, id, overId) {
  if (id === overId) return list
  const from = find(list, id)
  const to = find(list, overId)
  if (!from || !to) return list
  if (to.path.some((a) => a.id === id)) return list // over داخل العقدة المنقولة
  if (from.parentId === to.parentId) {
    return mapChildren(list, from.parentId, (kids) => {
      const next = [...kids]
      const [item] = next.splice(from.index, 1)
      next.splice(to.index, 0, item)
      return next
    })
  }
  const without = removeNode(list, id)
  if (!canPlace(without, to.parentId, from.node)) return list
  const target = find(without, overId)
  return insertNode(without, to.parentId, target ? target.index : null, from.node)
}

// نسخة عميقة بمعرّفات جديدة
export function cloneWithIds(node) {
  const copy = { ...node, id: newId(), settings: structuredClone(node.settings), visibility: { ...node.visibility } }
  if (node.children) copy.children = node.children.map(cloneWithIds)
  return copy
}

// تغليف عقدة بحاوية جديدة في نفس مكانها (Ctrl+G مثل Figma)
export function wrapNode(list, id, wrapper) {
  const hit = find(list, id)
  if (!hit) return list
  const replaced = mapChildren(list, hit.parentId, (kids) => kids.map((n) => (n.id === id ? { ...wrapper, children: [n] } : n)))
  // العمق: الحاوية الجديدة تزيد مستوى للعقدة وكل ما تحتها
  if (hit.depth - 1 + 1 + containerHeight(hit.node) > MAX_DEPTH) return list
  return replaced
}

// فك حاوية: أبناؤها يأخذون مكانها (Ctrl+Shift+G)
export function unwrapNode(list, id) {
  const hit = find(list, id)
  if (!hit || !isContainer(hit.node.type)) return list
  return mapChildren(list, hit.parentId, (kids) => {
    const i = kids.findIndex((n) => n.id === id)
    return [...kids.slice(0, i), ...(hit.node.children || []), ...kids.slice(i + 1)]
  })
}

// تحريك عقدة خطوة بين إخوتها (dir = -1 أعلى، +1 أسفل)
export function shiftNode(list, id, dir) {
  const hit = find(list, id)
  if (!hit) return list
  const j = hit.index + dir
  return mapChildren(list, hit.parentId, (kids) => {
    if (j < 0 || j >= kids.length) return kids
    const next = [...kids]
    ;[next[hit.index], next[j]] = [next[j], next[hit.index]]
    return next
  })
}
