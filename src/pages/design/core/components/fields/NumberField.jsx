import { ui, UI_DIR } from '../../lib/ui-i18n'
import { useEffect, useRef, useState } from 'react'

const clamp = (v, min, max) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, v))
const round = (v, step) => (step && step < 1 ? Math.round(v * 100) / 100 : Math.round(v))

// حقل رقم مثل Figma:
//  - سحب اسم الحقل يميناً/يساراً يغيّر القيمة (Shift = أسرع)
//  - ↑ / ↓ بخطوة، و Shift+↑/↓ بعشر خطوات
//  - عجلة الفأرة فوق الحقل وهو مُركَّز عليه
//  - الوحدة (px أو %) تظهر داخل الحقل
export function NumberInput({ id, value, onChange, min, max, step = 1, unit, label, ariaLabel }) {
  const [text, setText] = useState(value ?? '')
  const ref = useRef(null)
  useEffect(() => { setText(value ?? '') }, [value])

  const commit = (v) => {
    const n = Number(v)
    if (v === '' || Number.isNaN(n)) { setText(value ?? ''); return }
    onChange(round(clamp(n, min, max), step))
  }
  const nudge = (dir, big) => onChange(round(clamp((Number(value) || 0) + dir * step * (big ? 10 : 1), min, max), step))

  // العجلة: يجب مستمع غير passive حتى نمنع تمرير الصفحة
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onWheel = (e) => {
      if (document.activeElement !== el) return
      e.preventDefault()
      nudge(e.deltaY < 0 ? 1 : -1, e.shiftKey)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  })

  // سحب الاسم: كل 2px حركة = خطوة
  const scrub = (e) => {
    if (e.button !== 0) return
    e.preventDefault()
    const startX = e.clientX
    const start = Number(value) || 0
    const move = (ev) => {
      const dx = ev.clientX - startX
      onChange(round(clamp(start + Math.round(dx / 2) * step * (ev.shiftKey ? 10 : 1), min, max), step))
    }
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); document.body.style.cursor = '' }
    document.body.style.cursor = 'ew-resize'
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  return (
    <div className="flex items-center gap-2">
      {label && (
        <span onPointerDown={scrub} title={ui('اسحب لتغيير القيمة')}
          className="cursor-ew-resize select-none text-xs font-medium text-gray-600 hover:text-indigo-700">{label}</span>
      )}
      <div className="relative flex-1">
        <input ref={ref} id={id} dir="ltr" inputMode="decimal" aria-label={ariaLabel} value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={(e) => commit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); nudge(e.key === 'ArrowUp' ? 1 : -1, e.shiftKey) }
            if (e.key === 'Enter') { e.preventDefault(); commit(e.currentTarget.value); e.currentTarget.select() }
          }}
          className="w-full rounded-xl border border-gray-300 bg-white py-1.5 pe-3 ps-3 text-sm text-gray-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20" />
        {unit && <span className="pointer-events-none absolute inset-y-0 end-2.5 flex items-center text-xs text-gray-400" dir="ltr">{unit}</span>}
      </div>
    </div>
  )
}

// حقل عرض: رقم + وحدة (fr حصة من المساحة · % · px) أو auto (حسب المحتوى).
// القيمة نص: '2fr' / '40%' / '320px' / 'auto' — فارغ = 1fr
const UNIT_RE = /^(\d+(?:\.\d+)?)(fr|px|%)$/
const DEFAULT_NUM = { fr: 1, '%': 50, px: 320 }
const MAX = { fr: 12, '%': 100, px: 2000 }
const STEP = { fr: 1, '%': 1, px: 10 }
export function SizeInput({ id, value, onChange, units = ['fr', '%', 'px'] }) {
  const auto = value === 'auto' || value === 'fit'
  const m = UNIT_RE.exec(value || '')
  const num = auto ? null : m ? Number(m[1]) : 1
  const unit = auto ? null : m ? m[2] : 'fr'
  const set = (n, u) => onChange(u === 'fr' && n === 1 ? '' : `${n}${u}`)
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex-1">
        {auto
          ? <div className="rounded-lg border border-dashed border-gray-300 py-1.5 text-center text-sm text-gray-500">{ui('حسب المحتوى')}</div>
          : <NumberInput id={id} value={num} onChange={(n) => set(n, unit)} min={unit === 'fr' ? 1 : 0} max={MAX[unit]} step={STEP[unit]} unit={unit} ariaLabel={ui('العرض')} />}
      </div>
      <div role="radiogroup" aria-label={ui('وحدة العرض')} className="inline-flex rounded-lg border border-gray-300 p-0.5" dir="ltr">
        {[...units, 'auto'].map((u) => {
          const on = u === 'auto' ? auto : unit === u
          return (
            <button key={u} type="button" role="radio" aria-checked={on}
              title={{ fr: ui('حصة من المساحة'), '%': ui('نسبة'), px: ui('بكسل'), auto: ui('حسب المحتوى') }[u]}
              onClick={() => (u === 'auto' ? onChange('auto') : set(unit === u ? num : DEFAULT_NUM[u], u))}
              className={`rounded-md px-2 py-1 text-xs ${on ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>{u}</button>
          )
        })}
      </div>
    </div>
  )
}
