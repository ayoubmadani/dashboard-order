// شكل ملف إعدادات «صمّم متجرك»: شجرة حاويات وعناصر (مثل Elementor).
//
// site = {
//   version, tokens,
//   header: Node(type 'header'), footer: Node(type 'footer'),   ← ثابتان في كل الصفحات
//   pages: { home: { children: Node[] } }
// }
// Node = { id, type, settings, visibility: { mobile, desktop }, children?: Node[] }  (children للحاويات فقط)
//
// قيمة فارغة '' = افتراضي الثيم (أو بيانات المتجر للنصوص والصور).
// المنتجات والتصنيفات والأطقم والشعار والتواصل ليست هنا — الثيم يقرؤها من بيانات المتجر.
// يجب أن يطابق ما يرسمه الثيم mds-editable (mdstore-store/src/theme/mds-editable.tsx).

export const MAX_DEPTH = 4 // أعمق حاوية: المستوى 4 (عناصرها في المستوى 5)
export const LIMITS = { nodesPerPage: 400 }

// إعدادات المتصفح كله (لوحة «الصفحة» عند عدم تحديد عنصر) — مجمّعة. فارغ = افتراضي الثيم
export const TOKEN_GROUPS = [
  { id: 'colors', label: 'الألوان' },
  { id: 'type', label: 'النصوص' },
  { id: 'corners', label: 'الحواف' },
  { id: 'space', label: 'المسافات' },
  { id: 'form', label: 'استمارة الطلب (المنتج والسلة)' },
]
export const TOKEN_FIELDS = [
  { key: 'primary', group: 'colors', label: 'اللون الأساسي', type: 'color' },
  { key: 'secondary', group: 'colors', label: 'اللون الثانوي (الشارات)', type: 'color' },
  { key: 'background', group: 'colors', label: 'لون الخلفية', type: 'color' },
  { key: 'text', group: 'colors', label: 'لون النص', type: 'color' },
  { key: 'surface', hidden: true, group: 'colors', label: 'لون البطاقات', type: 'color' },
  { key: 'line', hidden: true, group: 'colors', label: 'لون الخطوط والإطارات', type: 'color' },
  {
    key: 'font', locked: true, group: 'type', label: 'الخط', type: 'select',
    options: [
      { value: '', label: 'خط الثيم' },
      { value: 'IBM Plex Sans Arabic', label: 'IBM Plex Sans Arabic' },
      { value: 'Cairo', label: 'Cairo' },
      { value: 'Tajawal', label: 'Tajawal' },
      { value: 'Space Mono', label: 'Space Mono (أحادي العرض)' },
    ],
  },
  {
    key: 'headingFont', locked: true, group: 'type', label: 'خط العناوين', type: 'select',
    options: [
      { value: '', label: 'نفس خط النص' },
      { value: 'Unbounded', label: 'Unbounded (عريض)' },
      { value: 'Cairo', label: 'Cairo' },
      { value: 'Tajawal', label: 'Tajawal' },
      { value: 'IBM Plex Sans Arabic', label: 'IBM Plex Sans Arabic' },
    ],
  },
  { key: 'fontSize', group: 'type', label: 'حجم النص الأساسي', type: 'number', unit: 'px', min: 13, max: 20, step: 1 },
  {
    key: 'headingWeight', locked: true, group: 'type', label: 'سُمك العناوين', type: 'select',
    options: [{ value: '', label: 'حسب الثيم' }, { value: '600', label: 'متوسط' }, { value: '700', label: 'عريض' }, { value: '800', label: 'عريض جداً' }],
  },
  { key: 'radius', locked: true, group: 'corners', label: 'استدارة البطاقات والأقسام', type: 'number', unit: 'px', min: 0, max: 32, step: 2 },
  { key: 'btnRadius', locked: true, group: 'corners', label: 'استدارة الأزرار', type: 'number', unit: 'px', min: 0, max: 40, step: 2 },
  // استمارة الطلب: صفحة المنتج والسلة والأطقم معاً — فارغ = نص/شكل الثيم
  { key: 'formTitle', group: 'form', label: 'عنوان الاستمارة', type: 'text', max: 60, placeholder: 'أدخل بيانات التسليم' },
  { key: 'formSub', group: 'form', label: 'النص تحت العنوان', type: 'text', max: 120, placeholder: 'سنتواصل معك هاتفياً لتأكيد طلبك' },
  { key: 'orderNowText', group: 'form', label: 'نص زر «اطلب الآن»', type: 'text', max: 30, placeholder: 'اطلب الآن' },
  { key: 'formButton', group: 'form', label: 'نص زر تأكيد الطلب', type: 'text', max: 30, placeholder: 'تأكيد الطلب' },
  { key: 'formOpen', group: 'form', label: 'في صفحة المنتج', type: 'select', options: [{ value: '', label: 'زرّا «أضف للسلة» و«اطلب الآن» أولاً' }, { value: 'open', label: 'الاستمارة مفتوحة مباشرة' }] },
  { key: 'addToCart', group: 'form', label: 'زر «أضف للسلة»', type: 'select', options: [{ value: '', label: 'إظهار' }, { value: 'hide', label: 'إخفاء' }] },
  { key: 'cartDrawer', group: 'form', label: 'بعد «أضف للسلة» وزر السلة', type: 'select', options: [{ value: '', label: 'رسالة «أُضيف» فقط' }, { value: 'drawer', label: 'سلة منزلقة من الجانب' }] },
  { key: 'formDesign', group: 'form', label: 'تصميم الاستمارة', type: 'select', options: [{ value: '', label: 'بطاقة' }, { value: 'sharp', label: 'حادّ (زوايا مربعة وإطار سميك)' }, { value: 'soft', label: 'ناعم (حقول ممتلئة)' }, { value: 'minimal', label: 'بسيط (بلا بطاقة)' }] },
  { key: 'formList', group: 'form', label: 'حقول الاستمارة', type: 'formlist' },
  { key: 'formFields', group: 'form', label: 'شكل الحقول', type: 'select', options: [{ value: '', label: 'بإطار' }, { value: 'filled', label: 'ممتلئة' }, { value: 'line', label: 'خط سفلي فقط' }] },
  { key: 'formBg', hidden: true, group: 'form', label: 'خلفية الاستمارة', type: 'color' },
  { key: 'formText', hidden: true, group: 'form', label: 'نص الاستمارة', type: 'color' },
  { key: 'fieldBg', hidden: true, group: 'form', label: 'خلفية الحقول', type: 'color' },
  {
    key: 'density', group: 'space', label: 'المسافات', type: 'select',
    options: [
      { value: '', label: 'مريحة' },
      { value: 'compact', label: 'مضغوطة' },
    ],
  },
]

export const DEFAULT_TOKENS = { primary: '', secondary: '', background: '', text: '', surface: '', line: '', font: '', headingFont: '', fontSize: '', headingWeight: '', radius: '', btnRadius: '', density: '' }
// قيم قديمة لاستدارة الحواف (أسماء) ← px
export const migrateTokens = (t = {}) => ({ ...t, ...(typeof t.radius === 'string' && t.radius in { none: 1, sm: 1, md: 1, lg: 1 } ? { radius: { none: 0, sm: 6, md: 12, lg: 20 }[t.radius] } : {}) })

// ألوان عقدة واحدة فوق ألوان المتجر — في كل العقد. فارغ = ألوان المتجر
export const STYLE_FIELDS = [
  { key: 'bg', label: 'الخلفية', type: 'role' },
  { key: 'fg', label: 'لون النص', type: 'role' },
  { key: 'accent', label: 'لون الأزرار والعناوين', type: 'role' },
]
const STYLE_DEFAULTS = Object.fromEntries(STYLE_FIELDS.map((f) => [f.key, '']))

const FROM_STORE = 'من بيانات المتجر'
const SIZE = (label = 'الحجم', huge = false) => ({
  key: 'size', label, type: 'select',
  options: [
    { value: 'sm', label: 'صغير' }, { value: 'md', label: 'متوسط' }, { value: 'lg', label: 'كبير' }, { value: 'xl', label: 'كبير جداً' },
    ...(huge ? [{ value: 'xxl', label: 'ضخم' }] : []),
  ],
})
// المحاذاة بأزرار أيقونات (مثل Figma). icon = أيقونة lucide، والأفقية تُعكس في RTL (البداية = يمين)
const ALIGN = {
  key: 'align', label: 'المحاذاة', type: 'align', axis: 'x',
  options: [
    { value: 'start', label: 'البداية', icon: 'AlignStartVertical' },
    { value: 'center', label: 'الوسط', icon: 'AlignCenterVertical' },
    { value: 'end', label: 'النهاية', icon: 'AlignEndVertical' },
  ],
}
const SPACE = (key, label) => ({
  key, label, type: 'select',
  options: [
    { value: 'none', label: 'بدون' }, { value: 'sm', label: 'صغيرة' }, { value: 'md', label: 'متوسطة' }, { value: 'lg', label: 'كبيرة' }, { value: 'xl', label: 'كبيرة جداً' },
  ],
})
const LINK = (label = 'الرابط') => ({ key: 'link', label, type: 'text', max: 300, placeholder: '/product/... أو https://...' })

export const ICONS = ['Truck', 'Banknote', 'ShieldCheck', 'BadgeCheck', 'Headphones', 'RotateCcw', 'Gift', 'Star', 'Heart', 'Clock', 'MapPin', 'Phone']

export const NODE_TYPES = {
  // ── حاوية: الوحيدة التي لها أبناء ──
  container: {
    label: 'حاوية',
    icon: 'Square',
    group: 'layout',
    container: true,
    fields: [
      // الاتجاه (direction) لا يُعدّل يدوياً: يحدده التقسيم — عمودي ← أعمدة، أفقي ← فوق بعض
      { key: 'stackMobile', label: 'الأعمدة فوق بعض على الهاتف', type: 'toggle', when: (st) => st.direction === 'row' && !st.scrollX },
      { key: 'scrollX', label: 'تمرير أفقي (الأجزاء تبقى بجانب بعض)', type: 'toggle', when: (st) => st.direction === 'row' },
      {
        key: 'width', label: 'عرض القسم', type: 'select',
        options: [{ value: 'boxed', label: 'المحتوى داخل عرض الموقع (الخلفية بعرض الشاشة)' }, { value: 'full', label: 'المحتوى بعرض الشاشة' }],
      },
      // العرض بالأرقام: 40% أو 320px — فارغ = تلقائي (يتقاسم المساحة)
      { key: 'w', label: 'العرض', type: 'size', units: ['fr', '%', 'px'] },
      // محاذاة فيزيائية (أفقي/عمودي) مهما كان الترتيب — الثيم يحوّلها إلى align/justify حسب الاتجاه
      {
        key: 'alignX', label: 'أفقياً', type: 'align', axis: 'x',
        options: [
          { value: 'start', label: 'البداية', icon: 'AlignStartVertical' },
          { value: 'center', label: 'الوسط', icon: 'AlignCenterVertical' },
          { value: 'end', label: 'النهاية', icon: 'AlignEndVertical' },
          { value: 'stretch', label: 'ملء العرض', icon: 'StretchHorizontal' },
          { value: 'between', label: 'توزيع بالتساوي', icon: 'AlignHorizontalSpaceBetween' },
        ],
      },
      {
        key: 'alignY', label: 'عمودياً', type: 'align', axis: 'y',
        options: [
          { value: 'start', label: 'الأعلى', icon: 'AlignStartHorizontal' },
          { value: 'center', label: 'الوسط', icon: 'AlignCenterHorizontal' },
          { value: 'end', label: 'الأسفل', icon: 'AlignEndHorizontal' },
          { value: 'stretch', label: 'ملء الارتفاع', icon: 'StretchVertical' },
          { value: 'between', label: 'توزيع بالتساوي', icon: 'AlignVerticalSpaceBetween' },
        ],
      },
      { key: 'gap', label: 'المسافة بين العناصر', type: 'number', unit: 'px', min: 0, max: 200, step: 4 },
      { key: 'padY', label: 'الحشوة: أعلى وأسفل', type: 'number', unit: 'px', min: 0, max: 400, step: 4 },
      { key: 'padX', label: 'الحشوة: يمين ويسار', type: 'number', unit: 'px', min: 0, max: 400, step: 4 },
      { key: 'minH', label: 'أقل ارتفاع', type: 'number', unit: 'px', min: 0, max: 1600, step: 10 },
      { key: 'fill', label: 'خلفية جاهزة', type: 'select', options: [{ value: '', label: 'بدون' }, { value: 'primary', label: 'بلون المتجر' }, { value: 'soft', label: 'فاتحة' }] },
      { key: 'bgImage', label: 'صورة خلفية', type: 'image', placeholder: 'اختياري' },
      { key: 'overlay', label: 'تعتيم صورة الخلفية (%)', type: 'number', min: 0, max: 90, step: 10, when: (st) => !!st.bgImage },
      { key: 'radius', label: 'استدارة الحواف', type: 'number', unit: 'px', min: 0, max: 200, step: 2 },
      { key: 'borderW', label: 'سُمك الإطار', type: 'number', unit: 'px', min: 0, max: 12, step: 1 },
      { key: 'borderColor', label: 'لون الإطار', type: 'role', when: (st) => Number(st.borderW) > 0 },
    ],
    defaults: {
      direction: 'column', stackMobile: true, width: 'boxed', w: '', alignX: 'stretch', alignY: 'start',
      scrollX: false, gap: 16, padY: 24, padX: 24, minH: 0, bgImage: '', overlay: 40, radius: 0, borderW: 0, borderColor: '',
    },
  },

  // ── عناصر أساسية ──
  heading: {
    label: 'عنوان', icon: 'Heading', group: 'basic',
    fields: [
      { key: 'text', label: 'النص', type: 'text', max: 120 },
      { key: 'tag', label: 'المستوى (SEO)', type: 'select', options: [{ value: 'h1', label: 'H1 (مرة واحدة في الصفحة)' }, { value: 'h2', label: 'H2' }, { value: 'h3', label: 'H3' }] },
      SIZE('الحجم', true), ALIGN,
    ],
    defaults: { text: 'عنوان جديد', tag: 'h2', size: 'lg', align: 'start' },
  },
  text: {
    label: 'نص', icon: 'Type', group: 'basic',
    fields: [{ key: 'text', label: 'النص', type: 'textarea', max: 1000 }, SIZE(), ALIGN],
    defaults: { text: 'اكتب هنا رسالتك لزبائنك.', size: 'md', align: 'start' },
  },
  button: {
    label: 'زر', icon: 'MousePointerClick', group: 'basic',
    fields: [
      { key: 'text', label: 'نص الزر', type: 'text', max: 40 },
      LINK(),
      { key: 'style', label: 'الشكل', type: 'select', options: [{ value: 'solid', label: 'ممتلئ' }, { value: 'outline', label: 'إطار' }, { value: 'link', label: 'رابط' }] },
      ALIGN,
      { key: 'full', label: 'بعرض كامل', type: 'toggle' },
    ],
    defaults: { text: 'تسوق الآن', link: '/#products', style: 'solid', align: 'start', full: false },
  },
  image: {
    label: 'صورة', icon: 'Image', group: 'basic',
    fields: [
      { key: 'src', label: 'الصورة', type: 'image' },
      { key: 'alt', label: 'وصف الصورة (SEO)', type: 'text', max: 120 },
      LINK('رابط عند الضغط'),
      {
        key: 'ratio', label: 'النسبة', type: 'select',
        options: [{ value: 'auto', label: 'الأصلية' }, { value: '1/1', label: 'مربعة' }, { value: '4/3', label: '4:3' }, { value: '16/9', label: '16:9' }, { value: '3/4', label: 'طولية 3:4' }],
      },
      { key: 'rounded', label: 'حواف مستديرة', type: 'toggle' },
    ],
    defaults: { src: '', alt: '', link: '', ratio: 'auto', rounded: true },
  },
  icon: {
    label: 'أيقونة', icon: 'Star', group: 'basic',
    fields: [
      { key: 'name', label: 'الأيقونة', type: 'select', options: ICONS.map((v) => ({ value: v, label: v })) },
      SIZE(), ALIGN,
    ],
    defaults: { name: 'Truck', size: 'md', align: 'center' },
  },
  spacer: {
    label: 'مسافة', icon: 'MoveVertical', group: 'basic',
    fields: [{ key: 'height', label: 'الارتفاع', type: 'number', unit: 'px', min: 0, max: 400, step: 4 }],
    defaults: { height: 24 },
  },
  divider: {
    label: 'فاصل', icon: 'Minus', group: 'basic',
    fields: [],
    defaults: {},
  },

  // ── عناصر تجارية: منطق البيع داخلها، والتاجر يضعها حيث يشاء ──
  products: {
    label: 'منتجات', icon: 'ShoppingBag', group: 'shop',
    fields: [
      { key: 'showTitle', label: 'إظهار العنوان', type: 'toggle' },
      { key: 'title', label: 'العنوان', type: 'text', when: (st) => st.showTitle !== false, max: 60, placeholder: 'حسب المصدر: المنتجات / الأكثر طلباً' },
      { key: 'subtitle', label: 'وصف تحت العنوان', type: 'text', when: (st) => st.showTitle !== false, max: 140 },
      { key: 'titleStyle', label: 'شكل العنوان', type: 'select', when: (st) => st.showTitle !== false, options: [{ value: '', label: 'في الوسط مع خط' }, { value: 'center', label: 'في الوسط بلا خط' }, { value: 'start', label: 'في البداية' }, { value: 'link', label: 'في البداية + رابط «عرض الكل»' }] },
      {
        key: 'source', label: 'المنتجات المعروضة', type: 'select',
        options: [{ value: 'latest', label: 'أحدث المنتجات' }, { value: 'bestsellers', label: 'الأكثر طلباً' }, { value: 'selected', label: 'منتجات أختارها' }],
      },
      { key: 'productIds', label: 'اختر المنتجات', type: 'products', max: 24, when: (st) => st.source === 'selected' },
      { key: 'layout', label: 'العرض', type: 'select', options: [{ value: 'grid', label: 'شبكة' }, { value: 'slider', label: 'سلايدر' }] },
      {
        key: 'card', label: 'شكل بطاقة المنتج', type: 'select',
        options: [{ value: 'classic', label: 'كلاسيكي' }, { value: 'full-image', label: 'صورة كاملة' }, { value: 'compact', label: 'مضغوط' }, { value: 'luxury', label: 'فاخر' }, { value: 'outline', label: 'بإطار (حاد)' }, { value: 'minimal', label: 'بسيط (الاسم والسعر في سطر)' }, { value: 'sale', label: 'تخفيض (السعر القديم بجانب الجديد)' }, { value: 'price-top', label: 'السعر فوق الصورة + زر' }, { value: 'tall', label: 'صورة طويلة' }, { value: 'side', label: 'أفقي (صورة صغيرة بجانب النص)' }],
      },
      { key: 'columns', label: 'عدد الأعمدة (كمبيوتر)', type: 'number', min: 2, max: 5, step: 1 },
      {
        key: 'limit', label: 'عدد المنتجات', type: 'select', when: (st) => st.source !== 'selected',
        options: [{ value: '0', label: 'كل المنتجات (مع الصفحات)' }, { value: '4', label: '4' }, { value: '8', label: '8' }, { value: '12', label: '12' }, { value: '16', label: '16' }],
      },
    ],
    defaults: { showTitle: true, title: '', source: 'latest', productIds: [], layout: 'grid', card: 'classic', columns: 4, limit: '0' },
  },
  categories: {
    label: 'تصنيفات', icon: 'LayoutGrid', group: 'shop',
    fields: [
      { key: 'showTitle', label: 'إظهار العنوان', type: 'toggle' },
      { key: 'title', label: 'العنوان', type: 'text', when: (st) => st.showTitle !== false, max: 60, placeholder: 'التصنيفات' },
      { key: 'subtitle', label: 'وصف تحت العنوان', type: 'text', when: (st) => st.showTitle !== false, max: 140 },
      { key: 'titleStyle', label: 'شكل العنوان', type: 'select', when: (st) => st.showTitle !== false, options: [{ value: '', label: 'في الوسط مع خط' }, { value: 'center', label: 'في الوسط بلا خط' }, { value: 'start', label: 'في البداية' }] },
      { key: 'layout', label: 'الشكل', type: 'select', options: [{ value: 'circles', label: 'دوائر' }, { value: 'cards', label: 'بطاقات' }, { value: 'chips', label: 'شرائح' }, { value: 'tiles', label: 'صور طويلة + «تسوق الآن»' }, { value: 'bento', label: 'شبكة غير متساوية (الأول كبير)' }, { value: 'staggered', label: 'متدرجة' }] },
    ],
    defaults: { showTitle: true, title: '', layout: 'circles' },
  },
  bundles: {
    label: 'أطقم', icon: 'Boxes', group: 'shop',
    fields: [
      { key: 'showTitle', label: 'إظهار العنوان', type: 'toggle' },
      { key: 'title', label: 'العنوان', type: 'text', when: (st) => st.showTitle !== false, max: 60, placeholder: 'عروض الأطقم' },
      { key: 'subtitle', label: 'وصف تحت العنوان', type: 'text', when: (st) => st.showTitle !== false, max: 140 },
      { key: 'titleStyle', label: 'شكل العنوان', type: 'select', when: (st) => st.showTitle !== false, options: [{ value: '', label: 'في الوسط مع خط' }, { value: 'center', label: 'في الوسط بلا خط' }, { value: 'start', label: 'في البداية' }] },
      { key: 'layout', label: 'الشكل', type: 'select', options: [{ value: 'cards', label: 'بطاقات' }, { value: 'banner', label: 'بطاقة كبيرة' }] },
    ],
    defaults: { showTitle: true, title: '', layout: 'cards' },
  },

  // ── الجزء الثابت في باقي صفحات المتجر: منطقها كما هو، والتاجر يضيف أقساماً فوقه وتحته ──
  ...Object.fromEntries([
    ['cartMain', 'السلة واستمارة الطلب', 'cart', 'ShoppingCart', 'محتويات السلة والاستمارة — تبقى كما هي'],
    ['successMain', 'تأكيد الطلب', 'success', 'BadgeCheck', 'رسالة نجاح الطلب وملخصه'],
    ['bundleMain', 'الطقم واستمارة الطلب', 'bundle', 'Boxes', 'منتجات الطقم والاستمارة'],
    ['contactMain', 'معلومات واستمارة التواصل', 'contact', 'Mail', 'معلومات المتجر واستمارة الرسائل'],
    ['legalMain', 'نص الصفحة', 'legal', 'FileText', 'نص الصفحة القانونية (من إعدادات المتجر أو النص الافتراضي)'],
    ['confirmMain', 'تأكيد الطلب برسالة', 'confirm', 'MessageSquare', 'زرّا تأكيد أو إلغاء الطلب من رابط الرسالة'],
  ].map(([type, label, page, icon, hint]) => {
    // القالب يضع عنوانه الخاص (حاوية + عنوان) ويُخفي عنوان الصفحة الأصلي
    const titled = ['cartMain', 'contactMain', 'legalMain'].includes(type)
    return [type, {
      label, icon, group: 'page', page, locked: true, core: true, hint,
      fields: titled ? [{ key: 'showTitle', label: 'إظهار عنوان الصفحة الأصلي', type: 'toggle' }] : [],
      defaults: titled ? { showTitle: true } : {},
    }]
  })),

  // أجزاء ثابتة أصغر: المنطق فقط، والباقي (عناوين، نصوص، معلومات) عناصر عادية حوله
  orderSummary: {
    label: 'ملخص الطلب', icon: 'Receipt', group: 'page', page: 'success', locked: true, core: true,
    hint: 'المنتج والمجموع، ومراحل الطلب',
    fields: [{ key: 'showSteps', label: 'إظهار مراحل الطلب', type: 'toggle' }],
    defaults: { showSteps: true },
  },
  contactForm: {
    label: 'استمارة التواصل', icon: 'Mail', group: 'page', page: 'contact', locked: true, core: true,
    hint: 'استمارة إرسال رسالة للمتجر', fields: [], defaults: {},
  },

  // ── جزء ثابت في صفحة المنتج: عرض المنتج واستمارة الطلب (لا يُحذف حتى لا يتعطل البيع) ──
  productMain: {
    label: 'تفاصيل المنتج والطلب', icon: 'ShoppingBag', group: 'page', page: 'product', locked: true, core: true,
    fields: [
      {
        key: 'gallery', label: 'مكان الصور', type: 'select',
        options: [{ value: 'start', label: 'الصور في البداية' }, { value: 'end', label: 'الصور في النهاية' }, { value: 'top', label: 'الصور فوق' }],
      },
      {
        key: 'galleryStyle', label: 'شكل معرض الصور', type: 'select',
        options: [{ value: '', label: 'صورة كبيرة + مصغرات تحتها' }, { value: 'side', label: 'مصغرات جانبية' }, { value: 'grid', label: 'كل الصور في شبكة' }, { value: 'stack', label: 'الصور فوق بعض (تمرير)' }],
      },
      { key: 'stickyGallery', label: 'معرض الصور ثابت عند التمرير', type: 'toggle', when: (st) => st.gallery !== 'top' },
      { key: 'showTrust', label: 'إظهار مزايا الثقة تحت السعر', type: 'toggle' },
      { key: 'infoStyle', label: 'الوصف ومعلومات المنتج', type: 'select', options: [{ value: '', label: 'ظاهرة كلها' }, { value: 'accordion', label: 'أقسام قابلة للطيّ' }] },
      { key: 'shipText', label: 'قسم «التوصيل» (فارغ = لا يظهر)', type: 'textarea', max: 600, placeholder: 'مثال: التوصيل لكل الولايات خلال 2 إلى 5 أيام، والدفع عند الاستلام.' },
      { key: 'returnText', label: 'قسم «الإرجاع والاستبدال» (فارغ = لا يظهر)', type: 'textarea', max: 600, placeholder: 'مثال: يمكنك استبدال المنتج خلال 7 أيام إن لم يُستعمل.' },
    ],
    defaults: { gallery: 'start', galleryStyle: '', stickyGallery: true, showTrust: true, infoStyle: '', shipText: '', returnText: '' },
  },

  // ── عناصر الشريط العلوي: تُستعمل داخل شجرة الشريط (وتعمل في أي مكان) ──
  logo: {
    label: 'الشعار', icon: 'Store', group: 'header',
    fields: [
      { key: 'showLogo', label: 'إظهار صورة الشعار', type: 'toggle' },
      { key: 'showName', label: 'إظهار اسم المتجر', type: 'toggle' },
      { key: 'height', label: 'ارتفاع الشعار', type: 'number', unit: 'px', min: 20, max: 120, step: 2 },
      { key: 'nameSize', label: 'حجم اسم المتجر', type: 'number', unit: 'px', min: 12, max: 40, step: 1 },
    ],
    defaults: { showLogo: true, showName: true, height: 40, nameSize: 20 },
  },
  menu: {
    label: 'القائمة', icon: 'Menu', group: 'header',
    fields: [
      { key: 'links', label: 'روابط القائمة', type: 'links', max: 8 },
      { key: 'gap', label: 'المسافة بين الروابط', type: 'number', unit: 'px', min: 4, max: 64, step: 2 },
      { key: 'size', label: 'حجم الخط', type: 'number', unit: 'px', min: 11, max: 22, step: 1 },
      { key: 'bold', label: 'خط عريض', type: 'toggle' },
    ],
    defaults: {
      links: [{ label: 'الرئيسية', href: '/' }, { label: 'التصنيفات', href: '/#categories' }, { label: 'المنتجات', href: '/#products' }, { label: 'اتصل بنا', href: '/contact' }],
      gap: 32, size: 15, bold: false,
    },
  },
  cart: {
    label: 'السلة', icon: 'ShoppingCart', group: 'header',
    fields: [{ key: 'showCount', label: 'إظهار عدد المنتجات', type: 'toggle' }],
    defaults: { showCount: true },
  },
  search: {
    label: 'البحث', icon: 'Search', group: 'header',
    hint: 'كمبيوتر: حقل يتّسع عند الضغط والنتائج تحته · هاتف: يفتح شاشة بحث كاملة',
    fields: [
      { key: 'placeholder', label: 'النص داخل الحقل', type: 'text', max: 40, placeholder: 'ابحث عن منتج...' },
      { key: 'resultStyle', label: 'شكل النتائج', type: 'select', options: [{ value: 'list', label: 'قائمة (صورة صغيرة + اسم + سعر)' }, { value: 'cards', label: 'بطاقات (صورة كبيرة)' }, { value: 'text', label: 'نص فقط (اسم + سعر)' }] },
      { key: 'w', label: 'عرض الحقل', type: 'number', min: 120, max: 400, step: 10, unit: 'px' },
      { key: 'wOpen', label: 'عرضه عند الضغط', type: 'number', min: 200, max: 720, step: 10, unit: 'px' },
    ],
    defaults: { placeholder: '', resultStyle: 'list', w: 200, wOpen: 400 },
  },
  burger: {
    label: 'زر القائمة', icon: 'PanelRightOpen', group: 'header',
    hint: 'يفتح لوحة جانبية بروابطه، أو بروابط «القائمة» إن تُركت فارغة',
    fields: [{ key: 'links', label: 'روابط اللوحة الجانبية (فارغ = روابط القائمة)', type: 'links', max: 10 }],
    defaults: { links: [] },
  },

  // ── عناصر الفوتر (تعمل في أي مكان) ──
  linkList: {
    label: 'قائمة روابط', icon: 'List', group: 'footer',
    fields: [
      { key: 'layout', label: 'الشكل', type: 'select', options: [{ value: 'list', label: 'عمود' }, { value: 'inline', label: 'سطر واحد' }] },
      { key: 'title', label: 'العنوان', type: 'text', max: 40, when: (st) => st.layout !== 'inline' },
      { key: 'links', label: 'الروابط', type: 'links', max: 10 },
    ],
    defaults: { layout: 'list', title: 'روابط سريعة', links: [{ label: 'الرئيسية', href: '/' }, { label: 'السلة', href: '/cart' }, { label: 'اتصل بنا', href: '/contact' }] },
  },
  contact: {
    label: 'معلومات التواصل', icon: 'Phone', group: 'footer',
    hint: 'الأرقام والبريد والعنوان من بيانات المتجر',
    fields: [
      { key: 'layout', label: 'الشكل', type: 'select', options: [{ value: 'list', label: 'عمود (للفوتر)' }, { value: 'inline', label: 'سطر واحد (للشريط العلوي)' }] },
      { key: 'title', label: 'العنوان', type: 'text', max: 40, when: (st) => st.layout !== 'inline' },
      { key: 'showPhone', label: 'الهاتف', type: 'toggle' },
      { key: 'showWhatsapp', label: 'واتساب', type: 'toggle' },
      { key: 'showEmail', label: 'البريد', type: 'toggle' },
      { key: 'showAddress', label: 'العنوان (إن وُجد)', type: 'toggle' },
    ],
    defaults: { layout: 'list', title: 'تواصل معنا', showPhone: true, showWhatsapp: true, showEmail: true, showAddress: true },
  },
  // روابط حسابات المتجر (بيانات المتجر لا تحويها) — الفارغ لا يظهر
  social: {
    label: 'التواصل الاجتماعي', icon: 'Share2', group: 'footer',
    hint: 'روابط حسابات متجرك — اترك الحقل فارغاً لإخفاء أيقونته',
    fields: [
      { key: 'facebook', label: 'فيسبوك', type: 'text', max: 200, placeholder: 'https://facebook.com/…' },
      { key: 'instagram', label: 'إنستغرام', type: 'text', max: 200, placeholder: 'https://instagram.com/…' },
      { key: 'tiktok', label: 'تيك توك', type: 'text', max: 200, placeholder: 'https://tiktok.com/@…' },
      { key: 'youtube', label: 'يوتيوب', type: 'text', max: 200, placeholder: 'https://youtube.com/@…' },
      { key: 'style', label: 'الشكل', type: 'select', options: [{ value: 'plain', label: 'أيقونات فقط' }, { value: 'circle', label: 'دوائر' }] },
      ALIGN,
    ],
    defaults: { facebook: '', instagram: '', tiktok: '', youtube: '', style: 'circle', align: 'start' },
  },
  // نص متحرك (نفس حركة شريط الإعلان وصفحة الهبوط)
  marquee: {
    label: 'نص متحرك', icon: 'MoveHorizontal', group: 'basic',
    fields: [
      { key: 'text', label: 'النص', type: 'text', max: 160 },
      { key: 'marquee', label: 'الاتجاه', type: 'select', options: [{ value: 'rtl', label: 'من اليمين لليسار' }, { value: 'ltr', label: 'من اليسار لليمين' }] },
      { key: 'marqueeSpeed', label: 'سرعة الحركة (ثوانٍ لعبور الشريط)', type: 'number', min: 3, max: 60, step: 1, unit: 'ث' },
      { key: 'marqueeRepeat', label: 'عدد النسخ على عرض الشريط', type: 'number', min: 1, max: 10, step: 1 },
      { key: 'size', label: 'حجم النص', type: 'select', options: [{ value: 'sm', label: 'صغير' }, { value: 'md', label: 'متوسط' }, { value: 'lg', label: 'كبير' }] },
    ],
    defaults: { text: 'توصيل لكل الولايات — الدفع عند الاستلام', marquee: 'rtl', marqueeSpeed: 14, marqueeRepeat: 2, size: 'md' },
  },
  copyright: {
    label: 'حقوق النشر', icon: 'Copyright', group: 'footer',
    fields: [{ key: 'text', label: 'النص', type: 'text', max: 120, placeholder: '© السنة اسم المتجر. جميع الحقوق محفوظة' }, ALIGN],
    defaults: { text: '', align: 'center' },
  },

  // ── ثابتان في كل الصفحات (لا يُضافان ولا يُحذفان) ──
  // الشريط العلوي = شجرة (children) من الحاويات وعناصر الشريط، + إعدادات الشريط نفسه (الإعلان، التثبيت، الألوان)
  header: {
    label: 'الشريط العلوي', icon: 'PanelTop', fixed: true, container: true,
    // تخطيط الشريط (هو حاوية): نفس حقول الحاوية — تُضاف في lib (headerFields)
    fields: [
      { key: 'sticky', label: 'ثابت عند التمرير', type: 'toggle' },
      // ألوان الشريط العلوي (فارغ = ألوان الثيم)
      { key: 'bg', label: 'خلفية الشريط', type: 'role', section: 'الألوان' },
      { key: 'fg', label: 'لون النص والروابط', type: 'role' },
      { key: 'accent', label: 'لون السلة والشارات', type: 'role' },
    ],
    defaults: {
      sticky: true, bg: '', fg: '', accent: '',
      direction: 'row', stackMobile: false, alignX: 'between', alignY: 'center', gap: 16, padX: 20, padY: 14, width: 'boxed',
    },
  },
  // شريط الإعلان: عنصر مشترك مستقل فوق الشريط العلوي (يمرّ مع التمرير، والشريط وحده يثبت)
  topbar: {
    label: 'شريط الإعلان', icon: 'Megaphone', fixed: true,
    fields: [
      { key: 'show', label: 'إظهار شريط الإعلان', type: 'toggle' },
      { key: 'text', label: 'النص', type: 'text', max: 120, placeholder: FROM_STORE, when: (st) => st.show !== false },
      // نفس حركة النص في محرر صفحة الهبوط (MarqueeTrack): الاتجاه · الثواني لعبور الشريط · عدد النسخ
      { key: 'marquee', label: 'نص متحرك', type: 'select', when: (st) => st.show !== false, options: [{ value: 'none', label: 'ثابت' }, { value: 'rtl', label: 'من اليمين لليسار' }, { value: 'ltr', label: 'من اليسار لليمين' }] },
      { key: 'marqueeSpeed', label: 'سرعة الحركة (ثوانٍ لعبور الشريط)', type: 'number', min: 3, max: 60, step: 1, unit: 'ث', when: (st) => st.show !== false && (st.marquee === 'rtl' || st.marquee === 'ltr') },
      { key: 'marqueeRepeat', label: 'عدد النسخ على عرض الشريط', type: 'number', min: 1, max: 10, step: 1, when: (st) => st.show !== false && (st.marquee === 'rtl' || st.marquee === 'ltr') },
      { key: 'bg', label: 'الخلفية', type: 'role', section: 'الألوان', when: (st) => st.show !== false },
      { key: 'fg', label: 'لون النص', type: 'role', when: (st) => st.show !== false },
    ],
    defaults: { show: true, text: '', marquee: 'none', marqueeSpeed: 12, marqueeRepeat: 1, bg: '', fg: '' },
  },
  // الفوتر = حاوية (مثل الشريط العلوي): تخطيطه في إعداداته، وأجزاؤه وعناصره أبناؤه
  footer: {
    label: 'الفوتر', icon: 'PanelBottom', fixed: true, container: true,
    fields: [
      // ألوان الفوتر (فارغ = ألوان الثيم)
      { key: 'bg', label: 'خلفية الفوتر', type: 'role', section: 'الألوان' },
      { key: 'fg', label: 'لون النص والروابط', type: 'role' },
      { key: 'accent', label: 'لون علامة العناوين', type: 'role' },
    ],
    defaults: {
      bg: '', fg: '', accent: '',
      direction: 'column', alignX: 'stretch', alignY: 'start', gap: 20, padX: 20, padY: 48, width: 'boxed',
    },
  },
}

export const GROUPS = [
  { id: 'layout', label: 'تخطيط' },
  { id: 'basic', label: 'عناصر' },
  { id: 'shop', label: 'المتجر' },
  { id: 'header', label: 'الشريط العلوي' },
  { id: 'footer', label: 'الفوتر' },
]
export const HEADER_ELEMENTS = ['logo', 'menu', 'cart', 'search', 'burger']
// حقول تخطيط الحاوية التي يأخذها الشريط العلوي (هو حاوية)
export const HEADER_LAYOUT_KEYS = ['alignX', 'alignY', 'gap', 'padY', 'padX', 'minH', 'width']
export const headerLayoutFields = () => NODE_TYPES.container.fields.filter((f) => HEADER_LAYOUT_KEYS.includes(f.key))

export const isContainer = (type) => !!NODE_TYPES[type]?.container


// قيم قديمة (صغير/متوسط/كبير) ← أرقام. تُطبق عند الإنشاء (التصاميم الجاهزة تكتب بالأسماء) وعند قراءة ملف قديم
const GAP_PX = { none: 0, sm: 8, md: 16, lg: 32, xl: 56 }
const PAD_PX = { none: 0, sm: 12, md: 24, lg: 48, xl: 80 }
const MINH_PX = { none: 0, sm: 220, md: 360, lg: 520, screen: 680 }
const RADIUS_PX = { none: 0, md: 12, lg: 24 }
export function migrateSettings(type, st) {
  const out = { ...st }
  if (type === 'container') {
    // الشبكة أُزيلت: الحاوية إما أعمدة (أفقي) أو فوق بعض (عمودي)
    if (out.direction === 'grid') out.direction = 'row'
    delete out.columns; delete out.columnsMobile; delete out.span; delete out.rowSpan
    if (typeof out.gap === 'string' && out.gap in GAP_PX) out.gap = GAP_PX[out.gap]
    if (typeof out.padding === 'string' && out.padding in PAD_PX) { out.padX = out.padY = PAD_PX[out.padding] }
    delete out.padding
    if (typeof out.minHeight === 'string' && out.minHeight in MINH_PX) out.minH = MINH_PX[out.minHeight]
    delete out.minHeight
    if (typeof out.radius === 'string' && out.radius in RADIUS_PX) out.radius = RADIUS_PX[out.radius]
    if (out.basis !== undefined) { if (!out.w && out.basis !== 'auto') out.w = `${out.basis}%`; delete out.basis }
  }
  if (type === 'spacer' && typeof out.height === 'string') out.height = PAD_PX[out.height] ?? 24
  if (type === 'productMain' && 'stickyForm' in out) { if (out.stickyGallery === undefined) out.stickyGallery = !!out.stickyForm; delete out.stickyForm }
  return out
}

let seq = 0
export const newId = () => `n${Date.now().toString(36)}${(seq++).toString(36)}`

// عقدة جديدة بإعداداتها الافتراضية، مع تجاوز اختياري
export function createNode(type, settings = {}, children) {
  const def = NODE_TYPES[type]
  if (!def) throw new Error(`unknown node type: ${type}`)
  const node = {
    id: newId(),
    type,
    settings: migrateSettings(type, { ...STYLE_DEFAULTS, ...def.defaults, ...settings }),
    visibility: { mobile: true, desktop: true },
  }
  if (def.container) node.children = children ?? []
  return node
}

// تعبئة إعدادات ناقصة (ملف أقدم من المخطط) وإسقاط الأنواع المجهولة
export function normalizeNode(node, depth = 1) {
  const def = node && NODE_TYPES[node.type]
  if (!def || def.fixed) return null
  const out = {
    id: typeof node.id === 'string' ? node.id : newId(),
    type: node.type,
    settings: { ...STYLE_DEFAULTS, ...def.defaults, ...migrateSettings(node.type, node.settings || {}) },
    visibility: { mobile: node.visibility?.mobile !== false, desktop: node.visibility?.desktop !== false },
  }
  if (typeof node.name === 'string' && node.name.trim()) out.name = node.name.trim().slice(0, 40)
  // ملف أقدم: align/justify (حسب الاتجاه) ← alignX/alignY
  if (node.type === 'container' && !node.settings?.alignX && (node.settings?.align || node.settings?.justify)) {
    const { align, justify, ...rest } = out.settings
    const row = rest.direction === 'row'
    out.settings = { ...rest, alignX: (row ? justify : align) || 'stretch', alignY: (row ? align : justify) || 'start' }
  }
  if (def.container) {
    out.children = depth >= MAX_DEPTH
      ? (node.children || []).filter((c) => !isContainer(c?.type)).map((c) => normalizeNode(c, depth + 1)).filter(Boolean)
      : (node.children || []).map((c) => normalizeNode(c, depth + 1)).filter(Boolean)
  }
  return out
}

// حقول استمارة الطلب (المنتج والسلة): الترتيب والتسمية والعرض قابلة للتعديل،
// والحقول الإلزامية لا تُخفى. المنطق (التحقق والإرسال) لا يتغير.
export const FORM_FIELDS = [
  { key: 'name', label: 'الاسم الكامل', required: true, half: true, ph: true },
  { key: 'phone', label: 'رقم الهاتف', required: true, half: true, ph: true },
  { key: 'wilaya', label: 'الولاية', required: true, half: true },
  { key: 'commune', label: 'البلدية', required: true, half: true },
  { key: 'delivery', label: 'نوع التوصيل', required: true },
  { key: 'quantity', label: 'الكمية' },
  { key: 'summary', label: 'ملخص الطلب' },
]
// [{ key, label, ph, show, half }] بالترتيب — يملأ الناقص ويحذف المجهول
export function formList(value) {
  const list = Array.isArray(value) ? value : []
  const known = new Map(FORM_FIELDS.map((f) => [f.key, f]))
  const out = []
  for (const it of list) {
    const d = known.get(it?.key)
    if (!d || out.some((o) => o.key === it.key)) continue
    out.push({ key: d.key, label: String(it.label ?? '').slice(0, 40), ph: String(it.ph ?? '').slice(0, 60), show: d.required ? true : it.show !== false, half: !!it.half })
  }
  for (const d of FORM_FIELDS) if (!out.some((o) => o.key === d.key)) out.push({ key: d.key, label: '', ph: '', show: true, half: !!d.half })
  return out
}

// شريط الإعلان: site.topbar، أو (ملفات قديمة) من إعدادات الشريط العلوي
export function topbarOf(site) {
  // «متحرك» القديم (style: marquee) = من اليمين لليسار
  const moving = (st) => (st.marquee ? {} : { marquee: st.style === 'marquee' || st.announcementStyle === 'marquee' ? 'rtl' : 'none' })
  if (site?.topbar?.settings) {
    const { style: _s, ...st } = site.topbar.settings
    return { id: 'topbar', type: 'topbar', visibility: { mobile: true, desktop: true }, ...site.topbar, settings: { ...st, ...moving(site.topbar.settings) } }
  }
  const h = site?.header?.settings || {}
  return {
    id: 'topbar', type: 'topbar', visibility: { mobile: true, desktop: true },
    settings: { show: h.showAnnouncement !== false, text: h.announcement || '', ...moving(h), marqueeSpeed: 12, marqueeRepeat: 1, bg: h.annBg || '', fg: h.annFg || '' },
  }
}
