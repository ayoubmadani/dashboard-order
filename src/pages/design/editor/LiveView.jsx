// «شاهد متجرك يُبنى»: مسودة التصميم تتحدّث وحدها كل 3 ثوانٍ بينما Claude يبني.
// كل حاوية عليها رمز (4 أحرف) ينسخه التاجر ويقول لـ Claude: «غيّر K7QD».
import { useEffect, useMemo, useRef, useState } from 'react'
import { Render } from '@puckeditor/core'
import { Check, Copy, Hash, Radio } from 'lucide-react'
import '@puckeditor/core/puck.css'
import { ui, UI_DIR, UI_LANG } from '../core/lib/ui-i18n.js'
import { config } from './config.jsx'
import { toPuck } from './convert.js'
import { withFixedPages } from '../core/schema/presets.js'
import { localizeSite } from '../core/lib/i18n.js'
import { rolesFromHex } from '../core/lib/palette.js'
import { NODE_TYPES } from '../core/schema/nodes.js'
import { setPreviewPage } from './CorePreviews.jsx'
import { nodeCode } from '../core/lib/codes.js'

const POLL_MS = 3000
const SLUG = 'mds-editable'
const T = {
  title: { ar: 'متجرك يُبنى الآن', fr: 'Votre boutique se construit', en: 'Your store is being built' },
  live: { ar: 'مباشر', fr: 'En direct', en: 'Live' },
  updated: { ar: 'آخر تحديث', fr: 'Mis à jour', en: 'Updated' },
  codes: { ar: 'الرموز', fr: 'Codes', en: 'Codes' },
  hint: { ar: 'انسخ رمز أي قسم وقل لـ Claude مثلاً: «غيّر لون {c}» أو «احذف {c}».', fr: 'Copiez le code d’une section et dites à Claude par ex. : « change la couleur de {c} » ou « supprime {c} ».', en: 'Copy a section’s code and tell Claude e.g. “change the color of {c}” or “remove {c}”.' },
  empty: { ar: 'لا تصميم بعد. اطلب من Claude أن يبدأ تصميم متجرك، وستراه يظهر هنا.', fr: 'Pas encore de design. Demandez à Claude de commencer, il apparaîtra ici.', en: 'No design yet. Ask Claude to start designing your store and it will appear here.' },
  copied: { ar: 'نُسخ', fr: 'Copié', en: 'Copied' },
  offline: { ar: 'انقطع الاتصال — نعيد المحاولة…', fr: 'Connexion perdue — nouvel essai…', en: 'Connection lost — retrying…' },
}
const tt = (k, c) => (T[k][UI_LANG] || T[k].ar).replace(/\{c\}/g, c || 'K7QD')

// شارة الرمز فوق الحاوية (زاوية البداية)، تنسخه بنقرة
function CodeBadge({ code }) {
  const [done, setDone] = useState(false)
  const copy = (e) => {
    e.stopPropagation(); e.preventDefault()
    navigator.clipboard?.writeText(code).catch(() => {})
    setDone(true); setTimeout(() => setDone(false), 1200)
  }
  return (
    <button type="button" onClick={copy} title={tt('copied')} dir="ltr"
      style={{ position: 'absolute', top: 4, insetInlineStart: 4, zIndex: 40, display: 'inline-flex', alignItems: 'center', gap: 4,
        padding: '2px 7px', borderRadius: 999, border: '1px solid rgba(255,255,255,.6)', background: done ? '#059669' : '#4f46e5',
        color: '#fff', font: '700 11px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace', letterSpacing: '.06em', cursor: 'pointer',
        boxShadow: '0 1px 4px rgba(0,0,0,.25)' }}>
      {done ? <Check size={11} aria-hidden /> : <Copy size={11} aria-hidden />}{code}
    </button>
  )
}

// نفس مكوّنات المحرر، والحاويات والأجزاء المشتركة ملفوفة بشارة الرمز
function liveConfig(showCodes) {
  const components = Object.fromEntries(Object.entries(config.components).map(([type, comp]) => {
    const coded = type === 'topbar' || type === 'header' || type === 'footer' || NODE_TYPES[type]?.container || type.startsWith('preset_')
    if (!coded) return [type, comp]
    const Inner = comp.render
    return [type, {
      ...comp,
      render: function Coded(props) {
        const id = type === 'topbar' || type === 'header' || type === 'footer' ? type : props.id
        return (
          <div style={{ position: 'relative', outline: showCodes ? '1px dashed rgba(79,70,229,.45)' : 'none', outlineOffset: -1 }}>
            <Inner {...props} />
            {showCodes && id && <CodeBadge code={nodeCode(id)} />}
          </div>
        )
      },
    }]
  }))
  return { ...config, components }
}

const prepare = (s) => rolesFromHex(localizeSite(withFixedPages(s)))

export default function LiveView({ storeId, api }) {
  const [site, setSite] = useState(undefined) // undefined = يُحمَّل · null = لا تصميم
  const [page, setPage] = useState('home')
  const [codes, setCodes] = useState(true)
  const [updatedAt, setUpdatedAt] = useState(null)
  const [offline, setOffline] = useState(false)
  const last = useRef('')

  useEffect(() => {
    let stop = false
    let timer
    const tick = async () => {
      try {
        const r = await fetch(`${api.base}/stores/${storeId}/design/${SLUG}`, { headers: api.headers() })
        if (!r.ok) throw new Error(String(r.status))
        const j = await r.json()
        const s = j.draft || j.published || null
        const key = JSON.stringify(s)
        if (key !== last.current) {
          last.current = key
          setSite(s?.pages?.home ? prepare(s) : null)
          setUpdatedAt(new Date())
        }
        setOffline(false)
      } catch {
        setOffline(true)
        setSite((cur) => (cur === undefined ? null : cur))
      }
      if (!stop) timer = setTimeout(tick, document.hidden ? POLL_MS * 3 : POLL_MS)
    }
    tick()
    return () => { stop = true; clearTimeout(timer) }
  }, [storeId]) // eslint-disable-line react-hooks/exhaustive-deps

  const cfg = useMemo(() => liveConfig(codes), [codes])
  const pages = site ? Object.entries(site.pages) : []
  const current = site?.pages?.[page] ? page : 'home'
  setPreviewPage(current)
  const data = useMemo(() => (site ? toPuck(site, current) : null), [site, current])

  const btn = (on) => `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold ${on ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 border border-gray-200 hover:border-indigo-400'}`

  return (
    <div dir={UI_DIR} className="min-h-screen bg-gray-100" style={{ colorScheme: 'light' }}>
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-3 py-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-600">
            <Radio size={12} className={offline ? '' : 'animate-pulse'} aria-hidden />{tt('live')}
          </span>
          <h1 className="text-sm font-bold text-gray-900">{tt('title')}</h1>
          {updatedAt && <span className="text-xs text-gray-500">{tt('updated')} {updatedAt.toLocaleTimeString(UI_LANG === 'ar' ? 'ar-DZ' : UI_LANG, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>}
          <div className="ms-auto flex items-center gap-1.5">
            <button type="button" className={btn(codes)} onClick={() => setCodes((v) => !v)} aria-pressed={codes}><Hash size={14} aria-hidden />{tt('codes')}</button>
          </div>
        </div>
        {pages.length > 1 && (
          <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 pb-2">
            {pages.map(([id, pg]) => (
              <button key={id} type="button" onClick={() => setPage(id)}
                className={`shrink-0 rounded-lg px-3 py-1 text-xs font-bold ${current === id ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {pg.title || ui({ home: 'الرئيسية', product: 'صفحة المنتج', cart: 'السلة', contact: 'تواصل' }[id] || id)}
              </button>
            ))}
          </nav>
        )}
        {codes && site && <p className="mx-auto max-w-6xl px-3 pb-2 text-xs text-gray-500">{tt('hint')}</p>}
        {offline && <p className="mx-auto max-w-6xl px-3 pb-2 text-xs font-bold text-amber-700">{tt('offline')}</p>}
      </header>

      {site === undefined ? null : !site ? (
        <p className="mx-auto mt-16 max-w-md px-6 text-center text-sm text-gray-600">{tt('empty')}</p>
      ) : (
        <div className="mx-auto py-4" style={{ maxWidth: 1280 }}>
          <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-black/5">
            <Render config={cfg} data={data} />
          </div>
        </div>
      )}
    </div>
  )
}
