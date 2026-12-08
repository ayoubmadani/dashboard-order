// يولّد md-store-api/src/store/design-schema.json من مخطط «صمّم متجرك» في اللوحة:
// أنواع العناصر وحقولها، الأقسام الجاهزة، القوالب، تصاميم الشريط والفوتر — بالعربية والفرنسية والإنجليزية.
// الـ API يتحقق به من تعديلات MCP، فيرى الذكاء الاصطناعي نفس ما في المحرر.
// شغّله بعد أي تعديل في schema/: npx vite-node scripts/gen-design-schema.mjs
import { writeFileSync } from 'node:fs'
import { NODE_TYPES, STYLE_FIELDS, TOKEN_FIELDS, MAX_DEPTH, LIMITS, ICONS } from '../src/pages/design/core/schema/nodes.js'
import { PRESETS, PRESET_CATEGORIES, buildPreset, TEMPLATES, templateSite, FIXED_PAGES, RESERVED_SLUGS, newCustomPage, defaultSite } from '../src/pages/design/core/schema/presets.js'
import { HEADER_PRESETS, buildHeader } from '../src/pages/design/core/schema/headers.js'
import { FOOTER_PRESETS, buildFooter } from '../src/pages/design/core/schema/footers.js'
import { THEME_TEMPLATES } from '../src/pages/design/core/schema/themeTemplates.js'
import { localizeSite, localizeDeep, LANGS } from '../src/pages/design/core/lib/i18n.js'
import { withFixedPages } from '../src/pages/design/core/schema/presets.js'
import { ROLES } from '../src/pages/design/core/lib/palette.js'

const field = (f) => ({
  key: f.key, type: f.type, label: f.label,
  ...(f.options ? { options: f.options.map((o) => o.value) } : {}),
  ...(f.min !== undefined ? { min: f.min } : {}), ...(f.max !== undefined ? { max: f.max } : {}),
  ...(f.units ? { units: f.units } : {}),
})
const nodeTypes = Object.fromEntries(Object.entries(NODE_TYPES).map(([type, d]) => [type, {
  label: d.label, group: d.group,
  ...(d.container ? { container: true } : {}), ...(d.core ? { core: true, page: d.page } : {}), ...(d.locked ? { locked: true } : {}),
  fields: [...(d.fields || []), ...(d.noStyle ? [] : STYLE_FIELDS)].filter((f, i, a) => a.findIndex((x) => x.key === f.key) === i).map(field),
  defaults: d.defaults || {},
}]))
const strip = (n) => JSON.parse(JSON.stringify(n))
const byLang = (fn) => Object.fromEntries(LANGS.map((l) => [l, strip(fn(l))]))

const out = {
  generated: new Date().toISOString().slice(0, 10),
  maxDepth: MAX_DEPTH, limits: LIMITS, icons: ICONS,
  roles: ROLES.map((r) => r.id),
  colorTokens: ['primary', 'secondary', 'background', 'text'],
  derivedTokens: TOKEN_FIELDS.filter((f) => f.hidden).map((f) => f.key),
  lockedTokens: TOKEN_FIELDS.filter((f) => f.locked).map((f) => f.key),
  // للأدمن فقط (يصنع هوية الثيم): الخطوط والحواف والألوان المشتقة
  identityTokens: TOKEN_FIELDS.filter((f) => f.locked || f.hidden).map(field),
  optionTokens: TOKEN_FIELDS.filter((f) => !f.hidden && !f.locked && !['primary', 'secondary', 'background', 'text'].includes(f.key)).map(field),
  nodeTypes,
  fixedPages: FIXED_PAGES.map((p) => p.id),
  reservedSlugs: RESERVED_SLUGS,
  themeTemplates: THEME_TEMPLATES,
  customPage: byLang((l) => localizeDeep(newCustomPage(''), l)),
  presets: PRESETS.map((p) => ({ id: p.id, label: p.label, category: p.category, node: byLang((l) => localizeDeep(buildPreset(p.id), l)) })),
  presetCategories: PRESET_CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
  // ثيم من الصفر: الصفحات الأساسية بأجزائها الثابتة + شريط وفوتر افتراضيان
  blank: byLang((l) => localizeSite(withFixedPages(defaultSite()), l)),
  templates: TEMPLATES.map((t) => ({ id: t.id, label: t.label, site: byLang((l) => localizeSite(withFixedPages(templateSite(t.id)), l)) })),
  headers: HEADER_PRESETS.map((p) => ({ id: p.id, label: p.label, node: byLang((l) => localizeDeep(buildHeader(p.id), l)) })),
  footers: FOOTER_PRESETS.map((p) => ({ id: p.id, label: p.label, node: byLang((l) => localizeDeep(buildFooter(p.id), l)) })),
}
const path = new URL('../../md-store-api/src/store/design-schema.json', import.meta.url)
writeFileSync(path, JSON.stringify(out))
console.log('ok', Object.keys(nodeTypes).length, 'types ·', out.presets.length, 'presets ·', out.templates.length, 'templates ·', (JSON.stringify(out).length / 1024).toFixed(0), 'KB')
