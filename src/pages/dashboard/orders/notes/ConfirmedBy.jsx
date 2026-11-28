import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { BadgeCheck, Loader2, X } from 'lucide-react';
import { baseURL } from '../../../../constents/const.';
import { getAccessToken } from '../../../../services/access-token';

// «من أكّد الطلب» (orders.confirmedVia/confirmedByName من الـ API) — آخر من أكّد
export const VIA_KEYS = ['sms', 'merchant', 'team', 'agent', 'sheet', 'admin', 'unknown'];
const COLORS = {
  sms: '#f97316', merchant: '#4f46e5', team: '#0891b2', agent: '#9333ea',
  sheet: '#16a34a', admin: '#64748b', support: '#64748b', system: '#64748b', unknown: '#9ca3af',
};
const CONFIRMED_OR_LATER = new Set(['confirmed', 'shipping', 'delivered', 'returned']);
const NAMED = new Set(['merchant', 'team', 'agent']);

const viaOf = (order) => (CONFIRMED_OR_LATER.has(order?.status) ? order?.confirmedVia || 'unknown' : null);

/** النص: «أحمد (الفريق)» أو «الزبون عبر SMS» */
export function confirmedByText(t, via, name) {
  const label = t(`confirmed_by.via.${via}`, via);
  return NAMED.has(via) && name ? `${name} (${label})` : label;
}

/** شارة صغيرة على سطر الطلب في القائمة */
export function ConfirmedByBadge({ order }) {
  const { t } = useTranslation('translation', { keyPrefix: 'orders' });
  const via = viaOf(order);
  if (!via || via === 'unknown') return null;
  const text = confirmedByText(t, via, order.confirmedByName);
  return (
    <span title={`${t('confirmed_by.title')}: ${text}`}
      className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-black text-white" style={{ backgroundColor: COLORS[via] ?? COLORS.unknown }}>
      <BadgeCheck size={9} />{t(`confirmed_by.short.${via}`, via)}
    </span>
  );
}

/** سطر في صفحة الطلب: «أكّده: …» مع التاريخ */
export function ConfirmedByLine({ order }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'orders' });
  const via = viaOf(order);
  if (!via) return null;
  const when = order.confirmedAt
    ? new Date(order.confirmedAt).toLocaleString(i18n.language === 'ar' ? 'ar-DZ' : i18n.language, { dateStyle: 'short', timeStyle: 'short' })
    : null;
  return (
    <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-gray-500 dark:text-zinc-400">
      <BadgeCheck size={14} style={{ color: COLORS[via] ?? COLORS.unknown }} />
      <span>{t('confirmed_by.title')}:</span>
      <b className="text-gray-800 dark:text-zinc-100">{confirmedByText(t, via, order.confirmedByName)}</b>
      {when && <span dir="ltr" className="text-gray-400">{when}</span>}
    </p>
  );
}

/** قائمة الفلتر */
export function ConfirmedBySelect({ value, onChange }) {
  const { t } = useTranslation('translation', { keyPrefix: 'orders' });
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 text-xs font-bold rounded-xl bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-300 outline-none dark:[color-scheme:dark]">
      <option value="">{t('confirmed_by.all')}</option>
      {VIA_KEYS.map((k) => <option key={k} value={k}>{t(`confirmed_by.via.${k}`, k)}</option>)}
    </select>
  );
}

/** نافذة: من أكّد الطلبات (حسب تاريخ التأكيد) ونسبة التوصيل لكل مصدر/شخص */
export function ConfirmedByModal({ storeId, onClose, onPick }) {
  const { t } = useTranslation('translation', { keyPrefix: 'orders' });
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  useEffect(() => {
    setData(null);
    axios.get(`${baseURL}/orders/confirm-sources/${storeId}`, { params: { days }, headers: { Authorization: `Bearer ${getAccessToken()}` } })
      .then((r) => setData(r.data?.rows ?? [])).catch(() => setData([]));
  }, [storeId, days]);

  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 sm:p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-2xl w-full sm:max-w-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-bold text-gray-900 dark:text-white">{t('confirmed_by.stats_title')}</p>
            <p className="text-xs text-gray-500">{t('confirmed_by.stats_hint')}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-gray-400"><X size={18} /></button>
        </div>
        <div className="flex gap-1 p-1 bg-gray-100 dark:bg-zinc-800 rounded-xl w-fit">
          {[7, 30, 90].map((d) => (
            <button key={d} type="button" onClick={() => setDays(d)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg ${days === d ? 'bg-white dark:bg-zinc-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'}`}>
              {t('sources.days', { n: d })}
            </button>
          ))}
        </div>
        {!data ? <div className="flex justify-center py-8"><Loader2 className="animate-spin text-gray-400" /></div>
          : !data.length ? <p className="text-center text-sm text-gray-400 py-8">{t('confirmed_by.empty')}</p>
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[11px] text-gray-500">
                    {['who', 'confirmed', 'delivered', 'returned', 'in_progress', 'rate'].map((h) => <th key={h} className="py-2 px-2 text-start font-semibold">{t(`confirmed_by.h_${h}`)}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                  {data.map((r) => (
                    <tr key={`${r.via}|${r.name ?? ''}`} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-800/50" onClick={() => onPick?.(r.via)}>
                      <td className="py-2.5 px-2">
                        <span className="inline-flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[r.via] ?? COLORS.unknown }} />
                          {confirmedByText(t, r.via, r.name)}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 font-bold tabular-nums">{r.confirmed}</td>
                      <td className="py-2.5 px-2 tabular-nums text-emerald-600">{r.delivered}</td>
                      <td className="py-2.5 px-2 tabular-nums text-rose-600">{r.returned}</td>
                      <td className="py-2.5 px-2 tabular-nums text-gray-500">{r.inProgress}</td>
                      <td className="py-2.5 px-2 tabular-nums font-bold">{r.deliveryRate == null ? '—' : `${r.deliveryRate}%`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-[11px] text-gray-400 mt-3">{t('confirmed_by.rate_tip')}</p>
            </div>
          )}
      </div>
    </div>
  );
}

/**
 * قائمة تبويب «مؤكد»: تنزل عند مرور الفأرة (أو اللمس في الهاتف) — من أكّد + العدد.
 * موضعها ثابت (fixed) من مكان الزر لأن شريط التبويبات overflow-x يقصّ ما ينزل منه.
 * rect = getBoundingClientRect للزر؛ params = { isDigital, channel } نفس فلاتر القائمة
 */
export function ConfirmedViaMenu({ storeId, rect, params, value, onPick, onClose, onHover }) {
  const { t } = useTranslation('translation', { keyPrefix: 'orders' });
  const [counts, setCounts] = useState(null);
  useEffect(() => {
    axios.get(`${baseURL}/orders/confirmed-counts/${storeId}`, { params, headers: { Authorization: `Bearer ${getAccessToken()}` } })
      .then((r) => setCounts(r.data || {})).catch(() => setCounts({}));
  }, [storeId, params?.isDigital, params?.channel]);
  useEffect(() => {
    const close = (e) => { if (!e.target.closest?.('[data-via-menu]')) onClose(); };
    const onScroll = () => onClose();
    document.addEventListener('pointerdown', close);
    window.addEventListener('scroll', onScroll, true);
    return () => { document.removeEventListener('pointerdown', close); window.removeEventListener('scroll', onScroll, true); };
  }, [onClose]);

  const total = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : null;
  const rtl = document.dir === 'rtl' || document.documentElement.dir === 'rtl';
  const style = { top: rect.bottom + 6, ...(rtl ? { right: Math.max(8, window.innerWidth - rect.right) } : { left: Math.max(8, rect.left) }) };
  const item = (key, label, n) => (
    <button key={key || 'all'} type="button" onClick={() => onPick(key)}
      className={`w-full flex items-center justify-between gap-4 px-3 py-2 rounded-lg text-xs font-bold text-start ${value === key ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' : 'text-gray-700 dark:text-zinc-200 hover:bg-gray-50 dark:hover:bg-zinc-800'}`}>
      <span className="inline-flex items-center gap-2">
        {key && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[key] ?? COLORS.unknown }} />}{label}
      </span>
      <span className="tabular-nums text-gray-400">{n ?? ''}</span>
    </button>
  );

  return (
    <div data-via-menu onMouseEnter={() => onHover(true)} onMouseLeave={() => onHover(false)} style={style}
      className="fixed z-[80] w-56 p-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 shadow-xl">
      <p className="px-3 pt-1 pb-1.5 text-[10px] font-semibold text-gray-400">{t('confirmed_by.title')}</p>
      {item('', t('confirmed_by.all'), total)}
      {VIA_KEYS.map((k) => (counts && !counts[k] && value !== k ? null : item(k, t(`confirmed_by.via.${k}`, k), counts?.[k])))}
      {!counts && <div className="flex justify-center py-2"><Loader2 size={14} className="animate-spin text-gray-400" /></div>}
    </div>
  );
}
