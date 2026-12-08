// «تصاميم الشريط العلوي». الشريط نفسه حاوية (ظاهرة في كل الصفحات): settings تخطيطه، و children
// عناصره وحاوياته (الشعار، القائمة، السلة، البحث، زر القائمة، أزرار…). حجم الأجزاء: Nfr أو auto أو % / px.
// المكتبة تكبر تدريجياً: كل شريط من الثيمات الحالية يُحوَّل إلى تصميم هنا.
import { createNode as n, isContainer } from './nodes'

const ROW = { direction: 'row', stackMobile: false, padX: 0, padY: 0, gap: 12, alignY: 'center' }
const row = (settings, children) => n('container', { ...ROW, ...settings }, children)
const vis = (node, mobile, desktop) => ({ ...node, visibility: { mobile, desktop } })
const icons = (burgerAlways = false) => row({ gap: 8, w: 'auto' }, [n('search'), n('cart'), vis(n('burger'), true, burgerAlways)])

// كل تصميم: إعدادات تخطيط الشريط + أبناؤه
export const HEADER_PRESETS = [
  {
    id: 'classic', label: 'كلاسيكي', hint: 'الشعار (auto) · القائمة (1fr، في الوسط) · الأيقونات (auto)',
    build: () => ({
      settings: { ...ROW, alignX: 'between', padX: 20, padY: 14, gap: 16 },
      children: [
        row({ w: 'auto' }, [n('logo')]),
        vis(row({ alignX: 'center' }, [n('menu')]), false, true),
        icons(),
      ],
    }),
  },
  {
    id: 'centered', label: 'الشعار في الوسط', hint: 'صف: بحث · الشعار · السلة، وتحته القائمة',
    build: () => ({
      settings: { direction: 'column', padX: 20, padY: 12, gap: 10, alignX: 'stretch' },
      children: [
        row({ alignX: 'between' }, [
          row({}, [n('search')]),
          row({ w: 'auto', alignX: 'center' }, [n('logo')]),
          row({ alignX: 'end' }, [n('cart'), vis(n('burger'), true, false)]),
        ]),
        vis(row({ alignX: 'center' }, [n('menu', { gap: 28 })]), false, true),
      ],
    }),
  },
  {
    id: 'drawer', label: 'قائمة جانبية', hint: 'الشعار والأيقونات، والقائمة في لوحة جانبية',
    build: () => {
      const burger = vis(n('burger', { links: n('menu').settings.links }), true, true)
      return {
        settings: { ...ROW, alignX: 'between', padX: 20, padY: 14 },
        children: [row({ w: 'auto' }, [n('logo')]), row({ gap: 8, w: 'auto' }, [n('search'), n('cart'), burger])],
      }
    },
  },
  // ── تصاميم للمتاجر (مستوحاة من HyperUI و Oxbow UI — MIT) ──
  {
    id: 'search', label: 'بحث عريض في الوسط', hint: 'الشعار · خانة بحث كبيرة في الوسط · السلة والقائمة الجانبية',
    build: () => ({
      settings: { ...ROW, alignX: 'between', padX: 20, padY: 14, gap: 20 },
      children: [
        row({ w: 'auto' }, [n('logo')]),
        row({ alignX: 'center' }, [n('search', { w: 400, wOpen: 560 })]),
        row({ gap: 8, w: 'auto' }, [n('cart'), n('burger', { links: n('menu').settings.links })]),
      ],
    }),
  },
  {
    id: 'stacked', label: 'صفّان', hint: 'الشعار والبحث والسلة في صف، والقائمة في صف تحته',
    build: () => ({
      settings: { direction: 'column', padX: 20, padY: 10, gap: 6, alignX: 'stretch' },
      children: [
        row({ alignX: 'between', gap: 20 }, [
          row({ w: 'auto' }, [n('logo')]),
          row({ alignX: 'center' }, [n('search', { w: 400, wOpen: 560 })]),
          row({ gap: 8, w: 'auto' }, [n('cart'), vis(n('burger'), true, false)]),
        ]),
        vis(row({ alignX: 'center', padY: 6 }, [n('menu', { gap: 32 })]), false, true),
      ],
    }),
  },
  {
    id: 'infobar', label: 'شريط معلومات + شريط', hint: 'سطر صغير بالهاتف والبريد، وتحته الشعار والقائمة والأيقونات',
    build: () => ({
      settings: { direction: 'column', padX: 20, padY: 8, gap: 8, alignX: 'stretch' },
      children: [
        vis(row({ alignX: 'between' }, [n('contact', { title: '', layout: 'inline', showAddress: false })]), false, true),
        row({ alignX: 'between', gap: 16, padY: 6 }, [
          row({ w: 'auto' }, [n('logo')]),
          vis(row({ alignX: 'center' }, [n('menu')]), false, true),
          icons(),
        ]),
      ],
    }),
  },
  {
    id: 'split', label: 'مقسوم (الشعار في الوسط)', hint: 'الروابط · الشعار في الوسط · البحث والسلة',
    build: () => ({
      settings: { ...ROW, alignX: 'between', padX: 20, padY: 14, gap: 16 },
      children: [
        vis(row({ alignX: 'start' }, [n('menu', { gap: 24 })]), false, true),
        row({ w: 'auto', alignX: 'center' }, [n('logo')]),
        row({ alignX: 'end', gap: 8 }, [n('search'), n('cart'), vis(n('burger'), true, false)]),
      ],
    }),
  },
  {
    id: 'inline', label: 'القائمة بجانب الشعار', hint: 'الشعار والروابط في البداية، والأيقونات في النهاية',
    build: () => ({
      settings: { ...ROW, alignX: 'between', padX: 20, padY: 14, gap: 16 },
      children: [
        row({ w: 'auto', gap: 36 }, [n('logo'), vis(n('menu', { gap: 24 }), false, true)]),
        icons(),
      ],
    }),
  },
  {
    id: 'cta', label: 'مع زر «اطلب الآن»', hint: 'الشعار · القائمة · السلة وزر طلب بارز',
    build: () => ({
      settings: { ...ROW, alignX: 'between', padX: 20, padY: 14, gap: 16 },
      children: [
        row({ w: 'auto' }, [n('logo')]),
        vis(row({ alignX: 'center' }, [n('menu')]), false, true),
        row({ gap: 8, w: 'auto' }, [n('search'), n('cart'), vis(n('button', { text: 'اطلب الآن', link: '/#products', style: 'solid' }), false, true), vis(n('burger'), true, false)]),
      ],
    }),
  },
]

export const buildHeader = (id = 'classic') => (HEADER_PRESETS.find((p) => p.id === id) ?? HEADER_PRESETS[0]).build()

const LAYOUT_KEYS = ['direction', 'stackMobile', 'alignX', 'alignY', 'gap', 'padX', 'padY', 'minH', 'width', 'scrollX']

// شريط من أي صيغة سابقة ← { settings, children } بالصيغة الحالية:
//  - إعدادات قديمة (layout/menu/showSearch) بلا أبناء ← تصميم بنفس الشكل
//  - حاوية واحدة داخل الشريط (الصيغة السابقة) ← تُرفع: تخطيطها للشريط وأبناؤها أبناؤه
export function normalizeHeader(header = {}) {
  const st = header.settings || {}
  let kids = header.children || []
  if (!kids.length) {
    const built = buildHeader(st.layout || 'classic')
    const visit = (list) => list.forEach((x) => {
      if ((x.type === 'menu' || (x.type === 'burger' && x.settings.links?.length)) && Array.isArray(st.menu) && st.menu.length) x.settings.links = st.menu
      if (x.type === 'search' && st.showSearch === false) x.visibility = { mobile: false, desktop: false }
      if (x.children) visit(x.children)
    })
    visit(built.children)
    return { settings: { ...st, ...built.settings }, children: built.children }
  }
  if (kids.length === 1 && isContainer(kids[0].type) && !('direction' in st)) {
    const only = kids[0]
    const layout = Object.fromEntries(LAYOUT_KEYS.filter((k) => k in only.settings).map((k) => [k, only.settings[k]]))
    kids = only.children || []
    return { settings: { ...st, ...layout }, children: kids }
  }
  return { settings: st, children: kids }
}
// اسم قديم (ما زال مستعملاً في اختبارات/استيرادات)
export const headerTreeFromSettings = (st = {}) => normalizeHeader({ settings: st }).children
