import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, BarChart3, CheckCircle2, Loader2, Unlink } from 'lucide-react';
import axios from 'axios';
import { baseURL } from '../../../../constents/const.';
import { getAccessToken } from '../../../../services/access-token';

// Google Analytics: ربط حساب Google مرة واحدة (قراءة فقط) ← خاصية GA4 لكل متجر ← التقارير في صفحة الإحصائيات
const GaMark = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="15" y="2" width="6" height="20" rx="3" fill="#F9AB00" />
    <rect x="8" y="9" width="6" height="13" rx="3" fill="#E37400" />
    <circle cx="4.5" cy="18.5" r="3" fill="#E37400" />
  </svg>
);

export default function GoogleAnalyticsTab() {
  const { t } = useTranslation('translation', { keyPrefix: 'settings' });
  const headers = { Authorization: `Bearer ${getAccessToken()}` };
  const [params, setParams] = useSearchParams();

  const [data, setData] = useState(null);
  const [properties, setProperties] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null); // 'connect' | 'disconnect' | storeId
  const [notice, setNotice] = useState(null);

  const errorText = (err) => {
    const m = err?.response?.data?.message;
    return Array.isArray(m) ? m.join('\n') : m || err?.message;
  };

  const load = async () => {
    try {
      const res = await axios.get(`${baseURL}/google-analytics`, { headers });
      setData(res.data);
      if (res.data.account?.status === 'active') {
        axios.get(`${baseURL}/google-analytics/properties`, { headers })
          .then((r) => setProperties(r.data))
          .catch((err) => { setProperties([]); setNotice({ type: 'error', text: errorText(err) }); });
      }
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err) });
    } finally {
      setLoading(false);
    }
  };

  // عائد من Google: ?ga=connected | ?ga=error&reason=…
  useEffect(() => {
    const ga = params.get('ga');
    if (ga === 'connected') setNotice({ type: 'ok', text: t('ga_ok_connected') });
    else if (ga === 'error') {
      const reason = params.get('reason');
      setNotice({ type: 'error', text: t(['denied', 'scope', 'state'].includes(reason) ? `ga_err_${reason}` : 'ga_err_google') });
    }
    if (ga) setParams({}, { replace: true });
    load();
  }, []);

  const run = async (key, fn) => {
    setBusy(key);
    setNotice(null);
    try {
      await fn();
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err) });
    } finally {
      setBusy(null);
    }
  };

  const connect = () => run('connect', async () => {
    const res = await axios.get(`${baseURL}/google-analytics/connect-url`, { headers });
    window.location.href = res.data.url;
  });

  const disconnect = () => {
    if (!window.confirm(t('ga_disconnect_confirm'))) return;
    run('disconnect', async () => {
      await axios.delete(`${baseURL}/google-analytics/account`, { headers });
      setProperties(null);
      await load();
    });
  };

  const choose = (store, propertyId) => run(store.id, async () => {
    if (!propertyId) {
      await axios.delete(`${baseURL}/google-analytics/stores/${store.id}/property`, { headers });
      setData((d) => ({ ...d, stores: d.stores.map((s) => (s.id === store.id ? { ...s, property: null } : s)) }));
      return;
    }
    const res = await axios.put(`${baseURL}/google-analytics/stores/${store.id}/property`, { propertyId }, { headers });
    setData((d) => ({ ...d, stores: d.stores.map((s) => (s.id === store.id ? { ...s, property: res.data.property } : s)) }));
    const extra = res.data.pixelAdded ? t('ga_ok_pixel', { id: res.data.property.measurementId })
      : res.data.pixelError ? `\n${res.data.pixelError}` : '';
    setNotice({ type: res.data.pixelError ? 'error' : 'ok', text: `${t('ga_ok_property', { name: store.name })}${extra}` });
  });

  const account = data?.account;
  const revoked = account && account.status !== 'active';

  return (
    <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-gray-100 dark:border-zinc-800 shadow-sm space-y-6">
      <div className="border-b border-gray-100 dark:border-zinc-800 pb-4 space-y-2">
        <h3 className="text-base font-black dark:text-white flex items-center gap-2"><GaMark />{t('ga_title')}</h3>
        <p className="text-xs text-gray-500 dark:text-zinc-400 leading-relaxed">{t('ga_hint')}</p>
      </div>

      {notice && (
        <div role="status" className={`flex items-start gap-2 p-3.5 rounded-xl text-xs font-bold leading-relaxed ${notice.type === 'ok'
          ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
          : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'}`}>
          {notice.type === 'ok' ? <CheckCircle2 size={15} className="shrink-0 mt-px" /> : <AlertTriangle size={15} className="shrink-0 mt-px" />}
          <span className="whitespace-pre-line">{notice.text}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="animate-spin text-gray-400" /></div>
      ) : !data?.configured ? (
        <p className="text-sm text-gray-500">{t('ga_unavailable')}</p>
      ) : !account ? (
        <div className="space-y-5">
          <ul className="space-y-2 text-sm text-gray-600 dark:text-zinc-300">
            {[t('ga_how_1'), t('ga_how_2'), t('ga_how_3')].map((line) => (
              <li key={line} className="flex items-start gap-2"><CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-500" />{line}</li>
            ))}
          </ul>
          <button onClick={connect} disabled={!!busy}
            className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm font-black text-gray-800 dark:text-zinc-100 shadow-sm hover:bg-gray-50 dark:hover:bg-zinc-800 active:scale-95 transition-all disabled:opacity-60">
            {busy === 'connect' ? <Loader2 size={18} className="animate-spin" /> : <GaMark />}{t('ga_connect')}
          </button>
          <p className="text-[11px] text-gray-400 dark:text-zinc-500">{t('ga_privacy')}</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="p-5 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <GaMark />
              <div className="min-w-0">
                <p className="text-[11px] text-gray-500 dark:text-zinc-400">{t('sheets_connected_as')}</p>
                <p className="text-sm font-black dark:text-white truncate" dir="ltr">{account.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {revoked && <span className="px-2.5 py-1 rounded-lg text-[11px] font-black bg-amber-50 text-amber-700">{t('sheets_status_revoked')}</span>}
              {revoked && <button onClick={connect} className="px-3 py-2 rounded-xl text-xs font-black border border-gray-200">{t('sheets_reconnect')}</button>}
              <button onClick={disconnect} disabled={!!busy}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-black text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-60">
                {busy === 'disconnect' ? <Loader2 size={14} className="animate-spin" /> : <Unlink size={14} />}{t('sheets_disconnect')}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-sm font-black dark:text-white">{t('ga_stores_title')}</p>
              <p className="text-[11px] text-gray-500 dark:text-zinc-400">{t('ga_stores_hint')}</p>
            </div>
            {properties && properties.length === 0 && (
              <p className="text-xs text-amber-700 bg-amber-50 dark:bg-amber-900/20 p-3 rounded-xl">{t('ga_no_properties')}</p>
            )}
            <ul className="divide-y divide-gray-100 dark:divide-zinc-800 border border-gray-100 dark:border-zinc-800 rounded-2xl">
              {data.stores.map((store) => (
                <li key={store.id} className="p-4 flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[140px]">
                    <p className="text-sm font-bold dark:text-white truncate">{store.name}</p>
                    {store.property?.measurementId && <p className="text-[11px] text-gray-500 dark:text-zinc-400" dir="ltr">{store.property.measurementId}</p>}
                  </div>
                  {busy === store.id && <Loader2 size={16} className="animate-spin text-gray-400" />}
                  <select
                    value={store.property?.propertyId ?? ''}
                    disabled={!!busy || revoked || !properties}
                    onChange={(e) => choose(store, e.target.value)}
                    className="min-w-[200px] px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm dark:text-white"
                  >
                    <option value="">{properties ? t('ga_pick') : t('ga_loading')}</option>
                    {(properties ?? []).map((p) => (
                      <option key={p.propertyId} value={p.propertyId}>{p.propertyName} — {p.accountName}</option>
                    ))}
                  </select>
                  {store.property && (
                    <Link to="/dashboard/analytics" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-black">
                      <BarChart3 size={13} />{t('ga_open_reports')}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
