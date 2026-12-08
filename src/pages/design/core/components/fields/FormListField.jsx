import { ui, UI_DIR } from '../../lib/ui-i18n'
import { ChevronUp, ChevronDown, Eye, EyeOff, Lock, Columns2, RectangleHorizontal } from 'lucide-react'
import { FORM_FIELDS, formList } from '../../schema/nodes'

const base =
  'w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20'

// قائمة حقول استمارة الطلب: ترتيب ↑↓ · تسمية · نص داخل الحقل · نصف/كامل العرض · إظهار الاختيارية
export default function FormListField({ field, value, onChange }) {
  const list = formList(value)
  const def = (k) => FORM_FIELDS.find((f) => f.key === k)
  const set = (i, patch) => onChange(list.map((it, j) => (j === i ? { ...it, ...patch } : it)))
  const move = (i, d) => {
    const j = i + d
    if (j < 0 || j >= list.length) return
    const next = [...list]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  const btn = 'rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-30'
  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium text-gray-600">{ui(field.label)}</span>
      <ol className="space-y-1.5">
        {list.map((it, i) => {
          const d0 = def(it.key)
          const d = { ...d0, label: ui(d0.label) }
          return (
            <li key={it.key} className={`rounded-lg border border-gray-200 bg-white p-2 ${it.show ? '' : 'opacity-60'}`}>
              <div className="flex items-center gap-1">
                <span className="flex-1 truncate text-xs font-semibold text-gray-800">{d.label}</span>
                <button type="button" className={btn} aria-label={ui('أعلى')} title={ui('أعلى')} disabled={i === 0} onClick={() => move(i, -1)}><ChevronUp className="h-3.5 w-3.5" /></button>
                <button type="button" className={btn} aria-label={ui('أسفل')} title={ui('أسفل')} disabled={i === list.length - 1} onClick={() => move(i, 1)}><ChevronDown className="h-3.5 w-3.5" /></button>
                <button type="button" className={btn} aria-label={it.half ? ui('نصف العرض') : ui('كامل العرض')} title={it.half ? ui('نصف العرض (جنب حقل آخر)') : ui('كامل العرض')} onClick={() => set(i, { half: !it.half })}>
                  {it.half ? <Columns2 className="h-3.5 w-3.5" /> : <RectangleHorizontal className="h-3.5 w-3.5" />}
                </button>
                {d.required
                  ? <span className="p-1 text-gray-400" title={ui('حقل إلزامي — لا يمكن إخفاؤه')}><Lock className="h-3.5 w-3.5" /></span>
                  : <button type="button" className={btn} aria-label={it.show ? ui('إخفاء') : ui('إظهار')} title={it.show ? ui('إخفاء') : ui('إظهار')} onClick={() => set(i, { show: !it.show })}>
                      {it.show ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>}
              </div>
              {it.show && (
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  <input aria-label={ui('تسمية {x}', { x: d.label })} className={base} maxLength={40} placeholder={d.label} value={it.label} onChange={(e) => set(i, { label: e.target.value })} />
                  {d.ph && <input aria-label={ui('النص داخل {x}', { x: d.label })} className={base} maxLength={60} placeholder={ui('النص داخل الحقل')} value={it.ph} onChange={(e) => set(i, { ph: e.target.value })} />}
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <p className="mt-1.5 text-[11px] text-gray-500">{ui('التسمية الفارغة = نص الثيم بلغة المتجر.')}</p>
    </div>
  )
}
