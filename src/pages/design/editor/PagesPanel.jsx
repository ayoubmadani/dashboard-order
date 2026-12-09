import { ui, UI_DIR } from '../core/lib/ui-i18n.js'
import { useEffect, useRef, useState } from 'react'
import { BadgeCheck, Boxes, Cookie, FileText, House, Mail, MessageSquare, Package, Plus, Scale, ShieldCheck, ShoppingCart, Trash2, X } from 'lucide-react'
import { FIXED_PAGES, RESERVED_SLUGS, SLUG_RE } from '../core/schema/presets.js'

const ICON = { home: House, product: Package, cart: ShoppingCart, success: BadgeCheck, bundle: Boxes, contact: Mail, privacy: ShieldCheck, terms: Scale, cookies: Cookie, confirm: MessageSquare }

// قائمة الصفحات أعلى لوحة Outline (مثل Figma): الصفحة الحالية، إضافة، حذف الإضافية
export default function PagesPanel({ site, page, onSelect, onAdd, onDelete, onSetHome }) {
  const home = site.homePage && site.pages[site.homePage] ? site.homePage : 'home' // الصفحة التي يعرضها الرابط /
  const [adding, setAdding] = useState(false)
  const custom = Object.entries(site.pages).filter(([id]) => !FIXED_PAGES.some((p) => p.id === id))
  const rows = [...FIXED_PAGES.map((p) => [p.id, ui(p.label), false]), ...custom.map(([id, p]) => [id, p.title || id, true])]
  // فاصل بين صفحات المتجر الثابتة والصفحات التي أضافها التاجر

  return (
    <section dir={UI_DIR} className="mds-f border-b border-gray-200 px-3 pb-3 pt-1" aria-labelledby="mds-pages-h">
      <div className="mb-1.5 flex items-center justify-between">
        <h3 id="mds-pages-h" className="text-xs font-semibold text-gray-500">{ui('الصفحات')}</h3>
        <button type="button" onClick={() => setAdding(true)} aria-label={ui('صفحة جديدة')} title={ui('صفحة جديدة')}
          className="rounded p-1 text-indigo-700 hover:bg-indigo-50"><Plus className="h-4 w-4" /></button>
      </div>
      <ul className="space-y-0.5">
        {rows.map(([id, label, removable]) => {
          const Icon = ICON[id] || FileText
          const on = id === page
          return (
            <li key={id} className={`group flex items-center rounded-md ${on ? 'bg-indigo-50' : 'hover:bg-gray-100'}`}>
              <button type="button" aria-current={on ? 'page' : undefined} onClick={() => onSelect(id)}
                className={`flex min-w-0 flex-1 items-center gap-2 px-2 py-1.5 text-start text-sm ${on ? 'font-medium text-indigo-800' : 'text-gray-700'}`}>
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                <span className="truncate">{label}</span>
                {removable && <span className="truncate text-[11px] text-gray-400" dir="ltr">/{id}</span>}
                {removable && id === home && <span className="shrink-0 rounded-full bg-emerald-100 px-1.5 text-[10px] font-semibold text-emerald-800">{ui('رئيسية')}</span>}
                {id === 'home' && home !== 'home' && <span className="truncate text-[10px] text-gray-400" title={ui('غير معروضة: الرئيسية صفحة أخرى')}>({ui('غير معروضة: الرئيسية صفحة أخرى')})</span>}
              </button>
              {removable && onSetHome && (
                <button type="button" aria-pressed={id === home}
                  aria-label={id === home ? ui('الصفحة الرئيسية الآن — اضغط لإرجاع الرئيسية العادية') : ui('اجعلها الصفحة الرئيسية')}
                  title={id === home ? ui('الصفحة الرئيسية الآن — اضغط لإرجاع الرئيسية العادية') : ui('اجعلها الصفحة الرئيسية')}
                  onClick={() => onSetHome(id === home ? 'home' : id)}
                  className={`rounded p-1 ${id === home ? 'text-emerald-700' : 'text-gray-400 opacity-0 hover:text-indigo-700 focus:opacity-100 group-hover:opacity-100'}`}>
                  <House className="h-3.5 w-3.5" />
                </button>
              )}
              {removable && (
                <button type="button" aria-label={ui('حذف صفحة {x}', { x: label })} title={ui('حذف')}
                  onClick={() => { if (window.confirm(ui('حذف صفحة «{x}»؟', { x: label }))) onDelete(id) }}
                  className="me-1 rounded p-1 text-gray-400 opacity-0 hover:text-rose-600 focus:opacity-100 group-hover:opacity-100">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {adding && <AddPageDialog site={site} onClose={() => setAdding(false)} onAdd={(slug, title) => { onAdd(slug, title); setAdding(false) }} />}
    </section>
  )
}

export function AddPageDialog({ site, onClose, onAdd }) {
  const ref = useRef(null)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  useEffect(() => { if (ref.current && !ref.current.open) ref.current.showModal() }, [])
  const s = slug.trim().toLowerCase()
  const error = !title.trim() ? ui('اكتب اسم الصفحة')
    : !SLUG_RE.test(s) ? ui('الرابط: حروف إنجليزية صغيرة وأرقام و - فقط (مثال: about-us)')
    : RESERVED_SLUGS.includes(s) || site.pages[s] ? ui('هذا الرابط مستعمل') : ''

  return (
    <dialog ref={ref} onClose={onClose} className="mds-f m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl p-0 shadow-xl backdrop:bg-black/40" dir={UI_DIR}>
      <form onSubmit={(e) => { e.preventDefault(); if (!error) onAdd(s, title.trim()) }} className="space-y-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">{ui('صفحة جديدة')}</h2>
          <button type="button" aria-label={ui('إغلاق')} onClick={onClose} className="rounded p-1 text-gray-500 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-600">{ui('اسم الصفحة')}</span>
          <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder={ui('من نحن')}
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-600" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-gray-600">{ui('الرابط')}</span>
          <div className="flex items-center rounded-lg border border-gray-300 focus-within:border-indigo-600" dir="ltr">
            <span className="ps-3 text-sm text-gray-400">/</span>
            <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="about-us" className="w-full rounded-lg px-1 py-2 text-sm outline-none" />
          </div>
        </label>
        {(title || slug) && error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
        <button type="submit" disabled={!!error}
          className="w-full rounded-lg bg-indigo-700 py-2 text-sm font-medium text-white hover:bg-indigo-800 disabled:opacity-50">{ui('إنشاء الصفحة')}</button>
      </form>
    </dialog>
  )
}
