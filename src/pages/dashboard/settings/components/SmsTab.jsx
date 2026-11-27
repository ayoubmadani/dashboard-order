import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle, CheckCircle2, Download, KeyRound, Loader2, MessageSquareText, Send, Smartphone, Unlink,
} from 'lucide-react';
import axios from 'axios';
import { baseURL } from '../../../../constents/const.';
import { getAccessToken } from '../../../../services/access-token';

// MD SMS: رسائل تأكيد الطلبات تُرسل من شريحة هاتف التاجر عبر تطبيق MD SMS (خطط مدفوعة)
const VARS = ['{name}', '{store}', '{total}', '{product}', '{link}'];
const SAMPLE = { '{name}': 'أحمد', '{store}': 'متجري', '{total}': '2 500', '{product}': 'ساعة يد', '{link}': 'https://babyshop.top/confirm/Ab3dEf7Gh9' };

function Toggle({ checked, disabled, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${checked ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-zinc-700'}`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[22px] rtl:-translate-x-[22px]' : 'translate-x-0.5 rtl:-translate-x-0.5'}`}
      />
    </button>
  );
}

// الرابط ضروري: إن لم يكتبه التاجر يُضاف في آخر الرسالة (نفس قاعدة الـ API)
const preview = (text) => VARS.reduce(
  (s, v) => s.split(v).join(SAMPLE[v]),
  text.includes('{link}') ? text : `${text} {link}`,
);

function StoreRow({ store, defaultTemplate, max, disabled, busy, onToggle, onSave, t }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(store.template ?? defaultTemplate);
  const area = useRef(null);
  const dirty = (store.template ?? defaultTemplate) !== text;

  const insert = (v) => {
    const el = area.current;
    if (!el) return setText((s) => s + v);
    const { selectionStart: a, selectionEnd: b } = el;
    const next = text.slice(0, a) + v + text.slice(b);
    setText(next);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + v.length, a + v.length); });
  };

  return (
    <li className="p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Toggle checked={store.enabled} disabled={disabled || busy} onChange={onToggle} label={store.name} />
        <p className="flex-1 min-w-0 text-sm font-bold dark:text-white truncate">{store.name}</p>
        {busy && <Loader2 size={16} className="animate-spin text-gray-400" />}
        <button
          onClick={() => setOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black text-gray-600 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
        >
          <MessageSquareText size={14} />{t('sms_edit_text')}
        </button>
      </div>

      {open && (
        <div className="space-y-2">
          <textarea
            ref={area}
            value={text}
            maxLength={max}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            className="w-full p-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm dark:text-white"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-gray-500 dark:text-zinc-400">{t('sms_vars')}</span>
            {VARS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => insert(v)}
                className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-[11px] font-mono dark:text-zinc-200"
                title={t(`sms_var_${v.slice(1, -1)}`)}
              >
                {v}
              </button>
            ))}
            <span className="ms-auto text-[11px] text-gray-400">{text.length}/{max}</span>
          </div>
          <p className="text-[11px] text-gray-500 dark:text-zinc-400">{t('sms_link_hint')}</p>
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-xs text-emerald-900 dark:text-emerald-200 whitespace-pre-line">
            <span className="block text-[10px] font-black opacity-70 mb-1">{t('sms_preview')}</span>
            {preview(text)}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onSave(text)}
              disabled={busy || !dirty}
              className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-black disabled:opacity-50"
            >
              {t('sms_save')}
            </button>
            <button
              onClick={() => setText(defaultTemplate)}
              disabled={busy}
              className="px-4 py-2 rounded-xl text-xs font-black text-gray-600 dark:text-zinc-300 hover:bg-gray-100 dark:hover:bg-zinc-800"
            >
              {t('sms_reset_text')}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function SmsTab() {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'settings' });
  const headers = { Authorization: `Bearer ${getAccessToken()}` };

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null); // 'code' | 'unlink' | 'test' | storeId
  const [notice, setNotice] = useState(null);
  const [code, setCode] = useState(null); // { code, validUntil }
  const [now, setNow] = useState(Date.now());
  const [testPhone, setTestPhone] = useState('');

  const errorText = (err) => {
    const m = err?.response?.data?.message;
    return Array.isArray(m) ? m.join('\n') : m || err?.message;
  };

  const load = async () => {
    try {
      const res = await axios.get(`${baseURL}/sms`, { headers });
      setData(res.data);
      return res.data;
    } catch (err) {
      setNotice({ type: 'error', text: errorText(err) });
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // رمز معروض: عدّاد + انتظار ظهور الهاتف (كل 4 ثوانٍ)
  useEffect(() => {
    if (!code) return undefined;
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const poll = setInterval(async () => {
      const d = await load();
      if (d?.device) {
        setCode(null);
        setNotice({ type: 'ok', text: t('sms_ok_linked', { name: d.device.name }) });
      }
    }, 4000);
    return () => { clearInterval(tick); clearInterval(poll); };
  }, [code]);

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

  const getCode = () => run('code', async () => {
    const res = await axios.post(`${baseURL}/sms/link-code`, {}, { headers });
    setNow(Date.now());
    setCode(res.data);
  });

  const unlink = () => {
    if (!window.confirm(t('sms_unlink_confirm'))) return;
    run('unlink', async () => {
      await axios.delete(`${baseURL}/sms/device`, { headers });
      await load();
    });
  };

  const sendTest = () => run('test', async () => {
    await axios.post(`${baseURL}/sms/test`, { phone: testPhone }, { headers });
    setNotice({ type: 'ok', text: t('sms_ok_test', { phone: testPhone }) });
  });

  const patchStore = (store, body, okText) => run(store.id, async () => {
    const res = await axios.patch(`${baseURL}/sms/stores/${store.id}`, body, { headers });
    setData((d) => ({ ...d, stores: d.stores.map((s) => (s.id === store.id ? { ...s, ...res.data } : s)) }));
    if (okText) setNotice({ type: 'ok', text: okText });
  });

  const device = data?.device;
  const left = code ? Math.max(0, Math.floor((Date.parse(code.validUntil) - now) / 1000)) : 0;
  const fmt = (v) => (v ? new Date(v).toLocaleString(i18n.language) : '—');

  return (
    <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2rem] border border-gray-100 dark:border-zinc-800 shadow-sm space-y-6">
      <div className="border-b border-gray-100 dark:border-zinc-800 pb-4 space-y-2">
        <h3 className="text-base font-black dark:text-white flex items-center gap-2">
          <MessageSquareText size={18} className="text-orange-500" />
          {t('sms_title')}
        </h3>
        <p className="text-xs text-gray-500 dark:text-zinc-400 leading-relaxed">{t('sms_hint')}</p>
      </div>

      {notice && (
        <div
          role="status"
          className={`flex items-start gap-2 p-3.5 rounded-xl text-xs font-bold leading-relaxed ${notice.type === 'ok'
            ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
            : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'}`}
        >
          {notice.type === 'ok' ? <CheckCircle2 size={15} className="shrink-0 mt-px" /> : <AlertTriangle size={15} className="shrink-0 mt-px" />}
          <span className="whitespace-pre-line">{notice.text}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="animate-spin text-gray-400" /></div>
      ) : !data ? null : (
        <div className="space-y-6">
          {!data.paid && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-sm font-bold flex flex-wrap items-center gap-3">
              <AlertTriangle size={16} className="shrink-0" />
              <span className="flex-1">{t('sms_paid_only')}</span>
              <Link to="/dashboard/settings/subscription" className="px-3 py-2 rounded-xl bg-amber-600 text-white text-xs font-black">
                {t('sms_upgrade')}
              </Link>
            </div>
          )}
          {data.paid && !data.available && (
            <p className="text-sm text-red-600 dark:text-red-400">{t('sms_unavailable')}</p>
          )}

          {/* الهاتف */}
          {!device ? (
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl border border-gray-100 dark:border-zinc-800 space-y-3 text-center">
                <p className="text-sm font-black dark:text-white">{t('sms_step1')}</p>
                <div className="inline-block p-3 bg-white rounded-xl">
                  <QRCodeSVG value={data.apkUrl} size={140} />
                </div>
                <a
                  href={data.apkUrl}
                  className="flex items-center justify-center gap-2 text-xs font-black text-orange-600"
                >
                  <Download size={14} />{t('sms_download')}
                </a>
                <p className="text-[11px] text-gray-500 dark:text-zinc-400">{t('sms_install_hint')}</p>
              </div>

              <div className="p-5 rounded-2xl border border-gray-100 dark:border-zinc-800 space-y-3 text-center flex flex-col justify-center">
                <p className="text-sm font-black dark:text-white">{t('sms_step2')}</p>
                {code && left > 0 ? (
                  <>
                    <p className="text-4xl font-black tracking-[0.3em] dark:text-white select-all" dir="ltr">{code.code}</p>
                    <p className="text-[11px] text-gray-500 dark:text-zinc-400">
                      {t('sms_code_left', { m: Math.floor(left / 60), s: String(left % 60).padStart(2, '0') })}
                    </p>
                    <p className="flex items-center justify-center gap-2 text-xs text-gray-500"><Loader2 size={14} className="animate-spin" />{t('sms_waiting')}</p>
                  </>
                ) : (
                  <button
                    onClick={getCode}
                    disabled={!data.paid || !data.available || !!busy}
                    className="mx-auto inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-black disabled:opacity-50"
                  >
                    {busy === 'code' ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />}
                    {code ? t('sms_new_code') : t('sms_show_code')}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-5 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Smartphone size={22} className="text-emerald-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-black dark:text-white truncate" dir="ltr">{device.name}</p>
                    <p className="text-[11px] text-gray-500 dark:text-zinc-400">
                      {t('sms_linked_at')}: {fmt(device.linkedAt)} · {t('sms_last_seen')}: {fmt(device.lastSeen)}
                    </p>
                    {!!device.sims?.length && (
                      <p className="text-[11px] text-gray-500 dark:text-zinc-400">
                        {device.sims.map((s) => `SIM ${s.number}${s.carrier ? ` (${s.carrier})` : ''}`).join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={unlink}
                  disabled={!!busy}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-black text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-60"
                >
                  {busy === 'unlink' ? <Loader2 size={14} className="animate-spin" /> : <Unlink size={14} />}
                  {t('sms_unlink')}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  placeholder="0655 00 00 00"
                  dir="ltr"
                  inputMode="tel"
                  className="flex-1 min-w-[160px] px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm dark:text-white"
                />
                <button
                  onClick={sendTest}
                  disabled={!!busy || !testPhone.trim() || !data.paid}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black disabled:opacity-50"
                >
                  {busy === 'test' ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  {t('sms_send_test')}
                </button>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-zinc-400">{t('sms_sent_30d', { count: data.sent30d })}</p>
            </div>
          )}

          {/* المتاجر */}
          <div className="space-y-3">
            <div>
              <p className="text-sm font-black dark:text-white">{t('sms_stores_title')}</p>
              <p className="text-[11px] text-gray-500 dark:text-zinc-400">{t('sms_stores_hint')}</p>
            </div>
            {!data.stores.length && <p className="text-sm text-gray-500 dark:text-zinc-400">{t('sheets_no_store')}</p>}
            <ul className="divide-y divide-gray-100 dark:divide-zinc-800 border border-gray-100 dark:border-zinc-800 rounded-2xl">
              {data.stores.map((store) => (
                <StoreRow
                  key={store.id}
                  store={store}
                  t={t}
                  defaultTemplate={data.defaultTemplate}
                  max={data.templateMax}
                  disabled={!data.paid || (!device && !store.enabled)}
                  busy={busy === store.id}
                  onToggle={() => patchStore(store, { enabled: !store.enabled })}
                  onSave={(text) => patchStore(
                    store,
                    { template: text.trim() === data.defaultTemplate ? null : text },
                    t('sms_ok_saved'),
                  )}
                />
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
