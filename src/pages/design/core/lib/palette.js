// ألوان «صمّم متجرك» بالأدوار: التاجر يغيّر الأساسي/الخلفية/النص (والثانوي)، والباقي يُشتق منها.
// لون أي عنصر = دور ('@primary' …) أو فارغ (تلقائي) — فتغيير «الأساسي» يغيّر كل ما يعتمد عليه.
// نفس المنطق في الثيم (mds-editable.tsx: resolveRoles) وفي الـ API (فحص الوضوح عند النشر) — غيّرها معاً.
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
export const isHex = (v) => typeof v === 'string' && HEX.test(v)
const norm = (h) => (h.length === 4 ? '#' + h.slice(1).split('').map((c) => c + c).join('') : h).toLowerCase()
const rgb = (h) => { const n = parseInt(norm(h).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
const hex = (r, g, b) => '#' + [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('')
/** a ممزوج بـ b: t = نسبة a (0..1) */
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x[0] * t + y[0] * (1 - t), x[1] * t + y[1] * (1 - t), x[2] * t + y[2] * (1 - t)) }
export const luminance = (h) => {
  const lin = (c) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }
  const [r, g, b] = rgb(h)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}
/** نسبة التباين (WCAG): 1..21 */
export const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
/** نص مقروء فوق لون */
export const onColor = (h) => (luminance(h) > 0.3 ? '#111827' : '#ffffff')

export const ROLES = [
  { id: 'primary', label: 'الأساسي' },
  { id: 'primarySoft', label: 'الأساسي فاتح' },
  { id: 'primaryDark', label: 'الأساسي غامق' },
  { id: 'secondary', label: 'الثانوي' },
  { id: 'background', label: 'الخلفية' },
  { id: 'surface', label: 'البطاقات' },
  { id: 'text', label: 'النص' },
  { id: 'muted', label: 'نص خافت' },
  { id: 'white', label: 'أبيض' },
  { id: 'black', label: 'أسود' },
]
const ROLE_IDS = new Set(ROLES.map((r) => r.id))

/** ألوان المتجر كلها من 3-4 ألوان (الأساسي فارغ = لون المتجر في الإعدادات) */
export function paletteOf(tokens = {}, storePrimary, storeSecondary) {
  const primary = isHex(tokens.primary) ? norm(tokens.primary) : isHex(storePrimary) ? norm(storePrimary) : '#4b16c9' // = DEFAULT_P في الثيم
  const background = isHex(tokens.background) ? norm(tokens.background) : '#ffffff'
  const dark = onColor(background) === '#ffffff'
  const text = isHex(tokens.text) ? norm(tokens.text) : dark ? '#f9fafb' : '#111827'
  return {
    primary,
    primarySoft: mix(primary, background, dark ? 0.18 : 0.1),
    primaryDark: mix(primary, '#000000', 0.78),
    secondary: isHex(tokens.secondary) ? norm(tokens.secondary) : isHex(storeSecondary) ? norm(storeSecondary) : primary,
    background,
    surface: isHex(tokens.surface) ? norm(tokens.surface) : dark ? mix(background, '#ffffff', 0.88) : '#ffffff',
    text,
    muted: mix(text, background, 0.62),
    white: '#ffffff',
    black: '#111111',
  }
}

/** '@primary' ← لونه · كود لون يبقى كما هو · غير ذلك فارغ */
export const resolveColor = (v, pal) => (typeof v === 'string' && v[0] === '@' ? (ROLE_IDS.has(v.slice(1)) ? pal[v.slice(1)] : '') : v)
export const COLOR_KEYS = ['bg', 'fg', 'accent', 'borderColor']
export const resolveProps = (p, pal) => {
  if (!p || !pal) return p
  let out = p
  for (const k of COLOR_KEYS) if (typeof p[k] === 'string' && p[k][0] === '@') { if (out === p) out = { ...p }; out[k] = resolveColor(p[k], pal) }
  return out
}

const mapNode = (node, fn) => (node && typeof node === 'object'
  ? { ...node, settings: fn(node.settings || {}), ...(Array.isArray(node.children) ? { children: node.children.map((c) => mapNode(c, fn)) } : {}) }
  : node)
const mapSite = (site, fn) => ({
  ...site,
  ...(site.topbar ? { topbar: mapNode(site.topbar, fn) } : {}),
  ...(site.header ? { header: mapNode(site.header, fn) } : {}),
  ...(site.footer ? { footer: mapNode(site.footer, fn) } : {}),
  pages: Object.fromEntries(Object.entries(site.pages || {}).map(([k, pg]) => [k, { ...pg, children: (pg.children || []).map((c) => mapNode(c, fn)) }])),
})

/** ملف قديم/قالب: كل لون عنصر يساوي لوناً من ألوان المتجر يصير دوره — فيتبع تغييرها */
export function rolesFromHex(site) {
  if (!site?.pages) return site
  const tk = site.tokens || {}
  const byHex = {}
  ;['primary', 'secondary', 'background', 'text', 'surface'].forEach((k) => { if (isHex(tk[k]) && !byHex[norm(tk[k])]) byHex[norm(tk[k])] = `@${k}` })
  const fn = (st) => {
    let out = st
    for (const k of COLOR_KEYS) {
      const v = st[k]
      if (isHex(v) && byHex[norm(v)]) { if (out === st) out = { ...st }; out[k] = byHex[norm(v)] }
    }
    return out
  }
  return mapSite(site, fn)
}

/** مواضع نص غير مقروء على خلفيته (بعد تحويل الأدوار): [{ id, type, ratio, what }] */
export function contrastIssues(site, storePrimary, storeSecondary) {
  const pal = paletteOf(site?.tokens || {}, storePrimary, storeSecondary)
  const out = []
  if (contrast(pal.text, pal.background) < 4.5) out.push({ id: 'tokens', type: 'tokens', what: 'text', ratio: contrast(pal.text, pal.background) })
  const visit = (node, bgAbove) => {
    if (!node || typeof node !== 'object') return
    const st = node.settings || {}
    const bg = resolveColor(st.bg, pal)
    const fg = resolveColor(st.fg, pal)
    const accent = resolveColor(st.accent, pal)
    const back = isHex(bg) ? bg : bgAbove
    if (isHex(fg) && contrast(fg, back) < 4.5) out.push({ id: node.id, type: node.type, what: 'fg', ratio: contrast(fg, back) })
    if (isHex(accent) && contrast(accent, back) < 3) out.push({ id: node.id, type: node.type, what: 'accent', ratio: contrast(accent, back) })
    ;(node.children || []).forEach((c) => visit(c, back))
  }
  // خلفيات الثيم الافتراضية: الشريط العلوي = الأساسي، الهيدر = البطاقات، الفوتر = لون النص
  visit(site?.topbar, pal.primary)
  visit(site?.header, pal.surface)
  visit(site?.footer, pal.text)
  Object.values(site?.pages || {}).forEach((pg) => (pg.children || []).forEach((c) => visit(c, pal.background)))
  return out.map((x) => ({ ...x, ratio: Math.round(x.ratio * 10) / 10 }))
}
