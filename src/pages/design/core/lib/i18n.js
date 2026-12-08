// نصوص القوالب والعناصر الجاهزة بلغة المتجر.
// القوالب مكتوبة بالعربية؛ عند تطبيق قالب أو إضافة عنصر في متجر فرنسي/إنجليزي تُترجم النصوص المعروفة
// (مطابقة كاملة فقط) قبل كتابتها في ملف المتجر — وبعدها هي نص التاجر يعدّله كما يشاء.

export const LANGS = ['ar', 'fr', 'en']

// لغة المتجر في المحرر: ?lang=fr في الرابط (تُحفظ) — لاحقاً من بيانات المتجر عبر الـ API
export const STORE_LANG = (() => {
  try {
    const q = new URLSearchParams(window.location.search).get('lang')
    if (LANGS.includes(q)) { localStorage.setItem('mds-store-lang', q); return q }
    const s = localStorage.getItem('mds-store-lang')
    if (LANGS.includes(s)) return s
  } catch { /* بيئة بلا نافذة/تخزين */ }
  const env = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_STORE_LANG : ''
  return LANGS.includes(env) ? env : 'ar'
})()

// عربي → [فرنسي، إنجليزي]
export const TEMPLATE_DICT = {
  // أزرار وروابط
  'تسوق الآن': ['Acheter maintenant', 'Shop now'],
  'تسوّق الآن': ['Acheter maintenant', 'Shop now'],
  '↗ تسوق الآن': ['↗ Acheter maintenant', '↗ Shop now'],
  '↓ شوف الكولكشن': ['↓ Voir la collection', '↓ See the collection'],
  'اكتشف المزيد': ['En savoir plus', 'Learn more'],
  'اطلب الآن': ['Commander', 'Order now'],
  'السلة.': ['Panier.', 'Cart.'],
  'اتصل بنا.': ['Contactez-nous.', 'Contact us.'],
  'نرد عليك خلال 24 ساعة': ['Réponse sous 24 h', 'We reply within 24 hours'],
  'السلة': ['Panier', 'Cart'],
  'الرئيسية': ['Accueil', 'Home'],
  'التصنيفات': ['Catégories', 'Categories'],
  'المنتجات': ['Produits', 'Products'],
  'اتصل بنا': ['Contact', 'Contact us'],
  'سياسة الخصوصية': ['Politique de confidentialité', 'Privacy policy'],
  'الشروط': ['Conditions', 'Terms'],
  'ملفات الارتباط': ['Cookies', 'Cookies'],
  'روابط سريعة': ['Liens rapides', 'Quick links'],
  'قوانين': ['Mentions légales', 'Legal'],
  'تواصل معنا': ['Nous contacter', 'Contact us'],
  // عناوين ونصوص
  'متجري': ['Ma boutique', 'My store'],
  'جميع الحقوق محفوظة': ['Tous droits réservés', 'All rights reserved'],
  'ابحث عن منتج...': ['Rechercher un produit...', 'Search for a product...'],
  '// الفئات': ['// Catégories', '// Categories'],
  'الأكثر طلباً': ['Les plus demandés', 'Best sellers'],
  'قد يعجبك أيضاً': ['Vous aimerez aussi', 'You may also like'],
  'قصتنا': ['Notre histoire', 'Our story'],
  'عنوان جديد': ['Nouveau titre', 'New heading'],
  'مجموعة جديدة وصلت': ['Nouvelle collection arrivée', 'New collection just landed'],
  'ما تلبسه يقول من أنت.': ['Ce que tu portes dit qui tu es.', 'What you wear says who you are.'],
  'أفضل المنتجات بأفضل الأسعار': ['Les meilleurs produits aux meilleurs prix', 'The best products at the best prices'],
  'أفضل المنتجات بأسعار مميزة': ['Les meilleurs produits à prix avantageux', 'The best products at great prices'],
  'اكتشف أحدث المنتجات بجودة عالية وأسعار مناسبة.': ['Découvrez nos dernières nouveautés, de qualité et à prix juste.', 'Discover our latest products: high quality, fair prices.'],
  'اكتشف تشكيلتنا الجديدة من المنتجات المتميزة': ['Découvrez notre nouvelle sélection de produits', 'Discover our new selection of products'],
  'تقنية · ابتكار · جودة': ['Technologie · Innovation · Qualité', 'Technology · Innovation · Quality'],
  'توصيل لكل الولايات — الدفع عند الاستلام': ['Livraison dans toutes les wilayas — paiement à la livraison', 'Delivery to all wilayas — cash on delivery'],
  '— الإصدار الأول · ملابس الشارع · {{year}}': ['— Première édition · Streetwear · {{year}}', '— First drop · Streetwear · {{year}}'],
  'اكتب هنا رسالتك لزبائنك.': ['Écrivez ici votre message à vos clients.', 'Write your message to your customers here.'],
  'اكتب محتوى الصفحة هنا.': ['Écrivez le contenu de la page ici.', 'Write the page content here.'],
  'اكتب هنا نصاً عن متجرك أو منتجك: ما الذي يميزه ولماذا يختاره زبائنك.': ['Présentez ici votre boutique ou votre produit : ce qui le distingue et pourquoi vos clients le choisissent.', 'Tell customers about your store or product: what makes it special and why they choose it.'],
  'وصف قصير لهذه الميزة.': ['Courte description de cet avantage.', 'A short description of this feature.'],
  'نبذة قصيرة عن المتجر': ['Une courte présentation de la boutique', 'A short note about the store'],
  // نصوص المثال في معاينة صفحات المتجر (المحرر)
  'سلة المشتريات': ['Mon panier', 'My cart'],
  'منتج': ['Produit', 'Product'],
  'المجموع الفرعي': ['Sous-total', 'Subtotal'],
  'الاسم الكامل': ['Nom complet', 'Full name'],
  'رقم الهاتف': ['Téléphone', 'Phone'],
  'الولاية': ['Wilaya', 'Wilaya'],
  'البلدية': ['Commune', 'Commune'],
  'تأكيد الطلب': ['Confirmer la commande', 'Confirm order'],
  'تم تأكيد طلبك!': ['Commande confirmée !', 'Order confirmed!'],
  'شكراً لثقتك، سنتصل بك قريباً لتأكيد التوصيل.': ['Merci pour votre confiance, nous vous appellerons bientôt pour confirmer la livraison.', 'Thank you! We will call you soon to confirm delivery.'],
  'المجموع': ['Total', 'Total'],
  'العودة إلى المتجر': ['Retour à la boutique', 'Back to the store'],
  'الطقم': ['Le pack', 'The bundle'],
  'الهاتف': ['Téléphone', 'Phone'],
  'البريد': ['E-mail', 'Email'],
  'العنوان': ['Adresse', 'Address'],
  'رسالتك': ['Votre message', 'Your message'],
  'إرسال': ['Envoyer', 'Send'],
  'البيانات التي نجمعها': ['Données collectées', 'Data we collect'],
  'نجمع فقط المعلومات الضرورية لمعالجة طلبك: الاسم والهاتف والعنوان.': ['Uniquement le nécessaire pour traiter votre commande : nom, téléphone et adresse.', 'Only what is needed to process your order: name, phone and address.'],
  'حماية البيانات': ['Protection', 'Protection'],
  'بياناتك تُستعمل فقط لمعالجة طلباتك والتواصل معك.': ['Vos données servent uniquement à traiter vos commandes et à vous contacter.', 'Your data is only used to process your orders and contact you.'],
  'مشاركة البيانات': ['Partage', 'Sharing'],
  'لا نبيع بياناتك، ونشاركها فقط مع شركة التوصيل.': ['Nous ne vendons pas vos données ; seul le transporteur les reçoit.', 'We never sell your data; only the delivery company receives it.'],
  'هل تؤكد طلبك؟': ['Confirmez-vous votre commande ?', 'Do you confirm your order?'],
  'إلغاء الطلب': ['Annuler la commande', 'Cancel order'],
  // نصوص الصفحات الافتراضية (من ثيم mds-editable)
  'نجمع فقط المعلومات الضرورية لمعالجة طلباتكم، مثل الاسم ورقم الهاتف وعنوان التوصيل.': ['Uniquement le nécessaire au traitement de vos commandes : nom, téléphone et adresse de livraison.', 'Only what is needed to process your orders: name, phone number and delivery address.'],
  'نحافظ على بياناتكم ولا نستعملها إلا لمعالجة طلباتكم والتواصل معكم بشأنها.': ['Vos données servent uniquement à traiter vos commandes et à vous contacter à leur sujet.', 'Your data is used only to process your orders and contact you about them.'],
  'مشاركة المعلومات': ['Partage', 'Sharing'],
  'لا نبيع بياناتكم ولا نشاركها مع أي جهة، باستثناء شركات التوصيل لإيصال طلبكم.': ['Nous ne vendons pas vos données et ne les partageons qu’avec le transporteur pour la livraison.', 'We do not sell your data and only share it with the delivery company to deliver your order.'],
  'شروط الاستخدام': ['Conditions d\'utilisation', 'Terms of use'],
  'الطلبات': ['Commandes', 'Orders'],
  'يتم تأكيد الطلبات عبر الهاتف قبل الشحن، والأسعار المعروضة هي الأسعار النهائية للمنتجات.': ['Les commandes sont confirmées par téléphone avant expédition. Les prix affichés sont définitifs.', 'Orders are confirmed by phone before shipping. Displayed prices are final.'],
  'التوصيل والدفع': ['Livraison et paiement', 'Delivery & payment'],
  'تكلفة التوصيل حسب الولاية ونوع التوصيل، والدفع عند الاستلام.': ['Le prix de livraison dépend de la wilaya et du mode choisi. Paiement à la réception.', 'Delivery price depends on the wilaya and the delivery type. Payment on delivery.'],
  'القانون الحاكم': ['Loi applicable', 'Governing law'],
  'تخضع كل التعاملات للقوانين المعمول بها في الجمهورية الجزائرية الديمقراطية الشعبية.': ['Toutes les transactions sont soumises aux lois en vigueur en Algérie.', 'All transactions are subject to the laws in force in Algeria.'],
  'ملفات تعريف الارتباط': ['Cookies', 'Cookies'],
  'الملفات الأساسية': ['Cookies essentiels', 'Essential cookies'],
  'نستعمل ملفات ضرورية لعمل سلة المشتريات وحفظ اختياراتكم في المتجر.': ['Nécessaires au panier et à la mémorisation de vos choix.', 'Needed for the cart and to remember your choices.'],
  'تحسين التجربة': ['Amélioration', 'Improvement'],
  'تساعدنا بعض الملفات على فهم استعمال المتجر لتحسين خدماتنا.': ['Certains cookies nous aident à comprendre l’usage de la boutique pour l’améliorer.', 'Some cookies help us understand how the store is used so we can improve it.'],
  'شكراً لثقتك بنا. طلبك في أيدٍ أمينة وسنتواصل معك قريباً لتأكيد التسليم': ['Merci pour votre confiance. Nous vous contacterons très bientôt pour confirmer la livraison.', 'Thank you for your trust. We will contact you shortly to confirm the delivery.'],
  'العودة للتسوق': ['Retour à la boutique', 'Back to shop'],
  'نحن هنا للإجابة على استفساراتكم': ['Nous sommes là pour répondre à vos questions', 'We are here to answer your questions'],
  'معلومات الاتصال': ['Coordonnées', 'Contact information'],
  'تم استلام الطلب': ['Commande reçue', 'Order received'],
  'التأكيد': ['Confirmation', 'Confirmation'],
  'التحضير': ['Préparation', 'Preparation'],
  'اكتشف منتجاتنا الجديدة': ['Découvrez nos nouveautés', 'Discover our new products'],
  'أوقات العمل': ["Horaires d'ouverture", 'Opening hours'],
  'من السبت إلى الخميس، 9:00 — 18:00': ['Du samedi au jeudi, 9h00 — 18h00', 'Saturday to Thursday, 9:00 — 18:00'],
  'متاحون الآن': ['Disponibles maintenant', 'Available now'],
  'العودة للأعلى ↑': ['Haut de page ↑', 'Back to top ↑'],
  // مزايا الثقة والأرقام
  'توصيل سريع': ['Livraison rapide', 'Fast delivery'],
  'توصيل': ['Livraison', 'Delivery'],
  'لكل الولايات': ['Dans toutes les wilayas', 'To all wilayas'],
  'الدفع عند الاستلام': ['Paiement à la livraison', 'Cash on delivery'],
  'دفع آمن': ['Paiement sécurisé', 'Secure payment'],
  'جودة مضمونة': ['Qualité garantie', 'Guaranteed quality'],
  'ضمان الجودة': ['Garantie qualité', 'Quality guarantee'],
  'منتجات أصلية 100%': ['Produits 100 % authentiques', '100% genuine products'],
  'دعم 24/7': ['Support 24/7', '24/7 support'],
  'فريق متخصص للمساعدة': ['Une équipe à votre écoute', 'A dedicated team to help'],
  'أصلي': ['Authentique', 'Genuine'],
  'محلي': ['Local', 'Local'],
  'قطعة': ['Pièces', 'Pieces'],
}

// كل نص معروف بأي لغة ← { ar, fr, en } (للترجمة في كل الاتجاهات: عربي ↔ فرنسي ↔ إنجليزي)
const ANY = new Map()
for (const [ar, [fr, en]] of Object.entries(TEMPLATE_DICT)) {
  const row = { ar, fr, en }
  for (const v of [ar, fr, en]) if (!ANY.has(v)) ANY.set(v, row)
}

export function tr(text, lang = STORE_LANG) {
  if (typeof text !== 'string') return text
  const row = ANY.get(text.trim())
  return row ? row[lang] ?? text : text
}

// يترجم كل النصوص المعروفة داخل قيمة (كائن/مصفوفة/نص) — يتجاهل المفاتيح الداخلية (_name …) والمعرّفات
export function localizeDeep(v, lang = STORE_LANG) {
  if (typeof v === 'string') return tr(v, lang)
  if (Array.isArray(v)) return v.map((x) => localizeDeep(x, lang))
  if (v && typeof v === 'object') {
    const o = {}
    for (const [k, x] of Object.entries(v)) o[k] = k.startsWith('_') || k === 'id' || k === 'type' || k === 'href' || k === 'link' ? x : localizeDeep(x, lang)
    return o
  }
  return v
}

// موقع كامل (الصفحات + الشريط + الفوتر) بلغة المتجر. الترجمة بالمطابقة الكاملة وفي كل الاتجاهات،
// فتطبيقها مرة أخرى لا يغيّر شيئاً — لا نعتمد على علامة lang (قد لا تطابق النصوص الفعلية)
export function localizeSite(site, lang = STORE_LANG) {
  if (!site) return site
  const { tokens, ...rest } = site
  return { ...localizeDeep(rest, lang), tokens, lang }
}
