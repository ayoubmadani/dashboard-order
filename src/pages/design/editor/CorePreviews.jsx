// معاينة تقريبية لمحتوى الأجزاء الثابتة في صفحات المتجر (السلة، الشكر، التواصل…) ببيانات مثال وبلغة المتجر.
// الثيم يرسم المحتوى الحقيقي — هنا فقط ليرى التاجر شكل الصفحة وهو يضيف أقساماً حولها.
import { Check, CircleCheck, Mail, MapPin, Package, Phone, ShoppingCart, X } from 'lucide-react'
import { tr } from '../core/lib/i18n.js'

// الصفحة الحالية في المحرر (عنوان الصفحة القانونية حسبها)
let currentPage = 'privacy'
export const setPreviewPage = (p) => { currentPage = p }
const LEGAL = { privacy: 'سياسة الخصوصية', terms: 'الشروط', cookies: 'ملفات الارتباط' }

const card = { border: '1px solid color-mix(in srgb, currentColor 14%, transparent)', borderRadius: 14, padding: 16, background: 'color-mix(in srgb, currentColor 3%, transparent)' }
const input = (label) => (
  <div style={{ display: 'grid', gap: 4 }}>
    <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.75 }}>{tr(label)}</span>
    <div style={{ height: 34, borderRadius: 9, border: '1px solid color-mix(in srgb, currentColor 18%, transparent)' }} />
  </div>
)
const btn = (text) => <div style={{ background: 'var(--acc, #4f46e5)', color: '#fff', borderRadius: 10, padding: '10px 12px', textAlign: 'center', fontWeight: 800, fontSize: 13 }}>{tr(text)}</div>
const title = (text) => <h2 style={{ margin: '0 0 18px', fontSize: 24, fontWeight: 800, textAlign: 'center' }}>{tr(text)}</h2>
const wrap = (children, max = 1000) => <div style={{ maxWidth: max, margin: '0 auto', padding: '28px 20px 40px' }}>{children}</div>
const row = (icon, label, value) => (
  <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 0' }}>
    <span style={{ color: 'var(--acc, #4f46e5)', display: 'flex' }}>{icon}</span>
    <span style={{ display: 'grid' }}><small style={{ fontSize: 11, opacity: 0.6 }}>{tr(label)}</small><b style={{ fontSize: 13 }} dir="ltr">{value}</b></span>
  </div>
)
const form = (submit) => <div style={{ ...card, display: 'grid', gap: 10 }}>{input('الاسم الكامل')}{input('رقم الهاتف')}<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{input('الولاية')}{input('البلدية')}</div>{btn(submit)}</div>

export const CORE_PREVIEW = {
  orderSummary: (p) => (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ ...card, display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span style={{ opacity: 0.7 }}>{tr('منتج')}</span><b>{tr('منتج')} 1</b></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span>{tr('المجموع')}</span><b style={{ color: 'var(--acc, #4f46e5)' }} dir="ltr">2,500 DZD</b></div>
      </div>
      {p.showSteps !== false && <div style={{ ...card, display: 'grid', gap: 10, fontSize: 13 }}>{['تم استلام الطلب', 'التأكيد', 'التحضير', 'التوصيل'].map((s, i) => <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={{ width: 26, height: 26, borderRadius: '50%', background: i === 0 ? '#10b981' : 'color-mix(in srgb, currentColor 10%, transparent)', color: '#fff', display: 'grid', placeItems: 'center' }}>{i === 0 && <Check size={14} />}</span><b style={{ opacity: i === 0 ? 1 : 0.6 }}>{tr(s)}</b></div>)}</div>}
    </div>
  ),
  contactForm: () => (
    <div style={{ ...card, display: 'grid', gap: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{input('الاسم الكامل')}{input('رقم الهاتف')}</div>
      {input('البريد')}
      <div style={{ display: 'grid', gap: 4 }}><span style={{ fontSize: 11, fontWeight: 700, opacity: 0.75 }}>{tr('رسالتك')}</span><div style={{ height: 90, borderRadius: 9, border: '1px solid color-mix(in srgb, currentColor 18%, transparent)' }} /></div>
      {btn('إرسال')}
    </div>
  ),
  cartMain: (p) => wrap(<>
    {p.showTitle !== false && title('سلة المشتريات')}
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)', gap: 18 }}>
      <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
        {[1, 2].map((i) => (
          <div key={i} style={{ ...card, display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: 10, background: 'color-mix(in srgb, currentColor 8%, transparent)', display: 'grid', placeItems: 'center' }}><Package size={20} opacity={0.5} /></div>
            <div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>{tr('منتج')} {i}</b><div style={{ color: 'var(--acc, #4f46e5)', fontWeight: 800, fontSize: 13 }} dir="ltr">{i === 1 ? '2,500' : '4,800'} DZD</div></div>
          </div>
        ))}
        <div style={{ ...card, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 14 }}><span>{tr('المجموع الفرعي')}</span><span dir="ltr">7,300 DZD</span></div>
      </div>
      {form('تأكيد الطلب')}
    </div>
  </>),

  successMain: () => wrap(<div style={{ textAlign: 'center', display: 'grid', gap: 12, justifyItems: 'center' }}>
    <span style={{ width: 64, height: 64, borderRadius: '50%', background: '#10b981', color: '#fff', display: 'grid', placeItems: 'center' }}><CircleCheck size={34} /></span>
    <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>{tr('تم تأكيد طلبك!')}</h2>
    <p style={{ margin: 0, opacity: 0.7, fontSize: 14 }}>{tr('شكراً لثقتك، سنتصل بك قريباً لتأكيد التوصيل.')}</p>
    <div style={{ ...card, width: '100%', maxWidth: 420, display: 'grid', gap: 8, textAlign: 'start' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span style={{ opacity: 0.7 }}>{tr('منتج')}</span><b>{tr('منتج')} 1</b></div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span>{tr('المجموع')}</span><b style={{ color: 'var(--acc, #4f46e5)' }} dir="ltr">2,500 DZD</b></div>
    </div>
    <div style={{ width: '100%', maxWidth: 420 }}>{btn('العودة إلى المتجر')}</div>
  </div>, 640),

  bundleMain: () => wrap(<div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 18 }}>
    <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
      <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{tr('الطقم')}</h2>
      {[1, 2].map((i) => <div key={i} style={{ ...card, display: 'flex', gap: 10, alignItems: 'center' }}><Package size={18} opacity={0.5} /><b style={{ fontSize: 13 }}>{tr('منتج')} {i}</b></div>)}
      <b style={{ color: 'var(--acc, #4f46e5)', fontSize: 20 }} dir="ltr">6,900 DZD</b>
    </div>
    {form('اطلب الآن')}
  </div>),

  contactMain: (p) => wrap(<>
    {p.showTitle !== false && title('تواصل معنا')}
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.5fr)', gap: 18 }}>
      <div style={card}>
        {row(<Phone size={16} />, 'الهاتف', '0550 12 34 56')}
        {row(<Mail size={16} />, 'البريد', 'demo@mdstore.top')}
        {row(<MapPin size={16} />, 'العنوان', 'Alger')}
      </div>
      <div style={{ ...card, display: 'grid', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>{input('الاسم الكامل')}{input('رقم الهاتف')}</div>
        {input('البريد')}
        <div style={{ display: 'grid', gap: 4 }}><span style={{ fontSize: 11, fontWeight: 700, opacity: 0.75 }}>{tr('رسالتك')}</span><div style={{ height: 80, borderRadius: 9, border: '1px solid color-mix(in srgb, currentColor 18%, transparent)' }} /></div>
        {btn('إرسال')}
      </div>
    </div>
  </>),

  legalMain: (p) => wrap(<>
    {p.showTitle !== false && title(LEGAL[currentPage] || 'سياسة الخصوصية')}
    <div style={{ ...card, display: 'grid', gap: 4 }}>
      {[['البيانات التي نجمعها', 'نجمع فقط المعلومات الضرورية لمعالجة طلبك: الاسم والهاتف والعنوان.'], ['حماية البيانات', 'بياناتك تُستعمل فقط لمعالجة طلباتك والتواصل معك.'], ['مشاركة البيانات', 'لا نبيع بياناتك، ونشاركها فقط مع شركة التوصيل.']].map(([h, t], i) => (
        <div key={i} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: i < 2 ? '1px solid color-mix(in srgb, currentColor 10%, transparent)' : 'none' }}>
          <span style={{ width: 4, borderRadius: 4, background: 'var(--acc, #4f46e5)' }} />
          <div><b style={{ fontSize: 14 }}>{tr(h)}</b><p style={{ margin: '4px 0 0', fontSize: 13, opacity: 0.7 }}>{tr(t)}</p></div>
        </div>
      ))}
    </div>
  </>, 820),

  confirmMain: () => wrap(<div style={{ ...card, textAlign: 'center', display: 'grid', gap: 12 }}>
    <ShoppingCart size={30} style={{ margin: '0 auto', color: 'var(--acc, #4f46e5)' }} />
    <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{tr('هل تؤكد طلبك؟')}</h2>
    <p style={{ margin: 0, opacity: 0.7, fontSize: 13 }}>{tr('منتج')} 1 · <span dir="ltr">2,500 DZD</span></p>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
      <div style={{ background: '#10b981', color: '#fff', borderRadius: 10, padding: 10, fontWeight: 800, fontSize: 13, display: 'flex', gap: 6, justifyContent: 'center', alignItems: 'center' }}><Check size={15} />{tr('تأكيد الطلب')}</div>
      <div style={{ border: '1.5px solid #ef4444', color: '#ef4444', borderRadius: 10, padding: 10, fontWeight: 800, fontSize: 13, display: 'flex', gap: 6, justifyContent: 'center', alignItems: 'center' }}><X size={15} />{tr('إلغاء الطلب')}</div>
    </div>
  </div>, 460),
}
