// بيانات المتجر الحقيقية لمعاينة المحرر (نفس ما يقرؤه المتجر: GET /stores/domain/:domain).
// تملؤها صفحة المحرر في لوحة التحكم مرة واحدة عند الفتح — بدونها تبقى قيم المثال.
let S = null

export const setSampleStore = (store) => { S = store || null }
export const sampleStore = () => S

const strip = (x) => String(x || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
export const imageOf = (p) => p?.productImage || p?.imagesProduct?.[0]?.imageUrl || ''
export const money = (n) => Number(n || 0).toLocaleString('en-US')
export const currency = () => S?.currency || 'DZD'

// {{…}} في نصوص التاجر ← قيمة من المتجر (فارغ = لا قيمة حقيقية، يُستعمل المثال)
export function storeValue(key) {
  if (!S) return ''
  if (key === 'hero.title') return strip(S.hero?.title)
  if (key === 'hero.subtitle') return strip(S.hero?.subtitle)
  if (key === 'hero.image') return S.hero?.imageUrl || ''
  if (key === 'store.name') return S.name || ''
  if (key === 'store.about') return strip(S.hero?.subtitle).slice(0, 120)
  return ''
}
export const storeProducts = () => (Array.isArray(S?.products) ? S.products : [])
export const storeCategories = () => (Array.isArray(S?.categories) ? S.categories : [])
export const storeBundles = () => (Array.isArray(S?.bundles) ? S.bundles : [])
export const storeLogo = () => {
  const l = S?.design?.logoUrl
  return l && l !== '/default-logo.png' ? l : ''
}
export const storeTopBar = () => (S?.topBar?.enabled ? strip(S.topBar.text) : '')
export const storeContact = () => S?.contact || {}
