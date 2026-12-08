import { ui, UI_DIR, UI_LANG } from '../core/lib/ui-i18n.js'
import { createUsePuck } from '@puckeditor/core'
import { TOKEN_FIELDS, TOKEN_GROUPS } from '../core/schema/nodes.js'
import Field from '../core/components/fields/Field.jsx'
import { TEMPLATES } from '../core/schema/presets.js'
import { STORE_LANG } from '../core/lib/i18n.js'
import { paletteOf, contrast } from '../core/lib/palette.js'
import { sampleStore } from '../core/lib/sampleStore.js'
import { Lock } from 'lucide-react'

// ألوان تُشتق من الخلفية: تغيير الخلفية يمسح القيم القديمة فتُحسب من جديد
const DERIVED = ['surface', 'line', 'formBg', 'formText', 'fieldBg']

const usePuck = createUsePuck()

// تبويب «Design»: تصميم المتجر كله (الألوان · النصوص · الحواف · المسافات).
// القيم في root.props لبيانات Puck (فتتحدث المعاينة فوراً)، و convert.js يكتبها في site.tokens.
export default function DesignPanel({ onTemplate, history, onRestore, status, onRevert, onRestoreCopy }) {
  const origName = status?.basedOn ? (status.basedOn[`name_${UI_LANG}`] || status.basedOn.name_ar || status.basedOn.slug) : ui('الثيم الافتراضي')
  const props = usePuck((s) => s.appState.data.root?.props) || {}
  const dispatch = usePuck((s) => s.dispatch)
  const set = (key, value) => dispatch({
    type: 'setData',
    data: (prev) => ({ root: { ...prev.root, props: { ...(prev.root?.props || {}), ...(key === 'background' ? Object.fromEntries(DERIVED.map((k) => [k, ''])) : {}), [key]: value } } }),
  })
  const pal = paletteOf(props, sampleStore()?.design?.primaryColor, sampleStore()?.design?.secondaryColor)
  const ratio = contrast(pal.text, pal.background)

  return (
    <div dir={UI_DIR} className="mds-f space-y-5 px-3 pb-6 pt-2">
      {/* نسخة المتجر: هل يعرض متجرك تصميمك، ومن أي ثيم أُخذت النسخة */}
      {status && (status.active ? (
        <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-900">
          <p>{ui('متجرك يعرض تصميمك الآن (نسخة خاصة به).')} {ui('الثيم الأصلي:')} <bdi className="font-semibold">{origName}</bdi></p>
          <button type="button" className="rounded-lg border border-indigo-300 bg-white px-2.5 py-1 font-semibold text-indigo-700 hover:bg-indigo-100" onClick={() => { if (window.confirm(ui('الرجوع للثيم الأصلي؟ تصميمك يبقى محفوظاً هنا، ويعود متجرك لثيمه السابق.'))) onRevert() }}>{ui('الرجوع للثيم الأصلي')}</button>
        </div>
      ) : status.suspended ? (
        <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <p>{ui('تصميمك موقوف لأن ثيمه الأصلي لم يعد ضمن خطتك — وهو محفوظ، ويرجع تلقائياً عند تجديد الخطة.')}</p>
          {status.allowed && <button type="button" className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-800 hover:bg-amber-100" onClick={onRestoreCopy}>{ui('أعد تصميمك المحفوظ')}</button>}
        </div>
      ) : (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">{ui('متجرك يعرض ثيمه الحالي. عند أول «نشر» يأخذ متجرك نسخة من هذا التصميم، ويُحفظ ثيمك الحالي للرجوع إليه.')}</p>
      ))}
      {status && !status.allowed && !status.suspended && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">{ui('الثيم الأصلي لهذا التصميم غير مشمول في خطتك — يمكنك التعديل والحفظ، والنشر يحتاج خطة تشمله.')}</p>
      )}
      {/* لغة المتجر: نصوص القوالب والعناصر الجديدة تُكتب بها (لاحقاً تأتي من بيانات المتجر) */}
      <section aria-labelledby="dg-lang" className="space-y-2">
        <h3 id="dg-lang" className="text-sm font-semibold text-gray-900">{ui('لغة المتجر')}</h3>
        <select aria-labelledby="dg-lang" className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900" value={STORE_LANG}
          onChange={(e) => { if (!window.confirm(ui('تغيير اللغة يعيد تحميل المحرر — انشر (Publish) تعديلاتك أولاً وإلا ضاعت. متابعة؟'))) return; const u = new URL(window.location.href); u.searchParams.set('lang', e.target.value); window.location.href = u.toString() }}>
          <option value="ar">{ui('العربية')}</option>
          <option value="fr">Français</option>
          <option value="en">English</option>
        </select>
        <p className="text-[11px] text-gray-500">{ui('نصوص القوالب والعناصر الجديدة تُكتب بهذه اللغة، والنصوص الموجودة تُترجم عند التبديل.')}</p>
      </section>
      {/* القالب: يستبدل تصميم المتجر كله (الرئيسية، الشريط، الفوتر، الألوان والخطوط) */}
      <section aria-labelledby="dg-tpl" className="space-y-2">
        <h3 id="dg-tpl" className="text-sm font-semibold text-gray-900">{ui('القالب')}</h3>
        <div className="grid grid-cols-2 gap-2">
          {TEMPLATES.map((t) => (
            <button key={t.id} type="button"
              onClick={() => { if (window.confirm(ui('تطبيق قالب «{x}»؟ يستبدل كل صفحات المتجر والشريط العلوي والفوتر والألوان (صفحاتك الإضافية تبقى).', { x: ui(t.label) }))) onTemplate(t.id) }}
              className="rounded-lg border border-gray-200 bg-white px-2 py-2.5 text-sm text-gray-800 hover:border-indigo-600 hover:bg-indigo-50">{ui(t.label)}</button>
          ))}
        </div>
      </section>
      <p className="text-[11px] text-gray-500">{ui('تصميم المتجر كله — يظهر في كل الصفحات. الحقل الفارغ = افتراضي الثيم.')}</p>
      {TOKEN_GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={`dg-${g.id}`} className="space-y-3">
          <h3 id={`dg-${g.id}`} className="text-sm font-semibold text-gray-900">{ui(g.label)}</h3>
          {TOKEN_FIELDS.filter((f) => f.group === g.id && !f.hidden && !f.locked).map((f) => (
            <Field key={f.key} field={f} value={props[f.key] ?? ''} onChange={(v) => set(f.key, v)} />
          ))}
          {g.id === TOKEN_FIELDS.find((f) => f.key === 'text')?.group && ratio < 4.5 && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">{ui('النص غير واضح على الخلفية (تباين {x} من 4.5 المطلوبة) — اختر نصاً أغمق أو خلفية أفتح. النشر ممنوع حتى يتضح.', { x: Math.round(ratio * 10) / 10 })}</p>
          )}
          {TOKEN_FIELDS.some((f) => f.group === g.id && f.locked) && (
            <fieldset disabled className="space-y-3 opacity-60">
              <legend className="flex items-center gap-1 text-[11px] text-gray-500"><Lock size={12} aria-hidden="true" />{ui('جزء من هوية الثيم — يتغير بتغيير القالب')}</legend>
              {TOKEN_FIELDS.filter((f) => f.group === g.id && f.locked).map((f) => (
                <Field key={f.key} field={f} value={props[f.key] ?? ''} onChange={() => {}} />
              ))}
            </fieldset>
          )}
        </section>
      ))}
      {/* سجل النسخ المنشورة (آخر 10) — الاسترجاع يفتحها في المحرر، و«نشر» يظهرها للزبائن */}
      {Array.isArray(history) && (
        <section aria-labelledby="dg-history" className="space-y-2">
          <h3 id="dg-history" className="text-sm font-semibold text-gray-900">{ui('سجل النسخ')}</h3>
          {history.length === 0 ? <p className="text-[11px] text-gray-500">{ui('لا نسخ منشورة بعد — كل «نشر» يحفظ نسخة هنا.')}</p> : (
            <ul className="space-y-1">
              {history.map((h) => (
                <li key={h.id} className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700">
                  <span dir="ltr">{new Date(h.savedAt).toLocaleString(UI_LANG === 'ar' ? 'ar-DZ' : UI_LANG === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })}</span>
                  <button type="button" className="rounded-lg px-2 py-1 font-semibold text-indigo-700 hover:bg-indigo-50" onClick={() => { if (window.confirm(ui('استرجاع هذه النسخة؟ يستبدل ما في المحرر الآن (المنشور لا يتغيّر حتى تضغط «نشر»).'))) onRestore(h.id) }}>{ui('استرجاع')}</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
