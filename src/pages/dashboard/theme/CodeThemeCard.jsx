// «ثيم بالكود»: نسخ يكتبها Claude بالكود (من MCP). هنا التاجر يعاين وينشر ويرجع للحاويات — لا يُعدَّل الكود من هنا.
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { CheckCircle2, Code2, ExternalLink, Loader2, Lock, RotateCcw, Upload } from 'lucide-react';
import { baseURL } from '../../../constents/const.';
import { getAccessToken } from '../../../services/access-token';

export default function CodeThemeCard({ storeId, onChanged }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'theme.code' });
  const headers = { headers: { Authorization: `Bearer ${getAccessToken()}` } };
  const [state, setState] = useState(null);   // { active, allowed, versions }
  const [busy, setBusy] = useState(null);     // vid | 'off'
  const [confirm, setConfirm] = useState(null);

  const load = async () => {
    if (!storeId) return;
    try {
      const { data } = await axios.get(`${baseURL}/stores/${storeId}/code-theme/versions`, headers);
      setState(data);
    } catch {
      setState({ active: null, allowed: false, versions: [], failed: true });
    }
  };
  useEffect(() => { load(); }, [storeId]); // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (key, fn, okMsg) => {
    setBusy(key);
    try {
      await fn();
      toast.success(okMsg);
      setConfirm(null);
      await load();
      onChanged?.();
    } catch (err) {
      toast.error(err.response?.data?.message || t('error'));
    } finally {
      setBusy(null);
    }
  };
  const publish = (vid) => run(vid, () => axios.post(`${baseURL}/stores/${storeId}/code-theme/activate`, { version: vid }, headers), t('published'));
  const backToContainers = () => run('off', () => axios.post(`${baseURL}/stores/${storeId}/code-theme/deactivate`, {}, headers), t('deactivated'));

  if (!state) return null;
  const { active, allowed, versions = [] } = state;
  const date = (iso) => { try { return new Date(iso).toLocaleString(i18n.language, { dateStyle: 'medium', timeStyle: 'short' }); } catch { return iso; } };

  return (
    <div className="flex flex-col gap-3 p-5 rounded-2xl border border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 shrink-0 rounded-xl bg-sky-100 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 grid place-items-center"><Code2 size={18} aria-hidden="true" /></div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900 dark:text-white">{t('title')}</h3>
          <p className="text-sm text-gray-500 dark:text-zinc-400">{t('desc')}</p>
        </div>
        {active && (
          <button type="button" onClick={backToContainers} disabled={!!busy}
            className="shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-700 dark:text-zinc-200 hover:bg-gray-50 dark:hover:bg-zinc-800 disabled:opacity-50">
            {busy === 'off' ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <RotateCcw size={15} aria-hidden="true" />}
            {t('back_to_containers')}
          </button>
        )}
      </div>

      {!allowed && (
        <p className="text-sm text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 rounded-xl px-3 py-2 inline-flex items-center gap-2">
          <Lock size={15} aria-hidden="true" />{t('not_in_plan')}
          <Link to="/dashboard/settings/subscription" className="font-bold underline">{t('upgrade')}</Link>
        </p>
      )}

      {versions.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-zinc-400">{allowed ? t('empty') : null}</p>
      ) : (
        <ul className="divide-y divide-gray-100 dark:divide-zinc-800">
          {versions.map((v) => {
            const isActive = v.id === active;
            return (
              <li key={v.id} className="flex flex-wrap items-center gap-2 py-2.5">
                <div className="flex-1 min-w-[10rem]">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{v.name}</p>
                  <p className="text-xs text-gray-500 dark:text-zinc-500" dir="ltr">{date(v.createdAt)} · {v.id}</p>
                </div>
                {isActive && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400"><CheckCircle2 size={14} aria-hidden="true" />{t('live')}</span>
                )}
                {v.previewUrl && (
                  <a href={v.previewUrl} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-zinc-700 text-xs font-bold text-gray-700 dark:text-zinc-200 hover:bg-gray-50 dark:hover:bg-zinc-800">
                    <ExternalLink size={14} aria-hidden="true" />{t('preview')}
                  </a>
                )}
                {!isActive && allowed && (
                  confirm === v.id ? (
                    <button type="button" onClick={() => publish(v.id)} disabled={!!busy}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50">
                      {busy === v.id ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <CheckCircle2 size={14} aria-hidden="true" />}{t('confirm_publish')}
                    </button>
                  ) : (
                    <button type="button" onClick={() => setConfirm(v.id)} disabled={!!busy}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold disabled:opacity-50">
                      <Upload size={14} aria-hidden="true" />{t('publish')}
                    </button>
                  )
                )}
              </li>
            );
          })}
        </ul>
      )}
      {versions.length > 0 && <p className="text-xs text-gray-500 dark:text-zinc-500">{t('note')}</p>}
    </div>
  );
}
