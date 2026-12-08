// «تصاميم الأقسام»: أشجار جاهزة من نفس الحاويات والعناصر — تُضاف بضغطة ثم تُعدّل حتى آخر عنصر.
// القالب الكامل والذكاء الاصطناعي يركّبان الصفحة من هذه التصاميم.

import { createNode as n } from './nodes'
import { buildHeader } from './headers'
import { buildFooter } from './footers'
import { tr } from '../lib/i18n'
import { storeValue } from '../lib/sampleStore'

const box = (settings, children) => n('container', settings, children)

export const PRESETS = [
  {
    id: 'hero-image', label: 'غلاف بصورة خلفية', category: 'hero',
    build: () => box(
      // خلفية داكنة حتى يُضاف للغلاف صورة (النص الأبيض يبقى مقروءاً)
      { width: 'full', minHeight: 'lg', alignX: 'center', alignY: 'center', padding: 'xl', bgImage: '', overlay: 40, bg: '#1f2937', fg: '#ffffff' },
      [
        n('heading', { text: 'أفضل المنتجات بأفضل الأسعار', tag: 'h1', size: 'xl', align: 'center' }),
        n('text', { text: 'توصيل لكل الولايات — الدفع عند الاستلام', size: 'lg', align: 'center' }),
        n('button', { text: 'تسوق الآن', link: '/#products', align: 'center' }),
      ],
    ),
  },
  {
    id: 'hero-split', label: 'غلاف: نص بجانب صورة', category: 'hero',
    build: () => box({ direction: 'row', alignY: 'center', padding: 'lg', gap: 'lg' }, [
      box({ basis: '50', gap: 'md', padding: 'none' }, [
        n('heading', { text: 'مجموعة جديدة وصلت', tag: 'h1', size: 'xl' }),
        n('text', { text: 'اكتشف أحدث المنتجات بجودة عالية وأسعار مناسبة.', size: 'lg' }),
        n('button', { text: 'تسوق الآن', link: '/#products' }),
      ]),
      box({ basis: '50', padding: 'none' }, [n('image', { ratio: '4/3' })]),
    ]),
  },
  {
    id: 'trust', label: 'شريط الثقة', category: 'content',
    build: () => box({ direction: 'row', stackMobile: false, padding: 'md', gap: 'md' },
      [['Truck', 'توصيل سريع'], ['Banknote', 'الدفع عند الاستلام'], ['ShieldCheck', 'ضمان الجودة']].map(([icon, label]) =>
        box({ alignX: 'center', gap: 'sm', padding: 'sm' }, [
          n('icon', { name: icon, size: 'md' }),
          n('heading', { text: label, tag: 'h3', size: 'sm', align: 'center' }),
        ])),
    ),
  },
  {
    id: 'image-text', label: 'صورة ونص', category: 'content',
    build: () => box({ direction: 'row', alignY: 'center', padding: 'lg', gap: 'lg' }, [
      box({ basis: '50', padding: 'none' }, [n('image', { ratio: '4/3' })]),
      box({ basis: '50', gap: 'md', padding: 'none' }, [
        n('heading', { text: 'قصتنا' }),
        n('text', { text: 'اكتب هنا نصاً عن متجرك أو منتجك: ما الذي يميزه ولماذا يختاره زبائنك.' }),
        n('button', { text: 'اكتشف المزيد', style: 'outline' }),
      ]),
    ]),
  },
  {
    id: 'text-center', label: 'نص في الوسط', category: 'content',
    build: () => box({ alignX: 'center', padding: 'xl', gap: 'md' }, [
      n('heading', { text: 'عنوان جديد', align: 'center' }),
      n('text', { text: 'اكتب هنا رسالتك لزبائنك.', align: 'center' }),
      n('button', { text: 'تسوق الآن', align: 'center' }),
    ]),
  },
  {
    id: 'columns-3', label: 'ثلاثة أعمدة', category: 'content',
    build: () => box({ direction: 'row', padding: 'lg', gap: 'lg' }, [1, 2, 3].map((i) =>
      box({ gap: 'sm', padding: 'none' }, [
        n('image', { ratio: '4/3' }),
        n('heading', { text: `ميزة ${i}`, tag: 'h3', size: 'md' }),
        n('text', { text: 'وصف قصير لهذه الميزة.', size: 'sm' }),
      ]))),
  },
  {
    id: 'banner', label: 'بانر صورة', category: 'content',
    build: () => box({ width: 'full', padding: 'none' }, [n('image', { rounded: false })]),
  },
  {
    id: 'products', label: 'منتجات', category: 'shop',
    build: () => box({ padding: 'lg' }, [n('products')]),
  },
  {
    id: 'bestsellers', label: 'الأكثر طلباً', category: 'shop',
    build: () => box({ padding: 'lg' }, [n('products', { source: 'bestsellers', limit: '8' })]),
  },
  {
    id: 'categories', label: 'تصنيفات', category: 'shop',
    build: () => box({ padding: 'lg' }, [n('categories')]),
  },
  {
    id: 'bundles', label: 'أطقم', category: 'shop',
    build: () => box({ padding: 'lg' }, [n('bundles')]),
  },
]

export const PRESET_CATEGORIES = [
  { id: 'hero', label: 'أغلفة' },
  { id: 'content', label: 'محتوى' },
  { id: 'shop', label: 'المتجر' },
]

// القسم المضاف يحمل اسم تصميمه (name) فيظهر في الطبقات «شريط الثقة» بدل «حاوية»
export function buildPreset(id) {
  const p = PRESETS.find((x) => x.id === id)
  if (!p) return null
  return { ...p.build(), name: p.label }
}

// الصفحات الثابتة (لا تُحذف). صفحات التاجر الإضافية: pages[slug] = { title, children }
// نصوص الصفحات الافتراضية (نفس ثيم mds-editable) — تُترجم بلغة المتجر عبر القاموس
const LEGAL_TEXT = {"privacy": {"title": "سياسة الخصوصية", "blocks": [{"title": "البيانات التي نجمعها", "body": "نجمع فقط المعلومات الضرورية لمعالجة طلباتكم، مثل الاسم ورقم الهاتف وعنوان التوصيل."}, {"title": "حماية البيانات", "body": "نحافظ على بياناتكم ولا نستعملها إلا لمعالجة طلباتكم والتواصل معكم بشأنها."}, {"title": "مشاركة المعلومات", "body": "لا نبيع بياناتكم ولا نشاركها مع أي جهة، باستثناء شركات التوصيل لإيصال طلبكم."}]}, "terms": {"title": "شروط الاستخدام", "blocks": [{"title": "الطلبات", "body": "يتم تأكيد الطلبات عبر الهاتف قبل الشحن، والأسعار المعروضة هي الأسعار النهائية للمنتجات."}, {"title": "التوصيل والدفع", "body": "تكلفة التوصيل حسب الولاية ونوع التوصيل، والدفع عند الاستلام."}, {"title": "القانون الحاكم", "body": "تخضع كل التعاملات للقوانين المعمول بها في الجمهورية الجزائرية الديمقراطية الشعبية."}]}, "cookies": {"title": "ملفات تعريف الارتباط", "blocks": [{"title": "الملفات الأساسية", "body": "نستعمل ملفات ضرورية لعمل سلة المشتريات وحفظ اختياراتكم في المتجر."}, {"title": "تحسين التجربة", "body": "تساعدنا بعض الملفات على فهم استعمال المتجر لتحسين خدماتنا."}]}}
const TX = {"successTitle": "تم تأكيد طلبك!", "successDesc": "شكراً لثقتك بنا. طلبك في أيدٍ أمينة وسنتواصل معك قريباً لتأكيد التسليم", "backToShop": "العودة للتسوق", "contactSect": "تواصل معنا", "contactTagline": "نحن هنا للإجابة على استفساراتكم", "contactInfoTitle": "معلومات الاتصال"}
// الصفحات القانونية: عنوان + أقسام (حاويات وعناوين ونصوص) — لا جزء ثابت فيها
export const legalPage = (id, band = (title) => box({ padY: 56, padX: 20, alignX: 'center', gap: 12 }, [n('heading', { text: title, tag: 'h1', size: 'xl', align: 'center' }), n('divider')])) => ({
  children: [
    band(LEGAL_TEXT[id].title),
    box({ padY: 40, padX: 20, alignX: 'center' }, [box({ w: '820px', padY: 0, padX: 0, gap: 0 }, LEGAL_TEXT[id].blocks.map((b) => box({ padY: 16, padX: 0, gap: 6 }, [n('heading', { text: b.title, tag: 'h3', size: 'sm' }), n('text', { text: b.body, size: 'md' })])))]),
  ],
})
// اتصل بنا: عنوان + (معلومات التواصل | الاستمارة)
export const contactPage = (band = () => box({ padY: 56, padX: 20, alignX: 'center', gap: 10 }, [n('heading', { text: TX.contactSect, tag: 'h1', size: 'xl', align: 'center' }), n('text', { text: TX.contactTagline, align: 'center' })])) => ({
  children: [
    band(),
    box({ direction: 'row', stackMobile: true, padY: 32, padX: 20, gap: 24, alignY: 'start' }, [
      box({ w: '1fr', padY: 24, padX: 24, borderW: 1, borderColor: '', radius: 16, gap: 8 }, [n('contact', { title: TX.contactInfoTitle })]),
      box({ w: '1.5fr', padY: 0, padX: 0 }, [n('contactForm')]),
    ]),
  ],
})
// صفحة الشكر: أيقونة + عنوان + رسالة + ملخص الطلب + زر + منتجات مقترحة
export const successPage = (card = 'classic') => ({
  children: [
    box({ padY: 56, padX: 20, alignX: 'center', gap: 12 }, [
      n('icon', { name: 'BadgeCheck', size: 'lg', align: 'center' }),
      n('heading', { text: TX.successTitle, tag: 'h1', size: 'xl', align: 'center' }),
      n('text', { text: TX.successDesc, align: 'center' }),
    ]),
    box({ padY: 0, padX: 20, alignX: 'center', gap: 16 }, [box({ w: '760px', padY: 0, padX: 0, gap: 16 }, [n('orderSummary'), n('button', { text: TX.backToShop, link: '/', style: 'solid', full: true })])]),
    box({ padY: 48, padX: 20 }, [n('products', { title: 'قد يعجبك أيضاً', source: 'latest', card, limit: '4' })]),
  ],
})

// صفحات المتجر الثابتة: كل صفحة (غير الرئيسية) فيها جزء ثابت (core) لمنطقها، والتاجر يضيف حوله ما يريد
export const FIXED_PAGES = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'product', label: 'صفحة المنتج', build: () => defaultProductPage() },
  { id: 'cart', label: 'السلة', build: () => ({ children: [n('cartMain')] }) },
  // بعد الطلب: الزبون راضٍ — أفضل مكان لاقتراح طلب ثانٍ
  { id: 'success', label: 'صفحة الشكر (بعد الطلب)', build: () => successPage() },
  { id: 'bundle', label: 'صفحة الطقم', build: () => ({ children: [n('bundleMain')] }) },
  { id: 'contact', label: 'اتصل بنا', build: () => contactPage() },
  { id: 'privacy', label: 'سياسة الخصوصية', build: () => legalPage('privacy') },
  { id: 'terms', label: 'الشروط', build: () => legalPage('terms') },
  { id: 'cookies', label: 'ملفات الارتباط', build: () => legalPage('cookies') },
  { id: 'confirm', label: 'تأكيد الطلب برسالة (SMS)', build: () => ({ children: [n('confirmMain')] }) },
]
// صفحة ثابتة ناقصة في ملف قديم ← تصميمها الأول
export const withFixedPages = (site) => {
  const missing = FIXED_PAGES.filter((p) => p.build && !site.pages?.[p.id]?.children)
  return missing.length ? { ...site, pages: { ...site.pages, ...Object.fromEntries(missing.map((p) => [p.id, p.build()])) } } : site
}
// روابط محجوزة لا تُستعمل لصفحة جديدة
export const RESERVED_SLUGS = ['home', 'product', 'cart', 'success', 'confirm', 'bundle', 'contact', 'privacy', 'terms', 'cookies', 'p', 'api', 'show']
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/

export const defaultProductPage = () => ({
  children: [
    n('productMain'),
    box({ padY: 48 }, [n('products', { title: 'قد يعجبك أيضاً', limit: '4' })]),
  ],
})
export const newCustomPage = (title) => ({
  title,
  children: [box({ alignX: 'center', padding: 'xl', gap: 'md' }, [
    n('heading', { text: title, tag: 'h1', align: 'center' }),
    n('text', { text: 'اكتب محتوى الصفحة هنا.', align: 'center' }),
  ])],
})

// الصفحة الرئيسية الافتراضية = قالب بسيط من التصاميم
export function defaultSite() {
  const hb = buildHeader('classic')
  const header = { ...n('header', hb.settings), children: hb.children }
  const fb = buildFooter('columns')
  const footer = { ...n('footer', fb.settings), children: fb.children }
  return {
    version: 0,
    tokens: { primary: '', secondary: '', background: '', text: '', font: '', radius: '', density: '' },
    header: { ...header, id: 'header' },
    footer: { ...footer, id: 'footer' },
    pages: {
      home: { children: ['hero-image', 'trust', 'bundles', 'categories', 'products'].map(buildPreset) },
      product: defaultProductPage(),
    },
  }
}

// ── القوالب: صفحة رئيسية كاملة جاهزة لكل ثيم ──
// «واجهة الألوان» (Vitrine Couleurs) كشجرة — نفس VITRINE_HOME في ثيم mds-editable.
// {{hero.image}} / {{hero.title}} / {{hero.subtitle}} = بيانات غلاف المتجر الحالية (الثيم يبدّلها)
export function vitrineHome() {
  return [
    { ...box({ width: 'boxed', minH: 560, bgImage: '{{hero.image}}', overlay: 45, alignX: 'start', alignY: 'center', padX: 20, padY: 48, gap: 16, fg: '#ffffff' }, [
      n('heading', { text: '{{hero.title}}', tag: 'h1', size: 'xl', align: 'start' }),
      n('text', { text: '{{hero.subtitle}}', size: 'lg', align: 'start' }),
      n('button', { text: 'تسوق الآن', link: '/#products', style: 'solid', align: 'start' }),
    ]), name: 'الغلاف' },
    { ...box({ padY: 48, padX: 20 }, [n('bundles', { layout: 'cards' })]), name: 'الأطقم' },
    { ...box({ padY: 56, padX: 20 }, [n('categories', { layout: 'circles' })]), name: 'التصنيفات' },
    { ...box({ bg: '#F6F7F9', padY: 64, padX: 20 }, [n('products', { source: 'latest', layout: 'grid', card: 'classic', columns: 4, limit: '0' })]), name: 'المنتجات' },
  ]
}

// «الستايل الحضري» (Style Urbain / cloth-street-style) كشجرة: ورقي + حبر + أحمر، حواف حادة وإطارات
// عنوان صفحة (حاوية + عنوان كبير) — القوالب تضعه بدل عنوان الصفحة الأصلي
const LEGAL_TITLES = { privacy: 'سياسة الخصوصية', terms: 'الشروط', cookies: 'ملفات الارتباط' }
const legalPages = (band) => Object.fromEntries(Object.keys(LEGAL_TITLES).map((id) => [id, legalPage(id, band)]))
const suggest = (card) => box({ padY: 48, padX: 20 }, [n('products', { title: 'قد يعجبك أيضاً', source: 'latest', card, limit: '4' })])

const INK = '#0A0906'
const PAPER = '#F2EFE8'
const RED = '#FF2D00'
// شكل نتائج البحث في شريط القالب
const searchStyle = (list, resultStyle) => list.map((x) => (x.type === 'search'
  ? { ...x, settings: { ...x.settings, resultStyle } }
  : x.children ? { ...x, children: searchStyle(x.children, resultStyle) } : x))

export function streetSite() {
  const site = defaultSite()
  const stat = (big, small) => box({ padX: 24, padY: 28, gap: 6, borderW: 1, borderColor: INK, alignX: 'start' }, [
    n('heading', { text: big, tag: 'h3', size: 'xl' }),
    n('text', { text: small, size: 'sm', fg: '#6B6560' }),
  ])
  const home = [
    { ...box({ width: 'boxed', minH: 760, bgImage: '{{hero.image}}', overlay: 35, alignX: 'start', alignY: 'end', padX: 20, padY: 80, gap: 24, fg: PAPER }, [
      n('text', { text: '— الإصدار الأول · ملابس الشارع · {{year}}', size: 'sm', fg: RED }),
      n('heading', { text: '{{hero.title}}', tag: 'h1', size: 'xxl', align: 'start' }),
      n('divider'),
      { ...box({ direction: 'row', stackMobile: true, alignX: 'between', alignY: 'center', padX: 0, padY: 0, gap: 16 }, [
        box({ w: 'auto', direction: 'row', padX: 0, padY: 0, gap: 8, stackMobile: false }, [
          n('button', { text: '↓ شوف الكولكشن', link: '/#products', style: 'solid', accent: INK }),
        ]),
        n('text', { text: '{{hero.subtitle}}', size: 'sm' }),
      ]), name: 'أزرار الغلاف' },
    ]), name: 'الغلاف' },
    { ...box({ width: 'full', direction: 'row', stackMobile: false, padX: 0, padY: 0, gap: 0, alignY: 'stretch' }, [
      stat('100%', 'أصلي'), stat('4', 'قطعة'), stat('48H', 'توصيل'), stat('DZ', 'محلي'),
    ]), name: 'شريط الأرقام' },
    { ...box({ width: 'full', padX: 20, padY: 24, borderW: 1, borderColor: INK }, [n('categories', { showTitle: false, layout: 'chips' })]), name: 'التصنيفات' },
    { ...box({ width: 'full', padX: 0, padY: 0 }, [n('products', { showTitle: false, source: 'latest', layout: 'grid', card: 'outline', columns: 4, limit: '0' })]), name: 'المنتجات' },
    { ...box({ width: 'boxed', bg: RED, fg: PAPER, minH: 420, alignX: 'start', alignY: 'center', padX: 20, padY: 64, gap: 24 }, [
      n('heading', { text: 'ما تلبسه يقول من أنت.', tag: 'h2', size: 'xxl' }),
      n('button', { text: '↗ تسوق الآن', link: '/#products', style: 'solid', accent: PAPER }),
      n('heading', { text: '{{store.name}}', tag: 'h3', size: 'xl', align: 'end' }),
    ]), name: 'شريط RAW' },
  ]
  const hb = buildHeader('drawer')
  const fb = buildFooter('columns')
  return {
    ...site,
    tokens: { ...site.tokens, primary: RED, secondary: RED, background: PAPER, text: INK, font: 'Space Mono', headingFont: 'Unbounded', radius: 0, btnRadius: 0, formDesign: 'sharp' },
    header: { ...site.header, settings: { ...site.header.settings, ...hb.settings, bg: PAPER, fg: INK, accent: RED, annBg: PAPER, annFg: RED }, children: searchStyle(hb.children, 'cards') },
    footer: { ...site.footer, settings: { ...site.footer.settings, ...fb.settings, bg: INK, fg: '#B8B2A8', accent: RED }, children: fb.children },
    pages: {
      ...site.pages,
      home: { children: home },
      product: { children: [n('productMain'), suggest('outline')] },
      cart: { children: [box({ padY: 40, padX: 20, gap: 12 }, [n('heading', { text: 'السلة.', tag: 'h1', size: 'xxl' }), n('divider')]), n('cartMain', { showTitle: false })] },
      success: successPage('outline'),
      bundle: { children: [n('bundleMain'), suggest('outline')] },
      contact: contactPage(() => box({ bg: RED, fg: PAPER, minH: 260, alignY: 'end', padY: 56, padX: 20, gap: 8 }, [n('heading', { text: 'اتصل بنا.', tag: 'h1', size: 'xxl' }), n('text', { text: 'نرد عليك خلال 24 ساعة', size: 'sm' })])),
      ...legalPages((title) => box({ bg: INK, fg: PAPER, padY: 64, padX: 20 }, [n('heading', { text: title, tag: 'h1', size: 'xxl' })])),
    },
  }
}

// «الابتكار التقني» (Innovation Technologique / electronics-tech-innovation): داكن + سماوي، Cairo + JetBrains Mono
export function techSite() {
  const site = defaultSite()
  const C = { bg: '#060A12', card: '#0E1626', bd: '#1E2A3F', txt: '#E6EDF7', sub: '#7C8DA6', a: '#00E5FF', hot: '#FF2E88' }
  const trustItem = (icon, title, sub) => box({ direction: 'row', stackMobile: false, alignY: 'center', gap: 12, padX: 20, padY: 18, borderW: 1, borderColor: C.bd }, [
    n('icon', { name: icon, size: 'sm', align: 'center' }),
    box({ padX: 0, padY: 0, gap: 2 }, [n('heading', { text: title, tag: 'h3', size: 'sm' }), n('text', { text: sub, size: 'sm', fg: C.sub })]),
  ])
  const home = [
    { ...box({ width: 'boxed', minH: 760, bgImage: '{{hero.image}}', overlay: 55, alignX: 'start', alignY: 'center', padX: 20, padY: 80, gap: 20, fg: C.txt }, [
      box({ w: 'auto', padX: 12, padY: 4, borderW: 1, borderColor: C.a, radius: 4, fg: C.a }, [n('text', { text: 'تقنية · ابتكار · جودة', size: 'sm' })]),
      n('heading', { text: '{{hero.title}}', tag: 'h1', size: 'xl', align: 'start' }),
      n('text', { text: '{{hero.subtitle}}', size: 'lg', fg: C.sub }),
      box({ direction: 'row', stackMobile: false, w: 'auto', padX: 0, padY: 0, gap: 12 }, [
        n('button', { text: 'تسوق الآن', link: '/#products', style: 'solid' }),
        n('button', { text: 'السلة', link: '/cart', style: 'outline' }),
      ]),
    ]), name: 'الغلاف' },
    { ...box({ padX: 24, padY: 40 }, [
      box({ direction: 'row', stackMobile: true, padX: 0, padY: 0, gap: 0, bg: C.card, radius: 6 }, [
        trustItem('Truck', 'توصيل سريع', 'لكل الولايات'), trustItem('ShieldCheck', 'جودة مضمونة', 'منتجات أصلية 100%'),
        trustItem('BadgeCheck', 'دفع آمن', 'الدفع عند الاستلام'), trustItem('Headphones', 'دعم 24/7', 'فريق متخصص للمساعدة'),
      ]),
    ]), name: 'شريط الثقة' },
    { ...box({ padX: 24, padY: 16, gap: 12 }, [n('text', { text: '// الفئات', size: 'sm', fg: C.sub }), n('categories', { showTitle: false, layout: 'chips' })]), name: 'التصنيفات' },
    { ...box({ padX: 24, padY: 40, gap: 20 }, [n('heading', { text: 'المنتجات', tag: 'h2', size: 'lg' }), n('products', { showTitle: false, source: 'latest', layout: 'grid', card: 'compact', columns: 4, limit: '0' })]), name: 'المنتجات' },
  ]
  const hb = buildHeader('classic')
  const fb = buildFooter('columns')
  return {
    ...site,
    tokens: { ...site.tokens, primary: C.a, secondary: C.hot, background: C.bg, text: C.txt, surface: C.card, line: C.bd, font: 'Cairo', headingFont: 'Cairo', radius: 4, btnRadius: 4, formDesign: 'soft', fieldBg: C.bg },
    header: { ...site.header, settings: { ...site.header.settings, ...hb.settings, bg: C.bg, fg: C.txt, accent: C.a, annBg: C.a, annFg: '#04121A' }, children: searchStyle(hb.children, 'list') },
    footer: { ...site.footer, settings: { ...site.footer.settings, ...fb.settings, bg: C.bg, fg: C.sub, accent: C.a }, children: fb.children },
    pages: {
      ...site.pages,
      home: { children: home },
      product: { children: [n('productMain'), suggest('compact')] },
      success: successPage('compact'),
      bundle: { children: [n('bundleMain'), suggest('compact')] },
      contact: contactPage(() => box({ bg: C.card, padY: 48, padX: 20, alignX: 'center' }, [n('heading', { text: 'اتصل بنا', tag: 'h1', size: 'lg', align: 'center' })])),
      ...legalPages((title) => box({ bg: C.card, padY: 48, padX: 20, alignX: 'center' }, [n('heading', { text: title, tag: 'h1', size: 'lg', align: 'center' })])),
    },
  }
}

export const TEMPLATES = [
  { id: 'vitrine', label: 'واجهة الألوان', site: () => { const s = defaultSite(); return { ...s, pages: { ...s.pages, home: { children: vitrineHome() } } } } },
  { id: 'street', label: 'الستايل الحضري', site: streetSite },
  { id: 'tech', label: 'الابتكار التقني', site: techSite },
]

export function templateSite(id = 'vitrine') {
  return (TEMPLATES.find((x) => x.id === id) ?? TEMPLATES[0]).site()
}

// قيم ديناميكية للعرض داخل المحرر (المتجر الحقيقي يبدّلها في الثيم)
export const DYN_SAMPLE = {
  'hero.title': 'أفضل المنتجات بأسعار مميزة',
  'hero.subtitle': 'اكتشف تشكيلتنا الجديدة من المنتجات المتميزة',
  'hero.image': 'https://t4.ftcdn.net/jpg/19/45/43/41/360_F_1945434194_5MizTuqCTgYdnbzpshNchmmxoYK1cy6U.jpg',
  'store.name': 'متجري',
  'store.about': 'نبذة قصيرة عن المتجر',
  year: String(new Date().getFullYear()),
}
export const dynSample = (v) => String(v ?? '').replace(/\{\{\s*(hero\.title|hero\.subtitle|hero\.image|store\.name|store\.about|year)\s*\}\}/g, (_m, k) => storeValue(k) || tr(DYN_SAMPLE[k] ?? ''))
