// رمز العنصر (4 أحرف) — نفس دالة الـ API (md-store-api/src/store/design-ops.ts nodeCode).
// يظهر على صفحة «شاهد متجرك يُبنى»، والتاجر يقتبسه لـ Claude («غيّر K7QD»).
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export function nodeCode(id) {
  const s = String(id || '')
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 }
  let out = ''
  for (let i = 0; i < 4; i++) { out += CODE_ABC[h & 31]; h >>>= 5 }
  return out
}
