import { useId } from 'react'
import { createUsePuck } from '@puckeditor/core'
import { ui } from '../../lib/ui-i18n'
import { ROLES, isHex, paletteOf } from '../../lib/palette'
import { sampleStore } from '../../lib/sampleStore'

const usePuck = createUsePuck()

// لون عنصر = دور من ألوان المتجر (لا لون حر): تغيير «الأساسي» في تبويب التصميم يغيّر كل ما يعتمد عليه.
// فارغ = تلقائي (ألوان الثيم). كود لون قديم (من قالب أو ملف سابق) يبقى ظاهراً كـ«لون القالب» حتى يُستبدل.
export default function RoleField({ field, value, onChange }) {
  const id = useId()
  const tokens = usePuck((s) => s.appState.data.root?.props) || {}
  const st = sampleStore()?.design || {}
  const pal = paletteOf(tokens, st.primaryColor, st.secondaryColor)
  const v = value ?? ''
  const swatch = (key, color, label, selected) => (
    <button key={key} type="button" role="radio" aria-checked={selected} title={label} aria-label={label}
      onClick={() => onChange(key)}
      className={`h-7 w-7 rounded-full border border-gray-300 ${selected ? 'ring-2 ring-indigo-600 ring-offset-1' : 'hover:ring-2 hover:ring-indigo-300'}`}
      style={color ? { background: color } : { background: 'repeating-linear-gradient(45deg,#fff 0 4px,#e5e7eb 4px 8px)' }} />
  )
  return (
    <div>
      <span id={id} className="mb-1.5 block text-xs font-medium text-gray-600">{field.label}</span>
      <div role="radiogroup" aria-labelledby={id} className="flex flex-wrap gap-1.5">
        {swatch('', '', ui('تلقائي'), v === '')}
        {ROLES.map((r) => swatch(`@${r.id}`, pal[r.id], ui(r.label), v === `@${r.id}`))}
        {isHex(v) && swatch(v, v, ui('لون القالب'), true)}
      </div>
      <p className="mt-1 text-[11px] text-gray-500">{v === '' ? ui('تلقائي') : v[0] === '@' ? ui(ROLES.find((r) => `@${r.id}` === v)?.label || '') : ui('لون القالب')}</p>
    </div>
  )
}
