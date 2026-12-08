import { ui, UI_DIR } from '../../lib/ui-i18n'
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react'
import { useEditor } from '../../store/editorStore'

// صفحات المتجر الثابتة — تُختار بدل كتابة الرابط
const BUILTIN = [
  { label: ui('الرئيسية'), href: '/' },
  { label: ui('المنتجات'), href: '/#products' },
  { label: ui('التصنيفات'), href: '/#categories' },
  { label: ui('السلة'), href: '/cart' },
  { label: ui('اتصل بنا'), href: '/contact' },
  { label: ui('سياسة الخصوصية'), href: '/privacy' },
  { label: ui('الشروط'), href: '/terms' },
  { label: ui('ملفات الارتباط'), href: '/cookies' },
]
const OTHER = '__other__'
const SAFE = /^(\/(?!\/)|#|https?:\/\/)/i

// قائمة روابط (القائمة العلوية، الفوتر): اسم + وجهة (صفحة من المتجر أو رابط آخر)، مع ترتيب وحذف
export default function LinksField({ field, value, onChange }) {
  const pageLinks = useEditor((s) => s.pageLinks)
  const targets = [...BUILTIN, ...pageLinks]
  const list = Array.isArray(value) ? value : []
  const max = field.max ?? 8
  const set = (i, patch) => onChange(list.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= list.length) return
    const next = [...list]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }

  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-gray-600">{field.label} <span className="text-gray-400">({list.length}/{max})</span></p>
      <ol className="space-y-2">
        {list.map((l, i) => {
          const known = targets.some((t) => t.href === l.href)
          const bad = l.href && !SAFE.test(l.href)
          return (
            <li key={i} className="rounded-lg border border-gray-200 bg-white p-2">
              <div className="flex items-center gap-1">
                <input aria-label={ui('اسم الرابط {x}', { x: i + 1 })} value={l.label ?? ''} maxLength={40} placeholder={ui('اسم الرابط')}
                  onChange={(e) => set(i, { label: e.target.value })}
                  className="min-w-0 flex-1 rounded-md border border-gray-300 px-2 py-1 text-sm outline-none focus:border-indigo-600" />
                <button type="button" aria-label={ui('أعلى')} disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label={ui('أسفل')} disabled={i === list.length - 1} onClick={() => move(i, 1)} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label={ui('حذف {x}', { x: l.label || ui('الرابط') })} onClick={() => onChange(list.filter((_, j) => j !== i))} className="rounded p-1 text-gray-500 hover:bg-rose-50 hover:text-rose-600"><X className="h-3.5 w-3.5" /></button>
              </div>
              <select aria-label={ui('وجهة الرابط {x}', { x: i + 1 })} value={known ? l.href : OTHER}
                onChange={(e) => {
                  const v = e.target.value
                  if (v === OTHER) return set(i, { href: '' })
                  const t = targets.find((x) => x.href === v)
                  set(i, { href: v, ...(l.label ? {} : { label: t?.label ?? '' }) })
                }}
                className="mt-1.5 w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-sm">
                {targets.map((t) => <option key={t.href} value={t.href}>{t.label} ({t.href})</option>)}
                <option value={OTHER}>{ui('رابط آخر…')}</option>
              </select>
              {!known && (
                <input aria-label={ui('رابط {x}', { x: i + 1 })} dir="ltr" value={l.href ?? ''} placeholder={ui('/product/... أو https://...')}
                  onChange={(e) => set(i, { href: e.target.value.trim() })}
                  className={`mt-1.5 w-full rounded-md border px-2 py-1 text-sm outline-none focus:border-indigo-600 ${bad ? 'border-rose-400' : 'border-gray-300'}`} />
              )}
              {bad && <p className="mt-1 text-[11px] text-rose-600">{ui('رابط غير مقبول: يبدأ بـ / أو https://')}</p>}
            </li>
          )
        })}
      </ol>
      {list.length < max && (
        <button type="button" onClick={() => onChange([...list, { label: '', href: '/' }])}
          className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-gray-300 py-1.5 text-sm text-indigo-700 hover:border-indigo-600 hover:bg-indigo-50">
          <Plus className="h-4 w-4" aria-hidden /> إضافة رابط
        </button>
      )}
    </div>
  )
}
