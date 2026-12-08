import { ui, uiField, UI_DIR } from '../../lib/ui-i18n'
import { useId } from 'react'
import { ImageOff } from 'lucide-react'
import ProductsPicker from './ProductsPicker'
import LinksField from './LinksField'
import FormListField from './FormListField'
import { NumberInput, SizeInput } from './NumberField'
import { lucide } from '../../lib/icons'
import RoleField from './RoleField'

const base =
  'w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20'

// حقل واحد من تعريف المخطط: { key, label, type, max, min, step, options }
export default function Field({ field: rawField, value, onChange }) {
  const field = uiField(rawField) // التسمية والخيارات والنص الإرشادي بلغة الواجهة
  const id = useId()
  const label = (
    <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-gray-600">
      {field.label}
    </label>
  )

  switch (field.type) {
    case 'align':
      // أزرار أيقونات (مثل Figma). المحور الأفقي يُعكس لأن المحرر RTL: «البداية» = يمين
      return (
        <div>
          <span className="mb-1.5 block text-xs font-medium text-gray-600" id={id}>{field.label}</span>
          <div role="radiogroup" aria-labelledby={id} className="inline-flex rounded-xl border border-gray-300 bg-white p-0.5">
            {field.options.map((o) => {
              const Icon = lucide(o.icon)
              const on = value === o.value
              return (
                <button key={o.value} type="button" role="radio" aria-checked={on} aria-label={o.label} title={o.label}
                  onClick={() => onChange(o.value)}
                  className={`rounded-md p-1.5 ${on ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
                  <Icon className={`h-4 w-4 ${field.axis === 'x' ? '-scale-x-100' : ''}`} aria-hidden />
                </button>
              )
            })}
          </div>
        </div>
      )

    case 'formlist':
      return <FormListField field={field} value={value} onChange={onChange} />

    case 'links':
      return <LinksField field={field} value={value} onChange={onChange} />

    case 'products':
      return <ProductsPicker field={field} value={value} onChange={onChange} />

    case 'textarea':
      return (
        <div>
          {label}
          <textarea id={id} rows={3} maxLength={field.max} className={base} value={value ?? ''} placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)} />
        </div>
      )

    case 'role':
      return <RoleField field={field} value={value} onChange={onChange} />

    case 'color':
      return (
        <div>
          {label}
          <div className="flex items-center gap-2">
            <input id={id} type="color" className="h-9 w-12 cursor-pointer rounded-xl border border-gray-300 bg-white p-1"
              value={value || '#ffffff'} onChange={(e) => onChange(e.target.value)} />
            <input aria-label={ui('{x} (رمز)', { x: field.label })} dir="ltr" className={`${base} font-mono placeholder:font-sans`} value={value ?? ''}
              placeholder={ui('افتراضي')} onChange={(e) => onChange(e.target.value)} />
          </div>
        </div>
      )

    case 'select':
      return (
        <div>
          {label}
          <select id={id} className={base} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
            {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      )

    case 'number':
      return (
        <div>
          <NumberInput id={id} value={value} onChange={onChange} min={field.min} max={field.max} step={field.step ?? 1}
            unit={field.unit} label={field.label} ariaLabel={field.label} />
        </div>
      )

    case 'size':
      return (
        <div>
          {label}
          <SizeInput id={id} value={value} onChange={onChange} units={field.units} max={field.max} />
        </div>
      )

    case 'toggle':
      return (
        <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-3 py-1">
          <span className="text-sm text-gray-700">{field.label}</span>
          <input id={id} type="checkbox" className="peer sr-only" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          <span className="relative h-5 w-9 rounded-full bg-gray-300 transition peer-checked:bg-indigo-600 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-600/40 after:absolute after:top-0.5 after:right-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:after:-translate-x-4" />
        </label>
      )

    case 'image':
      // مؤقتاً رابط فقط — الرفع إلى R2 يُربط مع مسارات الـ API
      return (
        <div>
          {label}
          <div className="mb-2 flex h-24 items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50">
            {value
              ? <img src={value} alt="" className="h-full w-full object-cover" />
              : <ImageOff className="h-6 w-6 text-gray-400" aria-hidden />}
          </div>
          <input id={id} dir="ltr" className={base} placeholder="https://…" value={value ?? ''}
            onChange={(e) => onChange(e.target.value.trim())} />
          {field.placeholder && <p className="mt-1 text-[11px] text-gray-400">{field.placeholder}</p>}
        </div>
      )

    default:
      return (
        <div>
          {label}
          <input id={id} className={base} maxLength={field.max} value={value ?? ''} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />
          {field.max && <p className="mt-1 text-[11px] text-gray-400">{(value ?? '').length}/{field.max}</p>}
        </div>
      )
  }
}
