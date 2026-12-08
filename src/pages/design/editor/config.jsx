// إعداد Puck مولَّد من مخططنا (mdstore-editor/src/schema/nodes.js + presets.js).
// الحقول = مكوّنات حقول محررنا نفسها (Field)، والتخطيط = lib/layout.js (نفس منطق الثيم).
// الرسم هنا تقريبي حتى يُحمَّل الثيم الحقيقي داخل Puck (الخطوة 3).
import { ui, UI_DIR } from '../core/lib/ui-i18n.js'
import { localizeDeep, tr, STORE_LANG } from '../core/lib/i18n.js'
import { CORE_PREVIEW } from './CorePreviews.jsx'
import { sampleStore, storeProducts, storeCategories, storeBundles, storeLogo, storeTopBar, storeContact, imageOf, money, currency } from '../core/lib/sampleStore.js'
import { MarqueeTrack, marqueeOf, marqueeRepeat } from '../../editor/blocks/marquee.jsx' // نفس حركة نص صفحة الهبوط
import { Columns2, ImageIcon, Menu, PanelRightOpen, Rows2, Search, ShoppingCart } from 'lucide-react'
import { createUsePuck } from '@puckeditor/core'

const usePuck = createUsePuck()
import { NODE_TYPES, STYLE_FIELDS, MAX_DEPTH, createNode, headerLayoutFields } from '../core/schema/nodes.js'
import { PRESETS, dynSample } from '../core/schema/presets.js'
import { HEADER_PRESETS, buildHeader } from '../core/schema/headers.js'
import { FOOTER_PRESETS, buildFooter } from '../core/schema/footers.js'
import { lucide } from '../core/lib/icons.js'
import { LAYOUT_CSS, boxStyle, colorStyle, contentStyle, px, safeImg } from '../core/lib/layout.js'
import Field from '../core/components/fields/Field.jsx'
import { createContext, useContext } from 'react'
import { paletteOf, resolveProps } from '../core/lib/palette.js'
// ألوان المتجر بالأدوار: root يحسبها، وكل عنصر يحوّل '@primary'… إلى لونه قبل الرسم
const PaletteCtx = createContext(null)
const useResolved = (props) => resolveProps(props, useContext(PaletteCtx))
import { PRESET_PREFIX, nodeToItem } from './convert.js'

const JUST = { start: 'flex-start', center: 'center', end: 'flex-end' }
const SIZE_H = { sm: '18px', md: '24px', lg: '32px', xl: 'clamp(30px,4vw,48px)', xxl: 'clamp(42px,8.5vw,128px)' }
const FONT_CSS = { 'IBM Plex Sans Arabic': 'IBM+Plex+Sans+Arabic:wght@400;600;700', Cairo: 'Cairo:wght@400;600;800', Tajawal: 'Tajawal:wght@400;500;800', 'Space Mono': 'Space+Mono:wght@400;700', Unbounded: 'Unbounded:wght@400;700;900' }
const SIZE_T = { sm: '14px', md: '16px', lg: '19px', xl: '22px' }
const isBox = (type) => type === 'container' || type.startsWith(PRESET_PREFIX)

// ── كل حقل من حقولنا ← حقل Puck مخصص يرسم مكوّن Field نفسه ──
const wrap = (f) => ({
  type: 'custom',
  label: ui(f.label),
  render: ({ value, onChange }) => <div className="mds-f py-1" dir={UI_DIR}><Field field={f} value={value} onChange={onChange} /></div>,
})

const VisField = {
  type: 'custom', label: ui('الظهور'),
  render: ({ value = {}, onChange }) => (
    <fieldset dir={UI_DIR} className="mds-f py-1">
      <legend className="mb-1.5 text-xs font-medium text-gray-600">{ui('الظهور')}</legend>
      {[['desktop', ui('الكمبيوتر')], ['mobile', ui('الهاتف')]].map(([k, l]) => (
        <label key={k} className="flex cursor-pointer items-center gap-2 py-0.5 text-sm text-gray-700">
          <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={value[k] !== false} onChange={(e) => onChange({ ...value, [k]: e.target.checked })} />
          {l}
        </label>
      ))}
    </fieldset>
  ),
}

// ── التقسيم: الحاوية تُقسم إما عمودياً (جنباً إلى جنب) أو أفقياً (فوق بعض). الزر يكتب أمراً، و resolveData يطبقه ──
export const MAX_PARTS = 6
// حالة التقسيم: الحاوية مقسومة إن كان فيها جزءان أو أكثر وكلها حاويات — واتجاهها هو اتجاه التقسيم
export function splitState(props) {
  const kids = props.content || []
  const split = kids.length > 1 && kids.every((k) => isBox(k.type))
  return { dir: split ? (props.direction === 'row' ? 'v' : 'h') : null, parts: split ? kids.length : 0 }
}

// الأزرار تقرأ حالة الحاوية المحددة مباشرة من Puck (تتحدث بعد كل تقسيم) فتعطّل الاتجاه الآخر
function SplitButtons({ onChange }) {
  const props = usePuck((s) => s.selectedItem?.props)
  const state = splitState(props || {})
  return (
    <div dir={UI_DIR} className="mds-f space-y-2 py-1">
      <div className="grid grid-cols-2 gap-2">
        {[['v', ui('تقسيم عمودي'), ui('جنباً إلى جنب'), Columns2], ['h', ui('تقسيم أفقي'), ui('فوق بعض'), Rows2]].map(([axis, label, hint, Icon]) => {
          const other = state.dir && state.dir !== axis
          const full = state.dir === axis && state.parts >= MAX_PARTS
          const off = other || full
          return (
            <button key={axis} type="button" disabled={off} onClick={() => onChange(`cell:${axis}:${Date.now()}`)}
              title={other ? ui(state.dir === 'v' ? 'الحاوية مقسومة عمودياً — اختر جزءاً لتقسيمه' : 'الحاوية مقسومة أفقياً — اختر جزءاً لتقسيمه') : full ? ui('الحد {x} أجزاء', { x: MAX_PARTS }) : ''}
              className={`flex flex-col items-center gap-1 rounded-lg border py-2 text-sm ${off ? 'cursor-not-allowed border-zinc-100 bg-gray-50 text-gray-400' : 'border-gray-200 bg-white text-gray-800 hover:border-indigo-600 hover:bg-indigo-50'}`}>
              <Icon className={`h-5 w-5 ${off ? 'text-gray-300' : 'text-indigo-700'}`} aria-hidden />
              {state.dir === axis ? ui('{x} (+ جزء)', { x: ui(label) }) : ui(label)}
              <span className="text-[11px] text-gray-400">{hint}</span>
            </button>
          )
        })}
      </div>
      {state.dir && (
        <button type="button" onClick={() => onChange(`equal:${state.dir}:${Date.now()}`)}
          className="w-full rounded-lg border border-gray-200 bg-white py-1.5 text-sm text-gray-800 hover:border-indigo-600 hover:bg-indigo-50">
          تساوي الأجزاء
        </button>
      )}
      {state.dir && (
        <p className="text-[11px] text-gray-500">
          مقسومة {state.dir === 'v' ? ui('عمودياً') : ui('أفقياً')} إلى {state.parts} أجزاء. للاتجاه الآخر: اختر جزءاً وقسّمه.
        </p>
      )}
    </div>
  )
}
const SplitTools = { type: 'custom', label: ui('تقسيم'), render: ({ onChange }) => <SplitButtons onChange={onChange} /> }

let seq = 0
const cellItem = (settings, content, name) => {
  const n = createNode('container', settings)
  return { type: 'container', props: { ...nodeToItem({ ...n, children: [] }, false).props, id: `c-${Date.now().toString(36)}-${seq++}`, _name: name, _vis: { mobile: true, desktop: true }, content } }
}
const heightOf = (items) => items.reduce((m, it) => (isBox(it.type) ? Math.max(m, 1 + heightOf(it.props.content || [])) : m), 0)

// تطبيق أمر التقسيم على الحاوية. depth = مستوى هذه الحاوية (أبناء الصفحة = 1)
function applyTool(data, depth) {
  const [kind, arg] = String(data.props._tool || '').split(':')
  const props = { ...data.props, _tool: '' }
  const kids = props.content || []
  // تساوي الأجزاء: نلغي العرض المحدد لكل جزء فيتقاسمون المساحة بالتساوي
  if (kind === 'equal') {
    return { ...data, props: { ...props, content: kids.map((k) => (isBox(k.type) ? { ...k, props: { ...k.props, w: '' } } : k)) } }
  }
  if (kind === 'cell') {
    const dir = arg === 'v' ? 'row' : 'column'
    const st = splitState(props)
    // حاوية مقسومة لا تُقسم في الاتجاه الآخر، ولا أكثر من MAX_PARTS
    if (st.dir && st.dir !== arg) return { ...data, props }
    if (st.dir === arg && st.parts >= MAX_PARTS) return { ...data, props }
    const same = st.dir === arg
    const content = same
      ? [...kids, cellItem({ padding: 'none', gap: 'sm' }, [], `جزء ${kids.length + 1}`)]
      : [cellItem({ padding: 'none', gap: 'sm' }, kids, ui('جزء 1')), cellItem({ padding: 'none', gap: 'sm' }, [], ui('جزء 2'))]
    if (depth - 1 + 1 + heightOf(content) > MAX_DEPTH) return { ...data, props }
    // نكتب حالة الأب في الأجزاء مباشرة (Puck لا يعيد حسابها فوراً بعد التقسيم)
    const pp = { direction: dir, scrollX: !!props.scrollX, split: true }
    const parts = content.map((k) => (isBox(k.type) ? { ...k, props: { ...k.props, _parent: pp, _depth: depth + 1 } } : k))
    return { ...data, props: { ...props, direction: dir, ...(arg === 'v' ? { alignY: 'stretch' } : { alignX: 'stretch' }), content: parts } }
  }
  return { ...data, props }
}

function fieldsFor(type) {
  const def = NODE_TYPES[type]
  const out = {}
  if (def.container) out._tool = SplitTools
  def.fields.forEach((f) => { out[f.key] = wrap(f) })
  STYLE_FIELDS.forEach((f) => { out[f.key] = wrap(f) })
  out._vis = VisField
  if (def.container) out.content = { type: 'slot' }
  return out
}

// الحقول الشرطية (when) + المعتمدة على الأب
const resolveFieldsFor = (type) => (data, { fields, parent }) => {
  const def = NODE_TYPES[type]
  const hidden = new Set(def.fields.filter((f) => f.when && !f.when(data.props)).map((f) => f.key))
  if (parent) hidden.add('width')
  return Object.fromEntries(Object.entries(fields).filter(([k]) => !hidden.has(k)))
}

// ── الرسم ──
function ContainerRender({ content: Content, puck, ...raw }) {
  const p = { ...raw, bgImage: dynSample(raw.bgImage) } // {{hero.image}} ← صورة مثال
  const parent = p._parent || null
  const mobile = [
    p.direction === 'row' && p.stackMobile !== false && !p.scrollX ? 'mds-stack-m' : '',
    p.direction === 'row' ? 'pk-row' : '',
  ].join(' ')
  return (
    // الصندوق flex عمودي، والطبقة الداخلية (Content) تملأ ارتفاعه — وإلا «عمودياً» لا تعمل مع أقل ارتفاع
    <div ref={puck?.dragRef} className={`mds-box ${hideClass(p._vis)}`} style={{ ...boxStyle(p, parent), ...(p.fill === 'primary' && !p.bg ? { background: 'var(--acc, #4f46e5)', color: '#fff' } : p.fill === 'soft' && !p.bg ? { background: 'color-mix(in srgb, var(--acc, #4f46e5) 7%, #fff)' } : {}) }}>
      {safeImg(p.bgImage) && <span aria-hidden style={{ position: 'absolute', inset: 0, background: '#000', opacity: (Number(p.overlay) || 0) / 100, pointerEvents: 'none', borderRadius: 'inherit' }} />}
      <Content className={mobile} style={{ ...contentStyle(p), position: 'relative', minHeight: 40, width: '100%', maxWidth: p.width === 'boxed' && !parent ? 1200 : undefined, marginInline: 'auto' }} />
    </div>
  )
}
const hideClass = (v = {}) => `${v.mobile === false ? 'mds-hide-m' : ''} ${v.desktop === false ? 'mds-hide-d' : ''}`

const RENDER = {
  heading: (p) => {
    const Tag = ['h1', 'h2', 'h3'].includes(p.tag) ? p.tag : 'h2'
    return <Tag style={{ ...colorStyle(p), margin: 0, fontSize: SIZE_H[p.size], textAlign: p.align, fontFamily: 'var(--font-h, inherit)', lineHeight: p.size === 'xxl' ? 1.02 : 1.25 }}><bdi>{dynSample(p.text)}</bdi></Tag>
  },
  text: (p) => <p style={{ ...colorStyle(p), margin: 0, fontSize: SIZE_T[p.size], textAlign: p.align, whiteSpace: 'pre-line' }}><bdi>{dynSample(p.text)}</bdi></p>,
  button: (p) => (
    <div style={{ display: 'flex', justifyContent: JUST[p.align] }}>
      <span style={{ ...colorStyle(p), padding: '11px 22px', borderRadius: 10, fontWeight: 700, background: p.style === 'solid' ? 'var(--acc, #4f46e5)' : 'transparent', color: p.style === 'solid' ? '#fff' : 'var(--acc, #4f46e5)', border: p.style === 'outline' ? '2px solid var(--acc, #4f46e5)' : 'none', width: p.full ? '100%' : undefined, textAlign: 'center' }}>{p.text}</span>
    </div>
  ),
  image: (p) => safeImg(dynSample(p.src))
    ? <img src={dynSample(p.src)} alt={p.alt || ''} style={{ width: '100%', display: 'block', aspectRatio: p.ratio !== 'auto' ? p.ratio : undefined, objectFit: 'cover', borderRadius: p.rounded ? 12 : 0 }} />
    : <div style={{ aspectRatio: p.ratio !== 'auto' ? p.ratio : '16/7', background: '#eef2ff', border: '2px dashed #c7d2fe', borderRadius: 12, display: 'grid', placeItems: 'center', color: '#4f46e5', fontWeight: 700 }}>{ui('صورة')}</div>,
  icon: (p) => { const I = lucide(p.name); return <div style={{ display: 'flex', justifyContent: JUST[p.align] ?? 'center', color: 'var(--acc, #4f46e5)' }}><I size={{ sm: 20, md: 30, lg: 42, xl: 56 }[p.size] ?? 30} /></div> },
  spacer: (p) => <div style={{ height: px(p.height, 24) }} />,
  divider: () => <hr style={{ border: 0, borderTop: '1px solid #e5e7eb', width: '100%', margin: 0 }} />,
  products: (p) => <Shop kind="products" p={p} hideTitle={p.showTitle === false} title={p.title || (p.source === 'bestsellers' ? ui('الأكثر طلباً') : p.source === 'selected' ? ui('منتجات مختارة') : ui('المنتجات'))} n={p.source === 'selected' ? (p.productIds?.length || 0) : Number(p.limit) || 4} cols={p.columns} />,
  categories: (p) => <Shop kind="categories" p={p} hideTitle={p.showTitle === false} title={p.title || ui('التصنيفات')} n={4} cols={4} round={p.layout === 'circles'} />,
  bundles: (p) => <Shop kind="bundles" p={p} hideTitle={p.showTitle === false} title={p.title || ui('عروض الأطقم')} n={3} cols={3} />,
  // عناصر الشريط العلوي (تقريبية — الثيم يرسم الحقيقي بمنطق السلة والبحث والقائمة)
  logo: (p) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      {p.showLogo !== false && (storeLogo()
        ? <img src={storeLogo()} alt="" style={{ height: Number(p.height) || 40, width: 'auto', objectFit: 'contain' }} />
        : <span style={{ height: Number(p.height) || 40, aspectRatio: '1', borderRadius: 8, background: '#eef2ff', display: 'grid', placeItems: 'center', color: '#6366f1' }}><ImageIcon size={16} /></span>)}
      {(p.showName !== false || !storeLogo()) && <b style={{ fontSize: Number(p.nameSize) || 20, whiteSpace: 'nowrap' }} dir="auto">{sampleStore()?.name || tr('متجري')}</b>}
    </span>
  ),
  menu: (p) => (
    <nav style={{ display: 'flex', flexWrap: 'wrap', gap: Number(p.gap) || 32, fontSize: Number(p.size) || 15, fontWeight: p.bold ? 700 : 400 }}>
      {linksOf(p.links).map((l, i) => <span key={i}>{l.label}</span>)}
    </nav>
  ),
  cart: (p) => (
    <span style={{ position: 'relative', display: 'inline-grid', placeItems: 'center', width: 40, height: 40, border: '1px solid currentColor', borderRadius: 12, opacity: 0.85 }}>
      <ShoppingCart size={17} />
      {p.showCount !== false && <span style={{ position: 'absolute', top: -6, insetInlineEnd: -6, minWidth: 18, height: 18, borderRadius: 9, background: 'var(--acc, #4f46e5)', color: '#fff', fontSize: 10, display: 'grid', placeItems: 'center' }}>1</span>}
    </span>
  ),
  search: (st) => <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, width: Number(st?.w) || 200, maxWidth: '100%', height: 42, padding: '0 12px', border: '1.5px solid color-mix(in srgb, currentColor 25%, transparent)', borderRadius: 12, fontSize: 13, opacity: 0.85, boxSizing: 'border-box' }}><Search size={16} style={{ flexShrink: 0 }} /><span style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', opacity: 0.7 }}>{st?.placeholder || tr('ابحث عن منتج...')}</span></span>,
  burger: () => <span style={{ display: 'inline-grid', placeItems: 'center', width: 40, height: 40, border: '1px solid currentColor', borderRadius: 12, opacity: 0.85 }}><Menu size={17} /></span>,

  // عناصر الفوتر
  social: (p) => {
    const nets = [['facebook', 'f'], ['instagram', 'ig'], ['tiktok', 'tt'], ['youtube', 'yt']].filter(([k]) => p[k])
    const shown = nets.length ? nets : [['facebook', 'f'], ['instagram', 'ig'], ['tiktok', 'tt']]
    return (
      <div style={{ display: 'flex', gap: 8, justifyContent: { start: 'flex-start', center: 'center', end: 'flex-end' }[p.align] || 'flex-start', opacity: nets.length ? 1 : 0.45 }} title={nets.length ? undefined : ui('أضف روابط حساباتك من الإعدادات')}>
        {shown.map(([k, l]) => <span key={k} style={{ width: 32, height: 32, display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 800, borderRadius: p.style === 'circle' ? '50%' : 6, border: p.style === 'circle' ? '1px solid currentColor' : 'none' }}>{l}</span>)}
      </div>
    )
  },
  marquee: (p) => {
    const mq = marqueeOf(p)
    const text = dynSample(p.text) || '…'
    return <div style={{ fontWeight: 800, fontSize: { sm: 13, md: 16, lg: 22 }[p.size] || 16, overflow: 'hidden' }}>{mq ? <MarqueeTrack text={text} dir={mq.dir} seconds={mq.seconds} repeat={marqueeRepeat(p)} /> : text}</div>
  },
  linkList: (p) => p.layout === 'inline' ? (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, fontSize: 13, opacity: 0.8 }}>{linksOf(p.links).map((l, i) => <span key={i}>{l.label}</span>)}</div>
  ) : (
    <div>
      {p.title && <b style={{ display: 'block', fontSize: 14, marginBottom: 10, borderInlineStart: '4px solid var(--acc, #4f46e5)', paddingInlineStart: 6 }}>{p.title}</b>}
      {linksOf(p.links).map((l, i) => <div key={i} style={{ fontSize: 13, opacity: 0.8, marginTop: 6 }}>{l.label}</div>)}
    </div>
  ),
  contact: (p) => p.layout === 'inline' ? (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, fontSize: 12, opacity: 0.8 }}>
      {(() => { const c = storeContact(); return [p.showPhone !== false && (c.phone || '0550 12 34 56'), p.showWhatsapp !== false && (c.whatsapp || '0661 23 45 67'), p.showEmail !== false && (c.email || 'demo@mdstore.top')] })().filter(Boolean).map((v, i) => <span key={i} dir="ltr">{v}</span>)}
    </div>
  ) : (
    <div>
      {p.title && <b style={{ display: 'block', fontSize: 14, marginBottom: 10, borderInlineStart: '4px solid var(--acc, #4f46e5)', paddingInlineStart: 6 }}>{p.title}</b>}
      {(() => { const c = storeContact(); return [p.showPhone !== false && (c.phone || '0550 12 34 56'), p.showWhatsapp !== false && (c.whatsapp || ui('واتساب')), p.showEmail !== false && (c.email || 'demo@mdstore.top'), p.showAddress !== false && [c.wilaya, c.address].filter(Boolean).join(' / ')] })().filter(Boolean).map((v, i) => <div key={i} style={{ fontSize: 13, opacity: 0.8, marginTop: 6 }} dir="auto">{v}</div>)}
    </div>
  ),
  copyright: (p) => <p style={{ margin: 0, fontSize: 12, opacity: 0.6, textAlign: p.align || 'center' }}>{dynSample(p.text) || `© ${new Date().getFullYear()} ${sampleStore()?.name || tr('متجري')}. ${tr('جميع الحقوق محفوظة')}`}</p>,

  // الأجزاء الثابتة في باقي الصفحات: مكانها فقط (الثيم يرسم الحقيقي)
  // محتوى تقريبي ببيانات مثال (CorePreviews.jsx) — الثيم يرسم الحقيقي
  ...CORE_PREVIEW,

  // معاينة تقريبية للجزء الثابت في صفحة المنتج (الثيم يرسم الحقيقي)
  productMain: (p) => {
    const prod = storeProducts()[0]
    const imgs = prod ? [imageOf(prod), ...(prod.imagesProduct || []).map((i) => i.imageUrl)].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i) : []
    const gallery = (
      // معرض الصور ثابت عند التمرير (يبقى ظاهراً والزبون ينزل في الوصف والاستمارة)
      <div style={{ flex: '1 1 0', minWidth: 0, ...(p.stickyGallery && p.gallery !== 'top' ? { position: 'sticky', top: 16, alignSelf: 'flex-start' } : {}) }}>
        <div style={{ aspectRatio: '1', background: '#f1f5f9', borderRadius: 14, display: 'grid', placeItems: 'center', color: '#94a3b8', fontWeight: 700, overflow: 'hidden' }}>{imgs[0] ? <img src={imgs[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : ui('صور المنتج')}</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>{(imgs.length > 1 ? imgs.slice(0, 5) : [1, 2, 3, 4]).map((src, i) => <div key={i} style={{ width: 56, height: 56, borderRadius: 10, background: '#f1f5f9', overflow: 'hidden' }}>{typeof src === 'string' && <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>)}</div>
      </div>
    )
    const info = (
      <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h1 style={{ margin: 0, fontSize: 28 }} dir="auto">{prod?.name || ui('اسم المنتج')}</h1>
        <b style={{ fontSize: 24, color: 'var(--acc, #4f46e5)' }} dir="ltr">{prod ? `${money(prod.price)} ${currency()}` : ui('2,500 دج')}</b>
        {p.showTrust && <div style={{ display: 'flex', gap: 12, fontSize: 13, color: '#475569' }}><span>{ui('توصيل سريع')}</span><span>{ui('الدفع عند الاستلام')}</span></div>}
        <div style={{ border: '1px solid #e5e7eb', borderRadius: 14, padding: 16, display: 'grid', gap: 10 }}>
          <b>{ui('استمارة الطلب')}</b>
          {[ui('الاسم الكامل'), ui('رقم الهاتف'), ui('الولاية'), ui('البلدية')].map((f) => <div key={f} style={{ height: 38, border: '1px solid #e5e7eb', borderRadius: 10, padding: '8px 12px', color: '#94a3b8', fontSize: 13 }}>{f}</div>)}
          <div style={{ height: 44, borderRadius: 10, background: 'var(--acc, #4f46e5)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700 }}>{ui('اطلب الآن')}</div>
        </div>
      </div>
    )
    const top = p.gallery === 'top'
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: top ? 'column' : 'row', gap: 32 }}>
        {p.gallery === 'end' ? <>{info}{gallery}</> : <>{gallery}{info}</>}
      </div>
    )
  },
}

// الأقسام التجارية ببيانات المتجر الحقيقية (منتجات · تصنيفات · أطقم) — بدونها مربعات مثال
const EMPTY = { products: 'لا منتجات في متجرك بعد', categories: 'لا تصنيفات في متجرك بعد — القسم لا يظهر للزبائن', bundles: 'لا أطقم في متجرك بعد — القسم لا يظهر للزبائن' }
function Shop({ kind, p = {}, title, n, cols = 4, round, hideTitle }) {
  const real = sampleStore()
  let items = kind === 'products' ? storeProducts() : kind === 'categories' ? storeCategories() : kind === 'bundles' ? storeBundles() : []
  if (kind === 'products' && p.source === 'selected') { const ids = (p.productIds || []).map(String); items = ids.map((id) => storeProducts().find((x) => String(x.id) === id)).filter(Boolean) }
  if (kind === 'products' && p.source === 'bestsellers') items = Array.isArray(real?.bestSellers) && real.bestSellers.length ? real.bestSellers : storeProducts()
  const limit = kind === 'products' && p.source !== 'selected' && Number(p.limit) > 0 ? Number(p.limit) : 8
  const list = items.slice(0, limit)
  const head = !hideTitle && <h2 style={{ textAlign: 'center', margin: '0 0 14px' }}>{title}</h2>
  if (real && !list.length) return <div>{head}<p style={{ textAlign: 'center', padding: '22px 12px', border: '1.5px dashed #cbd5e1', borderRadius: 12, color: '#64748b', fontSize: 13, margin: 0 }}>{ui(EMPTY[kind] || 'لا بيانات')}</p></div>
  if (!real) return (
    <div>{head}
      <div className="pk-shop-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 14 }}>
        {Array.from({ length: Math.min(n, 8) }, (_, i) => <div key={i} style={{ aspectRatio: round ? '1' : '3/4', borderRadius: round ? '50%' : 12, background: '#f1f5f9' }} />)}
      </div>
    </div>
  )
  const grid = { display: 'grid', gridTemplateColumns: `repeat(${Math.min(Number(cols) || 4, kind === 'bundles' ? 3 : 5)}, minmax(0, 1fr))`, gap: 14 }
  if (kind === 'categories') return (
    <div>{head}
      <div className="pk-shop-grid" style={grid}>
        {list.map((c) => <div key={c.id} style={{ display: 'grid', gap: 8, justifyItems: 'center', textAlign: 'center' }}>
          <div style={{ width: '100%', aspectRatio: round ? '1' : '4/3', borderRadius: round ? '50%' : 12, overflow: 'hidden', background: '#f1f5f9' }}>{c.imageUrl && <img src={c.imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>
          <b style={{ fontSize: 14 }} dir="auto">{c.name}</b>
        </div>)}
      </div>
    </div>
  )
  if (kind === 'bundles') return (
    <div>{head}
      <div className="pk-shop-grid" style={grid}>
        {list.map((b) => <div key={b.id} style={{ border: '1px solid #e5e7eb', borderRadius: 14, overflow: 'hidden', background: '#fff', color: '#111827' }}>
          <div style={{ aspectRatio: '16/10', background: '#f1f5f9' }}>{b.imageUrl && <img src={b.imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>
          <div style={{ padding: 12, display: 'grid', gap: 4 }}><b dir="auto">{b.name}</b><span style={{ color: 'var(--acc, #4f46e5)', fontWeight: 800 }} dir="ltr">{money(b.price)} {currency()}</span></div>
        </div>)}
      </div>
    </div>
  )
  // بطاقة منتج تقريبية حسب «شكل بطاقة المنتج»
  const card = p.card || 'classic'
  const tall = card === 'tall' || card === 'full-image' || card === 'outline'
  const side = card === 'side'
  return (
    <div>{head}
      <div className="pk-shop-grid" style={side ? { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 } : grid}>
        {list.map((x) => {
          const img = imageOf(x); const price = Number(x.price) || 0; const orig = Number(x.priceOriginal) || 0
          return (
            <div key={x.id} style={{ display: side ? 'flex' : 'grid', gap: side ? 10 : 8, alignItems: side ? 'center' : undefined, border: card === 'classic' || card === 'compact' || card === 'outline' || side ? '1px solid #e5e7eb' : 'none', borderRadius: card === 'outline' ? 0 : 12, padding: side ? 8 : card === 'classic' ? 0 : 0, overflow: 'hidden', background: card === 'classic' || side ? '#fff' : 'transparent', color: card === 'classic' || side ? '#111827' : 'inherit' }}>
              <div style={{ aspectRatio: tall ? '3/4' : '1', width: side ? 72 : '100%', flexShrink: 0, background: '#f1f5f9', borderRadius: side ? 8 : card === 'classic' ? 0 : 10, overflow: 'hidden' }}>{img && <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: tall || side ? 'cover' : 'contain' }} />}</div>
              <div style={{ padding: card === 'classic' ? '0 10px 10px' : 0, display: 'grid', gap: 2, textAlign: card === 'classic' ? 'center' : 'start', minWidth: 0 }}>
                <b style={{ fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} dir="auto">{x.name}</b>
                <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--acc, #4f46e5)' }} dir="ltr">{money(price)} {currency()}{orig > price && <s style={{ marginInlineStart: 6, color: '#9ca3af', fontWeight: 500 }}>{money(orig)}</s>}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// كل عنصر هو نفسه ما يُسحب (inline + dragRef) بلا غلاف زائد
const makeRender = (type) => function NodeRender(raw) {
  const props = useResolved(raw)
  if (type === 'container') return <ContainerRender {...props} />
  const Render = RENDER[type]
  return <div ref={props.puck?.dragRef} className={hideClass(props._vis)} style={{ minWidth: 0 }}><Render {...props} /></div>
}

// مستوى الحاوية: Puck يعطي الأب المباشر فقط، فنحفظ مستوى كل حاوية في _depth
const levelOf = (parent) => (parent ? (Number(parent.props?._depth) || 1) + 1 : 1)

const components = {}
Object.entries(NODE_TYPES).filter(([, d]) => !d.fixed).forEach(([type, def]) => {
  const blank = createNode(type)
  components[type] = {
    label: ui(def.label),
    fields: fieldsFor(type),
    defaultProps: localizeDeep({ ...nodeToItem({ ...blank, children: [] }, false).props, _vis: { mobile: true, desktop: true } }),
    resolveFields: resolveFieldsFor(type),
    inline: true,
    ...(def.locked ? { permissions: { delete: false, duplicate: false } } : {}),
    ...(def.container ? {
      // أوامر التقسيم + نحفظ مستوى الحاوية واتجاه أبيها (للعرض داخل الأعمدة/الشبكة)
      resolveData: (data, { changed, parent }) => {
        const depth = levelOf(parent)
        let d = changed._tool && data.props._tool ? applyTool(data, depth) : data
        const pp = parent?.props ? { direction: parent.props.direction, scrollX: !!parent.props.scrollX, split: !!splitState(parent.props).dir } : null
        if (JSON.stringify(pp) !== JSON.stringify(d.props._parent ?? null) || d.props._depth !== depth) d = { ...d, props: { ...d.props, _parent: pp, _depth: depth } }
        return d
      },
    } : {}),
    render: makeRender(type),
  }
})

// ── الشريط العلوي والفوتر: مشتركان في كل الصفحات — يُعدّلان من أي صفحة، ولا يُسحبان/يُحذفان/يُكرَّران ──
const SharedNote = {
  type: 'custom', label: '',
  render: () => (
    <p dir={UI_DIR} className="mds-f rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
      مشترك في كل الصفحات: أي تعديل هنا يظهر في كل صفحات المتجر.
    </p>
  ),
}
// حقل يسبقه عنوان مجموعة (مثل «الألوان»)
const withHeading = (f) => ({
  type: 'custom', label: ui(f.label),
  render: ({ value, onChange }) => (
    <div dir={UI_DIR} className="mds-f py-1">
      <h3 className="mb-2 border-t border-gray-200 pt-3 text-sm font-semibold text-gray-900">{ui(f.section)}</h3>
      <Field field={f} value={value} onChange={onChange} />
    </div>
  ),
})
const HEXC = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const col = (v, fb) => (HEXC.test(v || '') ? v : fb)
const linksOf = (list) => (Array.isArray(list) ? list.filter((l) => l?.label) : [])
// اختيار تصميم جاهز للشريط/الفوتر: يستبدل شجرته (والتعديل بعده حر)
const presetField = (label, presets, what, hint) => ({
  type: 'custom', label,
  render: ({ onChange }) => (
    <div dir={UI_DIR} className="mds-f py-1">
      <p className="mb-1.5 text-xs font-medium text-gray-600">{label}</p>
      <div className="grid grid-cols-3 gap-1.5">
        {presets.map((h) => (
          <button key={h.id} type="button" title={ui(h.hint)} onClick={() => { if (window.confirm(ui('استبدال {x} الحالي بتصميم «{y}»؟', { x: ui(what), y: ui(h.label) }))) onChange(`${h.id}:${Date.now()}`) }}
            className="rounded-lg border border-gray-200 bg-white px-1 py-2 text-xs text-gray-800 hover:border-indigo-600 hover:bg-indigo-50">{ui(h.label)}</button>
        ))}
      </div>
      <p className="mt-1 text-[11px] text-gray-400">{hint}</p>
    </div>
  ),
})
const HeaderPresetField = presetField(ui('تصميم الشريط'), HEADER_PRESETS, ui('الشريط'), ui('بعد الاختيار عدّل أجزاءه من الطبقات: الشعار، القائمة، السلة، البحث، زر القائمة، أزرار.'))
const FooterPresetField = presetField(ui('تصميم الفوتر'), FOOTER_PRESETS, ui('الفوتر'), ui('بعد الاختيار عدّل أجزاءه: النبذة، قوائم الروابط، معلومات التواصل، حقوق النشر.'))
let hseq = 0
const withIds = (items) => items.map((it) => ({ ...it, props: { ...it.props, id: `h-${Date.now().toString(36)}-${hseq++}`, ...(it.props.content ? { content: withIds(it.props.content) } : {}) } }))

const SHARED_RENDER = {
  // فارغ = نص شريط المتجر (من إعداداته) — في المحرر نعرض نصاً تجريبياً بلغة المتجر. مخفي = باهت في المحرر فقط
  topbar: (p) => (
    <div title={p.show === false ? ui('مخفي عند الزبائن') : p.text ? undefined : ui('النص من إعدادات متجرك')}
      style={{ background: col(p.bg, 'var(--acc, #4f46e5)'), color: col(p.fg, '#fff'), textAlign: 'center', padding: '7px 12px', fontSize: 13, fontWeight: 700, ...(p.show === false ? { opacity: 0.35, outline: '1.5px dashed currentColor', outlineOffset: -3 } : {}) }}>
      {(() => {
        const text = p.text ? dynSample(p.text) : storeTopBar() || tr('توصيل لكل الولايات — الدفع عند الاستلام')
        const mq = marqueeOf(p)
        return mq ? <MarqueeTrack text={text} dir={mq.dir} seconds={mq.seconds} repeat={marqueeRepeat(p)} /> : <span style={{ opacity: p.text ? 1 : 0.8 }}>{text}</span>
      })()}
    </div>
  ),
  header: (p) => (
    <div style={{ borderBottom: '1px solid #e5e7eb', background: col(p.bg, '#fff'), color: col(p.fg, '#111827') }}>
      {/* الشريط حاوية: أجزاؤه (fr / auto / % / px) وعناصره */}
      <div className="mds-box" style={{ ...boxStyle({ ...p, bg: '', fg: '', accent: '' }, null) }}>
        <p.content className={p.direction === 'row' ? 'pk-row' : ''} style={{ ...contentStyle(p), width: '100%', minHeight: 40, maxWidth: p.width === 'full' ? undefined : 1200, marginInline: 'auto' }} />
      </div>
    </div>
  ),
  footer: (p) => (
    <div style={{ background: col(p.bg, '#111827'), color: col(p.fg, '#d1d5db'), '--acc': col(p.accent, 'var(--acc, #4f46e5)') }}>
      <div className="mds-box" style={boxStyle({ ...p, bg: '', fg: '', accent: '' }, null)}>
        <p.content className={p.direction === 'row' ? 'pk-row' : ''} style={{ ...contentStyle(p), width: '100%', minHeight: 40, maxWidth: p.width === 'full' ? undefined : 1200, marginInline: 'auto' }} />
      </div>
    </div>
  ),
}
components.topbar = {
  label: ui(NODE_TYPES.topbar.label),
  fields: {
    _shared: SharedNote,
    ...Object.fromEntries(NODE_TYPES.topbar.fields.map((f) => [f.key, f.section ? withHeading(f) : wrap(f)])),
  },
  defaultProps: { ...NODE_TYPES.topbar.defaults },
  resolveFields: resolveFieldsFor('topbar'),
  permissions: { drag: false, delete: false, duplicate: false },
  render: function TopbarRender(raw) { const props = useResolved(raw); return <div ref={props.puck?.dragRef}>{SHARED_RENDER.topbar(props)}</div> },
}
;['header', 'footer'].forEach((type) => {
  const def = NODE_TYPES[type]
  const Render = SHARED_RENDER[type]
  components[type] = {
    label: ui(def.label),
    fields: {
      _shared: SharedNote,
      _preset: type === 'header' ? HeaderPresetField : FooterPresetField,
      _tool: SplitTools,
      ...Object.fromEntries(headerLayoutFields().map((f) => [f.key, wrap(f)])),
      ...Object.fromEntries(def.fields.map((f) => [f.key, f.section ? withHeading(f) : wrap(f)])),
      ...(def.container ? { content: { type: 'slot' } } : {}),
    },
    defaultProps: { ...def.defaults, ...(def.container ? { content: [] } : {}) },
    inline: true,
    permissions: { drag: false, delete: false, duplicate: false },
    // تطبيق تصميم جاهز (شجرة جديدة بمعرّفات جديدة) أو تقسيم (مثل أي حاوية)
    resolveData: (data, { changed }) => {
      if (changed._tool && data.props._tool) return applyTool(data, 1)
      if (!changed._preset || !data.props._preset) return data
      const id = String(data.props._preset).split(':')[0]
      const built = localizeDeep(type === 'header' ? buildHeader(id) : buildFooter(id))
      const items = withIds(built.children.map((n) => nodeToItem(n, false)))
      return { ...data, props: { ...data.props, ...built.settings, _preset: '', content: items } }
    },
    // الشريط «ثابت عند التمرير»: sticky على العنصر نفسه (أبوه = الصفحة كلها) مثل المتجر — شريط الإعلان فوقه يمرّ
    render: function ChromeRender(raw) {
      const props = useResolved(raw)
      return (
        <div ref={props.puck?.dragRef} className={type === 'header' && props.sticky !== false ? 'pk-sticky' : undefined}>
          <Render {...props} />
        </div>
      )
    },
  }
})

// تصاميم الأقسام = مكوّنات بأبناء جاهزة، وتُحفظ في ملفنا كحاوية عادية
PRESETS.forEach((p) => {
  const item = nodeToItem(p.build(), false)
  components[`${PRESET_PREFIX}${p.id.replace(/-/g, '_')}`] = {
    ...components.container,
    label: ui(p.label),
    defaultProps: localizeDeep({ ...item.props, _name: p.label, _vis: { mobile: true, desktop: true } }),
  }
})

export const config = {
  components,
  categories: {
    presets: { title: ui('تصاميم جاهزة'), components: Object.keys(components).filter((k) => k.startsWith(PRESET_PREFIX)) },
    layout: { title: ui('تخطيط'), components: ['container'] },
    basic: { title: ui('عناصر'), components: ['heading', 'text', 'button', 'image', 'icon', 'marquee', 'spacer', 'divider'] },
    shop: { title: ui('المتجر'), components: ['products', 'categories', 'bundles'] },
    header: { title: ui('الشريط العلوي'), components: ['logo', 'menu', 'cart', 'search', 'burger', 'button', 'contact', 'container'] },
    footer: { title: ui('الفوتر'), components: ['linkList', 'contact', 'social', 'copyright', 'marquee', 'heading', 'text', 'container'] },
    // «تفاصيل المنتج والطلب» لا يُضاف من القائمة: موجود في صفحة المنتج فقط ولا يُحذف
    other: { visible: false },
  },
  // لوحة «الصفحة» (لا عنصر محدد) = ألوان المتجر وخطه بدل حقل title الافتراضي
  root: {
    // لوحة «Page»: إعدادات هذه الصفحة فقط — تصميم المتجر كله في تبويب «Design»
    fields: {
      _hideHeader: wrap({ key: '_hideHeader', label: ui('إخفاء الشريط العلوي في هذه الصفحة'), type: 'toggle' }),
      _hideFooter: wrap({ key: '_hideFooter', label: ui('إخفاء الفوتر في هذه الصفحة'), type: 'toggle' }),
    },
    // المخفي في هذه الصفحة يبقى ظاهراً في المحرر لكن باهتاً
    render: ({ children, primary, background, text, secondary, surface, font, headingFont, fontSize, _hideHeader, _hideFooter }) => (
      <PaletteCtx.Provider value={paletteOf({ primary, background, text, secondary, surface }, sampleStore()?.design?.primaryColor, sampleStore()?.design?.secondaryColor)}>
      <div dir={STORE_LANG === 'ar' ? 'rtl' : 'ltr'} style={{
        '--acc': /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(primary || '') ? primary : /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(sampleStore()?.design?.primaryColor || '') ? sampleStore().design.primaryColor : '#4f46e5', // فارغ = لون المتجر (كما في الثيم)
        fontFamily: `${font ? `'${font}', ` : ''}'IBM Plex Sans Arabic', system-ui, sans-serif`, minHeight: '100vh',
        // دائماً خلفية ونص المتجر (فارغ = أبيض/داكن كالثيم) — وإلا يتسرّب الوضع الليلي للوحة (.dark body) للمعاينة
        background: paletteOf({ background, text }).background,
        color: paletteOf({ background, text }).text,
        colorScheme: 'light',
        ...(Number(fontSize) > 0 ? { fontSize: `${fontSize}px` } : {}),
        ...(headingFont ? { '--font-h': `'${headingFont}', system-ui, sans-serif` } : {}),
      }}>
        {[font, headingFont].filter((f, i, a) => FONT_CSS[f] && a.indexOf(f) === i).map((f) => <link key={f} rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${FONT_CSS[f]}&display=swap`} />)}
        <style>{`${LAYOUT_CSS} .pk-sticky { position: sticky !important; top: 0; z-index: 30; } /* Puck يضع position: relative على كل عنصر */
          .pk-row > *:not([style*="flex:"]) { min-width: 0; } /* العناصر داخل الأعمدة بعرض محتواها (مثل الثيم) */
          .pk-nav-links { display: flex; } .pk-burger { display: none; }
          @media (max-width: 899px) { .pk-nav-links { display: none; } .pk-burger { display: inline-flex; } }
          /* الهاتف: منتجان في السطر (مثل الثيم)، وأعمدة الفوتر فوق بعض */
          @media (max-width: 640px) {
            .pk-shop-grid { grid-template-columns: repeat(2, 1fr) !important; }
            .pk-foot { flex-direction: column; gap: 22px !important; }
          }
          ${_hideHeader ? '[data-puck-component="header"] { opacity: .35; }' : ''}
          ${_hideFooter ? '[data-puck-component="footer"] { opacity: .35; }' : ''}`}</style>
        {children}
      </div>
      </PaletteCtx.Provider>
    ),
  },
}
