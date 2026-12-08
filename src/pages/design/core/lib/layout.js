// إعدادات الحاوية ← CSS. مرجع واحد: المحرر (Puck) يستعمله، والثيم mds-editable ينسخ نفس المنطق
// حتى يطابق ما يراه التاجر ما يراه الزبون.

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
export const SIZE_RE = /^\d+(\.\d+)?(px|%)$/
const FR_RE = /^(\d+(\.\d+)?)fr$/
// عرض الحاوية: 'Nfr' حصة من المساحة (فارغ = 1fr) · 'N%' / 'Npx' عرض محدد · 'auto' حسب المحتوى ('fit' اسم قديم)
export function sizeKind(w) {
  if (w === 'auto' || w === 'fit') return { kind: 'auto' }
  if (SIZE_RE.test(w || '')) return { kind: 'fixed', value: w }
  const m = FR_RE.exec(w || '')
  return { kind: 'fr', value: m ? Math.min(12, Math.max(0.1, Number(m[1]))) : 1 }
}
const ALIGN = { stretch: 'stretch', start: 'flex-start', center: 'center', end: 'flex-end' }
const JUST = { start: 'flex-start', center: 'center', end: 'flex-end', between: 'space-between' }

export const px = (v, fb = 0) => `${Number.isFinite(Number(v)) ? Number(v) : fb}px`
export const safeImg = (v) => (/^https?:\/\//i.test(v || '') ? v : '')

// ألوان العقدة (فارغ = ألوان المتجر/الأب)
export function colorStyle(st) {
  const o = {}
  if (HEX.test(st.accent || '')) o['--acc'] = st.accent
  if (HEX.test(st.fg || '')) o.color = st.fg
  if (HEX.test(st.bg || '')) o.background = st.bg
  return o
}

// محاذاة فيزيائية (أفقي/عمودي) ← خصائص flex/grid حسب الاتجاه
export function alignStyle(st) {
  const row = st.direction === 'row'
  const X = st.alignX || 'stretch'
  const Y = st.alignY || 'start'
  const items = (v) => (v === 'between' ? 'stretch' : ALIGN[v] ?? 'stretch')
  const content = (v) => (v === 'stretch' ? 'flex-start' : JUST[v] ?? 'flex-start')
  if (row) return { justifyContent: content(X), alignItems: items(Y) }
  return { alignItems: items(X), justifyContent: content(Y) }
}

// تخطيط المحتوى داخل الحاوية (العنصر الذي يحمل الأبناء) — يملأ ارتفاع الصندوق
export function contentStyle(st) {
  const row = st.direction === 'row'
  return {
    flex: '1 1 auto',
    display: 'flex', flexDirection: row ? 'row' : 'column',
    ...(row && st.scrollX ? { flexWrap: 'nowrap', overflowX: 'auto', scrollSnapType: 'x proximity' } : {}),
    gap: px(st.gap, 16),
    ...alignStyle(st),
  }
}

// صندوق الحاوية نفسها (ألوان، حشوة، ارتفاع، حواف، صورة خلفية) + مكانها داخل أبيها
// parent = { direction, scrollX, split } للأب (split = مقسومة إلى أجزاء)، أو null للحاوية الخارجية
export function boxStyle(st, parent) {
  const img = safeImg(st.bgImage)
  const inRow = parent?.direction === 'row'
  const size = sizeKind(st.w)
  return {
    ...colorStyle(st),
    position: 'relative',
    minWidth: 0,
    // الصندوق flex عمودي وطبقة المحتوى داخله flex: 1 — وإلا المحاذاة العمودية لا تعمل مع «أقل ارتفاع»
    display: 'flex',
    flexDirection: 'column',
    padding: `${px(st.padY, 24)} ${px(st.padX, 24)}`,
    '--mds-padx': px(st.padX, 24), // الهاتف: الحشوة الجانبية لا تتجاوز 20px (LAYOUT_CSS)
    minHeight: Number(st.minH) > 0 ? px(st.minH) : undefined,
    borderRadius: Number(st.radius) > 0 ? px(st.radius) : undefined,
    ...(Number(st.borderW) > 0 ? { border: `${px(st.borderW)} solid ${HEX.test(st.borderColor || '') ? st.borderColor : 'currentColor'}` } : {}),
    ...(img ? { backgroundImage: `url(${JSON.stringify(img)})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}),
    ...(size.kind === 'auto'
      ? (inRow ? { flex: '0 0 auto' } : { alignSelf: 'flex-start' })
      : size.kind === 'fixed'
        ? (inRow ? { flex: `0 ${parent.scrollX ? 0 : 1} ${size.value}` } : { width: size.value, maxWidth: '100%' })
        : inRow ? { flex: parent.scrollX ? '0 0 280px' : `${size.value} 1 0` } : { alignSelf: 'stretch' }), // fr داخل عمود: تملأ العرض مهما كانت محاذاة الأب (المحاذاة للعناصر)
    ...(inRow && parent.scrollX ? { scrollSnapAlign: 'start' } : {}),
    // أجزاء حاوية مقسومة أفقياً (فوق بعض): ارتفاعات متساوية تملأ ارتفاع الحاوية
    ...(parent?.direction === 'column' && parent.split ? { flex: '1 1 0' } : {}),
  }
}

// صنف الهاتف: الأعمدة فوق بعض / إخفاء
export function mobileClass(st, visibility) {
  return [
    st.direction === 'row' && st.stackMobile !== false && !st.scrollX ? 'mds-stack-m' : '',
    visibility?.mobile === false ? 'mds-hide-m' : '',
    visibility?.desktop === false ? 'mds-hide-d' : '',
  ].filter(Boolean).join(' ')
}

// قواعد CSS للهاتف (تُحقن مرة واحدة في الصفحة)
export const LAYOUT_CSS = `
@media (max-width: 640px) {
  .mds-hide-m { display: none !important; }
  .mds-box { padding-inline: min(var(--mds-padx, 20px), 20px) !important; }
  .mds-stack-m { flex-direction: column !important; }
  .mds-stack-m > * { flex-basis: auto !important; width: 100% !important; }
}
@media (min-width: 641px) { .mds-hide-d { display: none !important; } }
`
