// الثيمات المحوّلة إلى «حاويات وعناصر»: slug الثيم ← قالبه في المحرر (presets.js TEMPLATES).
// ثيم غير موجود هنا = لا يدعم التعديل بعد (لا يُفتح في المحرر). أضف سطراً عند تحويل كل ثيم.
export const THEME_TEMPLATES = {
  'ecom-color-showcase-theme': 'vitrine',
  'cloth-street-style': 'street',
  'electronics-tech-innovation': 'tech',
}
export const EDITABLE_SLUG = 'mds-editable'

/** هل يُفتح المحرر مع ثيم المتجر الحالي؟ (الافتراضي = بلا ثيم: يبدأ من «واجهة الألوان») */
export const themeEditable = (slug) => !slug || slug === EDITABLE_SLUG || slug in THEME_TEMPLATES
/** القالب الذي يبدأ منه المحرر لثيم المتجر */
export const templateOfTheme = (slug) => THEME_TEMPLATES[slug] || 'vitrine'
