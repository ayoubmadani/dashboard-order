import { ui, UI_DIR } from '../../lib/ui-i18n'
import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Package, Plus, Search, X } from 'lucide-react'
import { useEditor } from '../../store/editorStore'

// اختيار منتجات قسم المنتجات وترتيبها. القيمة: مصفوفة معرّفات بالترتيب المعروض.
export default function ProductsPicker({ field, value, onChange }) {
  const catalog = useEditor((s) => s.catalog)
  const [q, setQ] = useState('')
  const ids = Array.isArray(value) ? value.map(String) : []
  const byId = useMemo(() => new Map(catalog.map((p) => [p.id, p])), [catalog])
  const full = ids.length >= (field.max ?? 24)
  const results = catalog.filter((p) => !ids.includes(p.id) && p.name.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 30)

  const move = (i, d) => {
    const next = [...ids]
    const j = i + d
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }

  const Thumb = ({ p }) => p?.image
    ? <img src={p.image} alt="" className="h-9 w-9 shrink-0 rounded-md border border-gray-200 object-cover" />
    : <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gray-100"><Package className="h-4 w-4 text-gray-400" aria-hidden /></span>

  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-gray-600">{field.label} <span className="text-gray-400">({ids.length}/{field.max ?? 24})</span></p>

      {ids.length > 0 ? (
        <ol className="mb-3 space-y-1">
          {ids.map((id, i) => {
            const p = byId.get(id)
            return (
              <li key={id} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-1.5">
                <Thumb p={p} />
                <span className={`min-w-0 flex-1 truncate text-sm ${p ? 'text-gray-800' : 'text-gray-400'}`}>{p ? p.name : ui('منتج محذوف')}</span>
                <button type="button" aria-label={ui('أعلى')} disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label={ui('أسفل')} disabled={i === ids.length - 1} onClick={() => move(i, 1)} className="rounded p-1 text-gray-500 hover:bg-gray-100 disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label={ui('إزالة {x}', { x: p?.name || '' })} onClick={() => onChange(ids.filter((x) => x !== id))} className="rounded p-1 text-gray-500 hover:bg-rose-50 hover:text-rose-600"><X className="h-3.5 w-3.5" /></button>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{ui('لم تختر منتجات بعد — القسم لا يظهر للزبائن حتى تختار.')}</p>
      )}

      {!full && (
        <div className="rounded-lg border border-gray-200">
          <label className="flex items-center gap-2 border-b border-gray-200 px-2.5">
            <Search className="h-4 w-4 text-gray-400" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ui('ابحث عن منتج')}
              aria-label={ui('ابحث عن منتج')} className="w-full bg-transparent py-2 text-sm outline-none" />
          </label>
          <ul className="max-h-56 overflow-y-auto p-1">
            {results.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => onChange([...ids, p.id])}
                  className="flex w-full items-center gap-2 rounded-md p-1.5 text-start hover:bg-indigo-50">
                  <Thumb p={p} />
                  <span className="min-w-0 flex-1 truncate text-sm text-gray-800">{p.name}</span>
                  <Plus className="h-4 w-4 text-indigo-700" aria-hidden />
                </button>
              </li>
            ))}
            {!results.length && <li className="p-2 text-center text-xs text-gray-400">{catalog.length ? ui('لا نتائج') : ui('جارٍ تحميل المنتجات…')}</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
