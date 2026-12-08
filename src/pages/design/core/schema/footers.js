// «تصاميم الفوتر». الفوتر حاوية (ظاهرة في كل الصفحات): settings تخطيطه، و children أجزاؤه وعناصره
// (النبذة، قوائم الروابط، معلومات التواصل، حقوق النشر…). {{store.name}} و {{store.about}} من بيانات المتجر.
import { createNode as n } from './nodes'

const LEGAL = [{ label: 'سياسة الخصوصية', href: '/privacy' }, { label: 'الشروط', href: '/terms' }, { label: 'ملفات الارتباط', href: '/cookies' }]
const QUICK = [{ label: 'الرئيسية', href: '/' }, { label: 'السلة', href: '/cart' }, { label: 'اتصل بنا', href: '/contact' }]
const col = (w, children, settings = {}) => n('container', { w, padX: 0, padY: 0, gap: 10, ...settings }, children)
const about = (o = {}) => [
  n('heading', { text: '{{store.name}}', tag: 'h3', size: 'md', align: o.align || 'start' }),
  n('text', { text: o.about || '{{store.about}}', size: 'sm', align: o.align || 'start' }),
]

export const FOOTER_PRESETS = [
  {
    id: 'columns', label: 'أعمدة', hint: 'النبذة (1.6fr) · روابط · قوانين · تواصل',
    build: (o = {}) => ({
      settings: { direction: 'column', gap: 20, padX: 20, padY: 48, alignX: 'stretch' },
      children: [
        n('container', { direction: 'row', stackMobile: true, gap: 32, padX: 0, padY: 0, alignY: 'start' }, [
          col('1.6fr', about(o)),
          col('1fr', [n('linkList', { title: o.linksTitle || 'روابط سريعة', links: o.links || QUICK })]),
          col('1fr', [n('linkList', { title: o.legalTitle || 'قوانين', links: o.legal || LEGAL })]),
          col('1fr', [n('contact')]),
        ]),
        n('divider'),
        n('copyright'),
      ],
    }),
  },
  {
    id: 'simple', label: 'بسيط', hint: 'النبذة والتواصل، وحقوق النشر',
    build: (o = {}) => ({
      settings: { direction: 'column', gap: 16, padX: 20, padY: 32, alignX: 'stretch' },
      children: [
        n('container', { direction: 'row', stackMobile: true, gap: 24, padX: 0, padY: 0, alignX: 'between', alignY: 'start' }, [col('1fr', about(o)), col('auto', [n('contact')])]),
        n('copyright'),
      ],
    }),
  },
  {
    id: 'centered', label: 'في الوسط', hint: 'كل شيء في الوسط',
    build: (o = {}) => ({
      settings: { direction: 'column', gap: 14, padX: 20, padY: 40, alignX: 'center' },
      children: [...about({ ...o, align: 'center' }), n('contact', { title: '' }), n('copyright')],
    }),
  },
  // ── تصاميم جديدة (مستوحاة من HyperUI و Oxbow UI — MIT — ومن ثيماتنا) ──
  {
    id: 'cta', label: 'بطاقة دعوة + أعمدة', hint: 'بطاقة ملوّنة «اكتشف منتجاتنا» مع زر، ثم الأعمدة',
    build: (o = {}) => ({
      settings: { direction: 'column', gap: 28, padX: 20, padY: 48, alignX: 'stretch' },
      children: [
        n('container', { direction: 'row', stackMobile: true, gap: 16, padX: 32, padY: 28, radius: 18, fill: 'primary', alignX: 'between', alignY: 'center' }, [
          col('1fr', [n('heading', { text: 'اكتشف منتجاتنا الجديدة', tag: 'h3', size: 'md' }), n('text', { text: 'توصيل لكل الولايات — الدفع عند الاستلام', size: 'sm' })], { gap: 4 }),
          col('auto', [n('button', { text: 'تسوق الآن', link: '/#products', style: 'solid' })]),
        ]),
        n('container', { direction: 'row', stackMobile: true, gap: 32, padX: 0, padY: 0, alignY: 'start' }, [
          col('1.6fr', [...about(o), n('social', { style: 'circle' })]),
          col('1fr', [n('linkList', { title: o.linksTitle || 'روابط سريعة', links: o.links || QUICK })]),
          col('1fr', [n('linkList', { title: o.legalTitle || 'قوانين', links: o.legal || LEGAL })]),
          col('1fr', [n('contact')]),
        ]),
        n('divider'),
        n('copyright'),
      ],
    }),
  },
  {
    id: 'compact', label: 'سطر مضغوط', hint: 'الشعار · الروابط · التواصل الاجتماعي، وتحتها الحقوق · القوانين',
    build: () => ({
      settings: { direction: 'column', gap: 16, padX: 20, padY: 28, alignX: 'stretch' },
      children: [
        n('container', { direction: 'row', stackMobile: true, gap: 20, padX: 0, padY: 0, alignX: 'between', alignY: 'center' }, [
          col('auto', [n('heading', { text: '{{store.name}}', tag: 'h3', size: 'md' })]),
          col('1fr', [n('linkList', { layout: 'inline', title: '', links: QUICK })], { alignX: 'center' }),
          col('auto', [n('social', { style: 'plain' })]),
        ]),
        n('divider'),
        n('container', { direction: 'row', stackMobile: true, gap: 12, padX: 0, padY: 0, alignX: 'between', alignY: 'center' }, [
          col('auto', [n('copyright', { align: 'start' })]),
          col('auto', [n('linkList', { layout: 'inline', title: '', links: LEGAL })]),
        ]),
      ],
    }),
  },
  {
    id: 'business', label: 'معلومات النشاط', hint: 'العنوان وأوقات العمل والتواصل بجانب الروابط — للمحلات',
    build: (o = {}) => ({
      settings: { direction: 'column', gap: 20, padX: 20, padY: 48, alignX: 'stretch' },
      children: [
        n('container', { direction: 'row', stackMobile: true, gap: 32, padX: 0, padY: 0, alignY: 'start' }, [
          col('1.4fr', [
            n('heading', { text: '{{store.name}}', tag: 'h3', size: 'md' }),
            n('contact', { title: '', showWhatsapp: false }),
            n('heading', { text: 'أوقات العمل', tag: 'h4', size: 'sm' }),
            n('text', { text: 'من السبت إلى الخميس، 9:00 — 18:00', size: 'sm' }),
          ]),
          col('1fr', [n('linkList', { title: o.linksTitle || 'روابط سريعة', links: o.links || QUICK })]),
          col('1fr', [n('linkList', { title: o.legalTitle || 'قوانين', links: o.legal || LEGAL })]),
        ]),
        n('divider'),
        n('container', { direction: 'row', stackMobile: true, gap: 12, padX: 0, padY: 0, alignX: 'between', alignY: 'center' }, [col('auto', [n('copyright', { align: 'start' })]), col('auto', [n('social', { style: 'plain' })])]),
      ],
    }),
  },
  {
    id: 'floating', label: 'بطاقة عائمة', hint: 'صندوق مستدير منفصل عن حواف الصفحة',
    build: () => ({
      settings: { direction: 'column', gap: 0, padX: 20, padY: 32, alignX: 'stretch', bg: '' },
      children: [
        n('container', { direction: 'column', gap: 16, padX: 28, padY: 24, radius: 20, borderW: 1, borderColor: '', alignX: 'stretch' }, [
          n('container', { direction: 'row', stackMobile: true, gap: 20, padX: 0, padY: 0, alignX: 'between', alignY: 'center' }, [
            col('auto', [n('heading', { text: '{{store.name}}', tag: 'h3', size: 'md' })]),
            col('1fr', [n('linkList', { layout: 'inline', title: '', links: QUICK })], { alignX: 'center' }),
            col('auto', [n('social', { style: 'circle' })]),
          ]),
          n('copyright'),
        ]),
      ],
    }),
  },
  {
    id: 'bigname', label: 'اسم المتجر الضخم', hint: 'اسم المتجر بخط ضخم في شريط عريض، ثم الأعمدة',
    build: (o = {}) => ({
      settings: { direction: 'column', gap: 28, padX: 20, padY: 40, alignX: 'stretch' },
      children: [
        n('heading', { text: '{{store.name}}', tag: 'h2', size: 'xxl' }),
        n('divider'),
        n('container', { direction: 'row', stackMobile: true, gap: 32, padX: 0, padY: 0, alignY: 'start' }, [
          col('1.6fr', [n('text', { text: o.about || '{{store.about}}', size: 'sm' }), n('social', { style: 'plain' })]),
          col('1fr', [n('linkList', { title: o.linksTitle || 'روابط سريعة', links: o.links || QUICK })]),
          col('1fr', [n('linkList', { title: o.legalTitle || 'قوانين', links: o.legal || LEGAL })]),
          col('1fr', [n('contact')]),
        ]),
        n('copyright'),
      ],
    }),
  },
  {
    id: 'marquee', label: 'شريط متحرك + أعمدة', hint: 'نص متحرك بلون المتجر فوق الفوتر، ثم الأعمدة',
    build: (o = {}) => ({
      // الفوتر بعرض الشاشة (الشريط المتحرك من حافة لحافة)، والأعمدة داخل عرض الموقع
      settings: { direction: 'column', gap: 28, padX: 0, padY: 0, alignX: 'stretch', width: 'full' },
      children: [
        n('container', { padX: 0, padY: 12, gap: 0, fill: 'primary' }, [n('marquee', { text: 'توصيل لكل الولايات — الدفع عند الاستلام', size: 'md' })]),
        n('container', { direction: 'row', stackMobile: false, padX: 20, padY: 24, alignX: 'center' }, [n('container', { w: '1200px', direction: 'column', gap: 20, padX: 0, padY: 0, alignX: 'stretch' }, [
          n('container', { direction: 'row', stackMobile: true, gap: 32, padX: 0, padY: 0, alignY: 'start' }, [
            col('1.6fr', about(o)),
            col('1fr', [n('linkList', { title: o.linksTitle || 'روابط سريعة', links: o.links || QUICK })]),
            col('1fr', [n('linkList', { title: o.legalTitle || 'قوانين', links: o.legal || LEGAL })]),
            col('1fr', [n('contact')]),
          ]),
          n('divider'),
          n('copyright'),
        ])]),
      ],
    }),
  },
  {
    id: 'available', label: 'أعمدة + بطاقة «نرد خلال 24 ساعة»', hint: 'الأعمدة، وبطاقة مميزة في عمود التواصل',
    build: (o = {}) => ({
      settings: { direction: 'column', gap: 20, padX: 20, padY: 48, alignX: 'stretch' },
      children: [
        n('container', { direction: 'row', stackMobile: true, gap: 32, padX: 0, padY: 0, alignY: 'start' }, [
          col('1.6fr', [...about(o), n('social', { style: 'circle' })]),
          col('1fr', [n('linkList', { title: o.linksTitle || 'روابط سريعة', links: o.links || QUICK })]),
          col('1fr', [n('linkList', { title: o.legalTitle || 'قوانين', links: o.legal || LEGAL })]),
          col('1fr', [
            n('contact'),
            n('container', { padX: 16, padY: 14, gap: 4, radius: 14, borderW: 1, borderColor: '' }, [
              n('heading', { text: 'متاحون الآن', tag: 'h4', size: 'sm' }),
              n('text', { text: 'نرد عليك خلال 24 ساعة', size: 'sm' }),
            ]),
          ]),
        ]),
        n('divider'),
        n('copyright'),
      ],
    }),
  },
  {
    id: 'minimal', label: 'بسيط جداً', hint: 'سطر واحد: الحقوق · القوانين · العودة للأعلى',
    build: () => ({
      settings: { direction: 'row', stackMobile: true, gap: 16, padX: 20, padY: 20, alignX: 'between', alignY: 'center' },
      children: [
        col('auto', [n('copyright', { align: 'start' })]),
        n('container', { direction: 'row', stackMobile: false, w: 'auto', gap: 20, padX: 0, padY: 0, alignY: 'center' }, [
          n('linkList', { layout: 'inline', title: '', links: LEGAL }),
          n('button', { text: 'العودة للأعلى ↑', link: '#', style: 'link' }),
        ]),
      ],
    }),
  },
]

export const buildFooter = (id = 'columns', o) => (FOOTER_PRESETS.find((p) => p.id === id) ?? FOOTER_PRESETS[0]).build(o)

// فوتر بالصيغة القديمة (layout/about/links/legal/titles) ← { settings, children }
export function normalizeFooter(footer = {}) {
  const st = footer.settings || {}
  if (Array.isArray(footer.children) && footer.children.length) return { settings: st, children: footer.children }
  const o = {
    about: typeof st.about === 'string' && st.about.trim() ? st.about.trim() : '',
    links: Array.isArray(st.links) && st.links.length ? st.links : undefined,
    legal: Array.isArray(st.legal) && st.legal.length ? st.legal : undefined,
    linksTitle: st.linksTitle || '', legalTitle: st.legalTitle || '',
  }
  const built = buildFooter(st.layout || 'columns', o)
  const { layout, about: _a, links: _l, legal: _g, linksTitle: _lt, legalTitle: _gt, ...rest } = st
  return { settings: { ...rest, ...built.settings }, children: built.children }
}
