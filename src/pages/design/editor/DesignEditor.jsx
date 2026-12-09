// محرر «صمّم متجرك» (Puck) — نفس تجربة mdstore-editor-puck، داخل لوحة التحكم.
// النشر الآن: تطوير محلي فقط (يكتب الملف الذي يقرؤه المتجر المحلي) — النشر الحقيقي إلى R2 في الخطوة التالية.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Puck, blocksPlugin, outlinePlugin } from '@puckeditor/core'
import { ArrowRight, ArrowLeft, Files, Palette } from 'lucide-react'
import '@puckeditor/core/puck.css'
import './fields.css'
import './brand.css' // ألوان لوحة التحكم — بعد puck.css حتى تغلب متغيراتها
import { ui, UI_DIR, UI_LANG, PUCK_DICTIONARY, TAB_LABELS } from '../core/lib/ui-i18n.js'
import { useEditor } from '../core/store/editorStore.js'
import { config } from './config.jsx'
import { fromPuck, toPuck } from './convert.js'
import { FIXED_PAGES, newCustomPage, withFixedPages, templateSite as rawTemplate } from '../core/schema/presets.js'
import { localizeSite, STORE_LANG, LANGS } from '../core/lib/i18n.js'
import { setPreviewPage } from './CorePreviews.jsx'
import { storeProducts, imageOf, sampleStore } from '../core/lib/sampleStore.js'
import { rolesFromHex, contrastIssues } from '../core/lib/palette.js'
import { themeEditable, templateOfTheme } from '../core/schema/themeTemplates.js'
import PagesPanel from './PagesPanel.jsx'
import DesignPanel from './DesignPanel.jsx'

// ألوان القوالب والملفات القديمة ← أدوار (تتبع ألوان المتجر)
const templateSite = (id) => rolesFromHex(localizeSite(withFixedPages(rawTemplate(id))))
const BETA = { ar: 'تجريبي', fr: 'Bêta', en: 'Beta' }[UI_LANG]
const BACK = { ar: 'لوحة التحكم', fr: 'Tableau de bord', en: 'Dashboard' }[UI_LANG]
const BETA_NOTE = {
  ar: 'نسخة تجريبية — تعمل مع ثيم «صمّم متجرك» فقط، وباقي الثيمات لا تتأثر.',
  fr: 'Version bêta — fonctionne uniquement avec le thème « Créez votre boutique » ; les autres thèmes ne sont pas modifiés.',
  en: 'Beta — works only with the “Design your store” theme; other themes are not affected.',
}[UI_LANG]

// مؤقت: منتجات للاختيار (الخطوة 3: من منتجات المتجر عبر الـ API)
// منتجات المتجر للاختيار في «منتجات أختارها» (بيانات المتجر الحقيقية، وإلا مثال)
const realProducts = storeProducts()
useEditor.getState().setCatalog(realProducts.length
  ? realProducts.map((p) => ({ id: String(p.id), name: p.name, image: imageOf(p), price: Number(p.price) || 0 }))
  : [1, 2, 3, 4, 5, 6].map((i) => ({ id: String(i), name: `${ui('منتج')} ${i}`, image: '', price: 1000 * i })))

// شارة Beta + الرجوع للوحة (بجانب «نشر»)
function HeaderExtras() {
  const Arrow = UI_DIR === 'rtl' ? ArrowRight : ArrowLeft
  return (
    <>
      <span title={BETA_NOTE} className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">{BETA}</span>
      <Link to="/dashboard/theme" className="inline-flex items-center gap-1 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:border-indigo-600 hover:text-indigo-700">
        <Arrow className="h-4 w-4" aria-hidden />{BACK}
      </Link>
    </>
  )
}

const SLUG = 'mds-editable'
const T = {
  lowContrast: { ar: 'لم يُنشر: {n} موضع نصه غير واضح على خلفيته — غيّر لون النص أو الخلفية', fr: 'Non publié : {n} texte(s) peu lisible(s) sur leur fond — changez la couleur du texte ou du fond', en: 'Not published: {n} text(s) hard to read on their background — change the text or background color' },
  saving: { ar: 'جارٍ الحفظ…', fr: 'Enregistrement…', en: 'Saving…' },
  saved: { ar: 'المسودة محفوظة', fr: 'Brouillon enregistré', en: 'Draft saved' },
  failed: { ar: 'تعذّر الحفظ', fr: "Échec de l'enregistrement", en: 'Save failed' },
  published: { ar: 'تم النشر — يظهر لزبائنك الآن', fr: 'Publié — visible par vos clients', en: 'Published — live for your customers' },
  publishFailed: { ar: 'تعذّر النشر', fr: 'Échec de la publication', en: 'Publish failed' },
  firstPublish: { ar: 'النشر الأول يجعل متجرك يعرض تصميمك هذا (نسخة خاصة بمتجرك) بدل ثيمه الحالي. ثيمك الحالي محفوظ، ويمكنك الرجوع إليه في أي وقت من تبويب «التصميم». متابعة؟', fr: "La première publication affiche ce design (une copie propre à votre boutique) à la place du thème actuel. Votre thème actuel est conservé : vous pouvez y revenir à tout moment depuis l'onglet « Design ». Continuer ?", en: 'Your first publish makes your store show this design (a copy of its own) instead of its current theme. Your current theme is kept, and you can switch back any time from the Design tab. Continue?' },
  reverted: { ar: 'عاد متجرك لثيمه الأصلي — تصميمك محفوظ هنا', fr: 'Votre boutique est revenue à son thème d\'origine — votre design reste enregistré', en: 'Your store is back on its original theme — your design stays saved here' },
  notEditableTitle: { ar: 'ثيمك الحالي لا يدعم التعديل بعد', fr: "Votre thème actuel n'est pas encore modifiable", en: "Your current theme isn't editable yet" },
  notEditableBody: { ar: 'ثيم «{name}» لم يتحوّل بعد إلى حاويات وعناصر، فلا يمكن تعديله في المحرر. سيصبح متاحاً بعد تحويله — أو فعّل ثيماً يدعم التعديل مثل «واجهة الألوان».', fr: "Le thème « {name} » n'a pas encore été converti en conteneurs et éléments ; il ne peut donc pas être modifié dans l'éditeur. Il le sera après sa conversion — ou activez un thème compatible comme « Vitrine Couleurs ».", en: "The “{name}” theme hasn't been converted to containers and blocks yet, so it can't be edited here. It will be once converted — or activate a supported theme such as “Color Showcase”." },
  copyBack: { ar: 'عاد متجرك لتصميمك المحفوظ', fr: 'Votre boutique affiche de nouveau votre design enregistré', en: 'Your store is back on your saved design' },
  restored: { ar: 'استُرجعت النسخة — اضغط «نشر» لإظهارها للزبائن', fr: 'Version restaurée — cliquez « Publier » pour la mettre en ligne', en: 'Version restored — click Publish to make it live' },
}
const tt = (k) => T[k][UI_LANG] || T[k].ar

export default function DesignEditor({ storeId, api }) {
  // البداية: قالب «واجهة الألوان» (نفس شكل ثيم mds-editable)
  const [site, setSite] = useState(() => templateSite('vitrine'))
  const [ready, setReady] = useState(false)
  const siteRef = useRef(site)
  const update = (next) => {
    siteRef.current = next
    setSite(next)
    // صفحات التاجر الإضافية تظهر في اختيار روابط القائمة والفوتر
    useEditor.getState().setPageLinks(Object.entries(next.pages).filter(([id]) => !FIXED_PAGES.some((x) => x.id === id)).map(([id, pg]) => ({ label: pg.title || id, href: `/${id}` })))
  }
  // نكمل من آخر نشر (محلياً: ملف التطوير)
  const [history, setHistory] = useState([])
  const [status, setStatus] = useState({ active: false, basedOn: null, suspended: false, allowed: true, currentSlug: null })
  const statusRef = useRef(null)
  const [saveState, setSaveState] = useState('') // '' | saving | saved | failed
  const apiUrl = api && storeId ? `${api.base}/stores/${storeId}/design/${SLUG}` : null
  const load = useCallback(async () => {
    if (apiUrl) {
      try {
        const r = await fetch(apiUrl, { headers: api.headers() })
        if (r.ok) { const j = await r.json(); setHistory(j.history || []); const st = { active: !!j.active, basedOn: j.basedOn || null, suspended: !!j.suspended, allowed: j.allowed !== false, currentSlug: j.currentSlug ?? null }; statusRef.current = st; setStatus(st); return j.draft }
      } catch { /* بلا شبكة: نبدأ من القالب */ }
      return null
    }
    const r = await fetch('/__dev/site').catch(() => null) // تطوير بلا حساب
    return r && r.ok ? r.json() : null
  }, [apiUrl])
  useEffect(() => {
    load().then((s) => {
      // بلا مسودة: نبدأ من قالب ثيم المتجر الحالي (إن كان محوّلاً)
      if (!s?.pages?.home) { const cur = statusRef.current?.currentSlug; if (cur) update(templateSite(templateOfTheme(cur))); return }
      // لغة المتجر المحفوظة في ملفه هي المرجع: نفتح المحرر بها (إلا إن اختيرت لغة في الرابط)
      if (LANGS.includes(s.lang) && s.lang !== STORE_LANG && !new URLSearchParams(window.location.search).get('lang')) {
        const u = new URL(window.location.href); u.searchParams.set('lang', s.lang); window.location.replace(u.toString()); return
      }
      update(rolesFromHex(localizeSite(withFixedPages(s))))
    }).catch(() => {}).finally(() => setReady(true))
  }, [])
  // الصفحة كلها باتجاه لغة الواجهة ما دام المحرر مفتوحاً
  useEffect(() => {
    const prev = [document.documentElement.dir, document.documentElement.lang]
    document.documentElement.dir = UI_DIR
    return () => { [document.documentElement.dir, document.documentElement.lang] = prev }
  }, [])

  const dirty = useRef(false)
  const timer = useRef(null)
  const saveDraft = useCallback(async () => {
    if (!apiUrl || !dirty.current) return
    dirty.current = false
    setSaveState('saving')
    try {
      const r = await fetch(`${apiUrl}/draft`, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...api.headers() }, body: JSON.stringify({ site: siteRef.current }) })
      setSaveState(r.ok ? 'saved' : 'failed')
    } catch { setSaveState('failed') }
  }, [apiUrl])
  const scheduleSave = () => { dirty.current = true; clearTimeout(timer.current); timer.current = setTimeout(saveDraft, 2000) }
  // مغادرة الصفحة بتعديلات لم تُحفظ بعد
  useEffect(() => {
    const warn = (e) => { if (dirty.current) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', warn)
    return () => { window.removeEventListener('beforeunload', warn); clearTimeout(timer.current) }
  }, [])
  const revert = async () => {
    if (!apiUrl) return
    const r = await fetch(`${apiUrl}/revert`, { method: 'POST', headers: api.headers() }).catch(() => null)
    if (r && r.ok) { await load().catch(() => {}); setOut(tt('reverted')); setTimeout(() => setOut(null), 5000) }
  }
  const restoreCopy = async () => {
    if (!apiUrl) return
    const r = await fetch(`${apiUrl}/restore`, { method: 'POST', headers: api.headers() }).catch(() => null)
    let msg = ''
    if (r && !r.ok) { try { msg = (await r.json()).message || '' } catch { /* بلا تفاصيل */ } }
    if (r && r.ok) await load().catch(() => {})
    setOut(r && r.ok ? tt('copyBack') : msg || tt('publishFailed')); setTimeout(() => setOut(null), 5000)
  }
  const restore = async (id) => {
    if (!apiUrl) return
    const r = await fetch(`${apiUrl}/history/${id}`, { headers: api.headers() }).catch(() => null)
    if (!r || !r.ok) return
    const { site: s } = await r.json()
    update(rolesFromHex(localizeSite(withFixedPages(s)))); scheduleSave(); setVersion((v) => v + 1); setOut(tt('restored'))
  }

  const [page, setPage] = useState('home')
  const [tab, setTab] = useState(null) // تغيير الصفحة يعيد تحميل Puck: نُبقي التبويب مفتوحاً
  const [version, setVersion] = useState(0) // تطبيق قالب يعيد تحميل Puck بالبيانات الجديدة
  const [out, setOut] = useState(null)
  const applyTemplate = (id) => {
    const t = templateSite(id)
    const custom = Object.fromEntries(Object.entries(siteRef.current.pages).filter(([k]) => !FIXED_PAGES.some((x) => x.id === k)))
    update({ ...t, pages: { ...t.pages, ...custom } })
    setTab('design'); setVersion((v) => v + 1)
  }
  const selectFromTab = (id) => { setTab('pages'); setPage(id) }
  const addPage = (slug, title) => { update({ ...siteRef.current, pages: { ...siteRef.current.pages, [slug]: newCustomPage(title) } }); setPage(slug) }
  const deletePage = (slug) => {
    const { [slug]: _, ...pages } = siteRef.current.pages
    const { homePage, ...rest } = siteRef.current
    update({ ...rest, ...(homePage && homePage !== slug ? { homePage } : {}), pages }); setPage('home') // حذف الصفحة الرئيسية ← ترجع الرئيسية العادية
  }
  // الرابط / يعرض صفحة من صفحات التاجر ('home' = الرئيسية العادية)
  const setHome = (slug) => {
    const { homePage: _h, ...rest } = siteRef.current
    update(slug && slug !== 'home' ? { ...rest, homePage: slug } : rest)
    scheduleSave()
  }

  if (!ready) return null
  // ثيم المتجر الحالي لم يتحوّل بعد إلى «حاويات وعناصر»: لا يُفتح في المحرر
  // status.editable: الـ API يعرف أيضاً ثيمات التصميم التي يصنعها الأدمن عبر MCP
  if (apiUrl && !status.active && !status.editable && !themeEditable(status.currentSlug)) {
    const th = sampleStore()?.theme
    const name = (th && (th[`name_${UI_LANG}`] || th.name_ar)) || status.currentSlug
    const Arrow = UI_DIR === 'rtl' ? ArrowRight : ArrowLeft
    return (
      <div dir={UI_DIR} className="grid min-h-screen place-items-center bg-gray-50 p-4">
        <div className="max-w-md space-y-4 rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-amber-100 text-amber-700"><Palette className="h-6 w-6" aria-hidden /></div>
          <h1 className="text-lg font-bold text-gray-900">{tt('notEditableTitle')}</h1>
          <p className="text-sm text-gray-600">{tt('notEditableBody').replace('{name}', name)}</p>
          <Link to="/dashboard/theme" className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"><Arrow className="h-4 w-4" aria-hidden />{BACK}</Link>
        </div>
      </div>
    )
  }
  setPreviewPage(page)
  return (
    <>
      <Puck
        key={`${page}-${version}`}
        config={config}
        data={toPuck(siteRef.current, page)}
        headerTitle={ui(FIXED_PAGES.find((x) => x.id === page)?.label) ?? siteRef.current.pages[page]?.title ?? page}
        headerPath={FIXED_PAGES.some((x) => x.id === page) ? undefined : `/${page}`}
        dictionary={PUCK_DICTIONARY}
        overrides={{ headerActions: ({ children }) => <>{saveState && <span className="text-xs text-gray-500" role="status">{tt(saveState)}</span>}<HeaderExtras />{children}</> }}
        ui={tab ? { plugin: { current: tab } } : undefined}
        plugins={[
          blocksPlugin({ label: TAB_LABELS.blocks }),
          outlinePlugin({ label: TAB_LABELS.outline }),
          {
            name: 'pages',
            label: TAB_LABELS.pages,
            icon: <Files />,
            render: () => <div className="pt-2"><PagesPanel site={siteRef.current} page={page} onSelect={selectFromTab} onAdd={(slug, title) => { setTab('pages'); addPage(slug, title) }} onDelete={(slug) => { setTab('pages'); deletePage(slug) }} onSetHome={setHome} /></div>,
          },
          { name: 'design', label: TAB_LABELS.design, icon: <Palette />, render: () => <DesignPanel onTemplate={applyTemplate} history={apiUrl ? history : null} onRestore={restore} status={apiUrl ? status : null} onRevert={revert} onRestoreCopy={restoreCopy} /> },
        ]}
        onChange={(data) => { update(fromPuck(data, siteRef.current, page)); scheduleSave() }}
        viewports={[{ width: 390, height: 'auto', label: ui('هاتف'), icon: 'Smartphone' }, { width: 1280, height: 'auto', label: ui('كمبيوتر'), icon: 'Monitor' }]}
        onPublish={async (data) => {
          const s = fromPuck(data, siteRef.current, page)
          update(s); window.__lastSite = s
          // فحص الوضوح: نص غير مقروء على خلفيته = لا نشر
          const bad = contrastIssues(s, sampleStore()?.design?.primaryColor, sampleStore()?.design?.secondaryColor)
          if (bad.length) { setOut(tt('lowContrast').replace('{n}', bad.length)); setTimeout(() => setOut(null), 7000); return }
          if (apiUrl && !status.active && !window.confirm(tt('firstPublish'))) return
          clearTimeout(timer.current); dirty.current = false
          if (apiUrl) {
            // نشر حقيقي: ملف المتجر في R2 — يظهر للزبائن فوراً
            try {
              const r = await fetch(`${apiUrl}/publish`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...api.headers() }, body: JSON.stringify({ site: s }) })
              let msg = ''
              if (!r.ok) { try { const j = await r.json(); msg = Array.isArray(j.message) ? j.message.join(' · ') : j.message || '' } catch { /* بلا تفاصيل */ } }
              setOut(r.ok ? tt('published') : msg ? `${tt('publishFailed')}: ${msg}` : tt('publishFailed'))
              if (r.ok) { setSaveState('saved'); load().catch(() => {}) }
            } catch { setOut(tt('publishFailed')) }
          } else {
            // تطوير بلا حساب: ملف التطوير الذي يقرؤه المتجر المحلي
            try {
              const r = await fetch('/__dev/site', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(s) })
              setOut(r.ok ? ui('نُشر للمتجر المحلي — حدّث صفحة المتجر') : ui('تعذّر النشر المحلي'))
            } catch { setOut(ui('تعذّر النشر المحلي')) }
          }
          setTimeout(() => setOut(null), 5000)
        }}
      />
      {out && <div role="status" style={{ position: 'fixed', bottom: 12, insetInlineStart: 12, background: '#4f46e5', color: '#fff', padding: '8px 14px', borderRadius: 12, zIndex: 99999 }}>{out}</div>}
    </>
  )
}
