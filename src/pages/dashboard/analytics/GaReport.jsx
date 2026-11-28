import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowDownRight, ArrowUpRight, Loader2, Radio } from 'lucide-react';
import axios from 'axios';
import { baseURL } from '../../../constents/const.';
import { getAccessToken } from '../../../services/access-token';

// تقرير Google Analytics للمتجر (من الخاصية المختارة في الإعدادات ← Google Analytics)
const RANGES = ['7d', '28d', '90d'];
const card = 'bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl p-5';
const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('en-US');
const pct = (n) => `${Math.round((Number(n) || 0) * 100)}%`;
const dur = (s) => { const v = Math.round(Number(s) || 0); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };

function Change({ value }) {
  if (value === null || value === undefined) return null;
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span dir="ltr" className={`inline-flex items-center text-[11px] font-black ${up ? 'text-emerald-600' : 'text-red-500'}`}>
      <Icon size={12} />{Math.abs(value)}%
    </span>
  );
}

function Bars({ rows, label, value, max }) {
  const top = max ?? Math.max(1, ...rows.map(value));
  return (
    <ul className="space-y-2.5">
      {rows.map((r, i) => (
        <li key={i} className="space-y-1">
          <div className="flex justify-between gap-3 text-xs">
            <span className="text-gray-700 dark:text-zinc-300 truncate" dir="auto">{label(r)}</span>
            <b className="text-gray-900 dark:text-white shrink-0">{fmt(value(r))}</b>
          </div>
          <div className="h-1.5 rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden">
            <div className="h-full rounded-full bg-indigo-500" style={{ width: `${(value(r) / top) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function GaReport({ storeId }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'analytics' });
  const [range, setRange] = useState('28d');
  const [data, setData] = useState(null);
  const [state, setState] = useState('loading'); // loading | ready | not_connected | error
  const [error, setError] = useState('');

  useEffect(() => {
    if (!storeId) return;
    let alive = true;
    setState('loading');
    const headers = { Authorization: `Bearer ${getAccessToken()}` };
    axios.get(`${baseURL}/google-analytics`, { headers })
      .then(async ({ data: o }) => {
        const store = o.stores?.find((s) => s.id === storeId);
        if (!o.configured || !o.account || !store?.property) { if (alive) setState('not_connected'); return; }
        const r = await axios.get(`${baseURL}/google-analytics/stores/${storeId}/report`, { headers, params: { range } });
        if (alive) { setData(r.data); setState('ready'); }
      })
      .catch((err) => {
        if (!alive) return;
        const m = err?.response?.data?.message;
        setError(Array.isArray(m) ? m[0] : m || err.message);
        setState('error');
      });
    return () => { alive = false; };
  }, [storeId, range]);

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div>
        <h2 className="text-base font-black text-gray-900 dark:text-white">{t('ga_title')}</h2>
        {data?.property && <p className="text-[11px] text-gray-400">{data.property.propertyName}{data.property.measurementId ? ` · ${data.property.measurementId}` : ''}</p>}
      </div>
      {state !== 'not_connected' && (
        <div className="flex items-center gap-2">
          {state === 'ready' && data.realtimeUsers !== null && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-xs font-black">
              <Radio size={12} className="animate-pulse" />{t('ga_realtime', { count: data.realtimeUsers })}
            </span>
          )}
          <div className="flex gap-1 bg-gray-100 dark:bg-zinc-800 rounded-xl p-1">
            {RANGES.map((r) => (
              <button key={r} onClick={() => setRange(r)}
                className={`px-3 py-1 text-xs font-bold rounded-lg ${range === r ? 'bg-white dark:bg-zinc-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-400'}`}>
                {t(`ga_range_${r}`)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  if (state === 'not_connected') {
    return (
      <section className="mt-6">
        {header}
        <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
          <p className="text-sm text-gray-600 dark:text-zinc-300">{t('ga_cta')}</p>
          <Link to="/dashboard/settings/google-analytics" className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black">{t('ga_connect')}</Link>
        </div>
      </section>
    );
  }

  if (state === 'loading' || state === 'error') {
    return (
      <section className="mt-6">
        {header}
        <div className={`${card} flex justify-center py-10`}>
          {state === 'loading' ? <Loader2 className="animate-spin text-gray-400" /> : <p className="text-sm text-red-600">{error}</p>}
        </div>
      </section>
    );
  }

  const tot = data.totals;
  const kpis = [
    { key: 'activeUsers', label: t('ga_users') },
    { key: 'newUsers', label: t('ga_new_users') },
    { key: 'sessions', label: t('ga_sessions') },
    { key: 'pageViews', label: t('ga_views') },
    { key: 'engagementRate', label: t('ga_engagement'), format: pct },
    { key: 'avgSessionSeconds', label: t('ga_avg_time'), format: dur },
  ];
  const empty = tot.sessions.value === 0;
  const funnelTop = Math.max(1, data.funnel[0]?.users || 0);

  return (
    <section className="mt-6 space-y-4">
      {header}
      {empty && <p className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-700 text-xs font-bold">{t('ga_no_data')}</p>}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((k) => (
          <div key={k.key} className={card}>
            <p className="text-[11px] font-bold text-gray-400 dark:text-zinc-500">{k.label}</p>
            <div className="flex items-baseline gap-2 mt-1">
              <b className="text-xl text-gray-900 dark:text-white" dir="ltr">{(k.format ?? fmt)(tot[k.key].value)}</b>
              <Change value={tot[k.key].change} />
            </div>
          </div>
        ))}
      </div>

      <div className={card}>
        <p className="text-sm font-black text-gray-900 dark:text-white mb-3">{t('ga_daily')}</p>
        <div className="h-56" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.daily} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(d) => d.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
              <Tooltip labelFormatter={(d) => new Date(d).toLocaleDateString(i18n.language)} />
              <Area type="monotone" dataKey="users" name={t('ga_users')} stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} />
              <Area type="monotone" dataKey="sessions" name={t('ga_sessions')} stroke="#10b981" fill="#10b981" fillOpacity={0.08} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className={card}>
          <p className="text-sm font-black text-gray-900 dark:text-white mb-3">{t('ga_funnel')}</p>
          <ul className="space-y-3">
            {data.funnel.map((f) => (
              <li key={f.event} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-700 dark:text-zinc-300">{t(`ga_ev_${f.event}`)}</span>
                  <b className="text-gray-900 dark:text-white" dir="ltr">{fmt(f.users)} <span className="text-gray-400 font-medium">({fmt(f.count)})</span></b>
                </div>
                <div className="h-2.5 rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500" style={{ width: `${Math.min(100, (f.users / funnelTop) * 100)}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-gray-400 mt-3">{t('ga_funnel_hint')}</p>
        </div>

        <div className={card}>
          <p className="text-sm font-black text-gray-900 dark:text-white mb-3">{t('ga_channels')}</p>
          {data.channels.length ? <Bars rows={data.channels} label={(r) => r.channel} value={(r) => r.sessions} /> : <p className="text-xs text-gray-400">—</p>}
        </div>

        <div className={card}>
          <p className="text-sm font-black text-gray-900 dark:text-white mb-3">{t('ga_products')}</p>
          {data.products.length ? <Bars rows={data.products} label={(r) => r.name} value={(r) => r.views} /> : <p className="text-xs text-gray-400">—</p>}
        </div>

        <div className={card}>
          <p className="text-sm font-black text-gray-900 dark:text-white mb-3">{t('ga_pages')}</p>
          {data.pages.length ? <Bars rows={data.pages} label={(r) => decodeURIComponent(r.path)} value={(r) => r.views} /> : <p className="text-xs text-gray-400">—</p>}
        </div>

        <div className={card}>
          <p className="text-sm font-black text-gray-900 dark:text-white mb-3">{t('ga_cities')}</p>
          {data.cities.length ? <Bars rows={data.cities} label={(r) => r.city} value={(r) => r.users} /> : <p className="text-xs text-gray-400">—</p>}
        </div>

        <div className={card}>
          <p className="text-sm font-black text-gray-900 dark:text-white mb-3">{t('ga_devices')}</p>
          {data.devices.length ? <Bars rows={data.devices} label={(r) => t(`ga_dev_${r.device}`, r.device)} value={(r) => r.sessions} /> : <p className="text-xs text-gray-400">—</p>}
        </div>
      </div>
      <p className="text-[11px] text-gray-400">{t('ga_updated', { time: new Date(data.fetchedAt).toLocaleTimeString(i18n.language, { hour: '2-digit', minute: '2-digit' }) })}</p>
    </section>
  );
}
