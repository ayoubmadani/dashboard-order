// «تصميم متجري»: ثيم واحد (Vitrine Couleurs) + محرر «صمّم متجرك» + الإنشاء من الصفر مع Claude.
// قرار 2026-12-09: معرض الثيمات وشراؤها والثيم الخاص أُلغيت. + «ثيم بالكود» (نسخ Claude: معاينة، نشر، رجوع للحاويات).
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast, Toaster } from 'sonner';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, Palette, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import { baseURL } from '../../../constents/const.';
import { getAccessToken } from '../../../services/access-token';
import Loading from '../../../components/Loading';
import CodeThemeCard from './CodeThemeCard';

export const VITRINE_SLUG = 'ecom-color-showcase-theme';

export default function Theme() {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'theme' });
  const isRtl = i18n.dir() === 'rtl';
  const storeId = localStorage.getItem('storeId');
  const headers = { headers: { Authorization: `Bearer ${getAccessToken()}` } };

  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState(null);
  const [vitrine, setVitrine] = useState(null);
  const [applying, setApplying] = useState(false);

  const load = async () => {
    try {
      const [storeRes, planRes] = await Promise.all([
        storeId ? axios.get(`${baseURL}/stores/${storeId}`, headers) : Promise.resolve({ data: { data: null } }),
        axios.get(`${baseURL}/theme/plan-sub`, headers).catch(() => ({ data: [] })),
      ]);
      setStore(storeRes.data?.data ?? null);
      setVitrine((planRes.data ?? []).find((x) => x?.slug === VITRINE_SLUG) ?? null);
    } catch (err) {
      console.error('Failed to load design state:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const custom = store?.themeCopyKind === 'design';
  const codeLive = store?.themeCopyKind === 'codetheme';
  const onVitrine = !!vitrine && store?.themeId === vitrine.id;

  const useVitrine = async () => {
    if (!storeId || !vitrine) return;
    setApplying(true);
    try {
      await axios.post(`${baseURL}/theme/active-theme-plan`, { themeId: vitrine.id, storeId }, headers);
      toast.success(t('studio.applied'));
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || t('alerts.activate_error'));
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <Loading />;

  const current = codeLive ? t('code.current') : custom ? t('studio.current_custom') : onVitrine ? t('studio.current_vitrine') : t('studio.current_default');

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="space-y-5 font-sans animate-in fade-in duration-500">
      <Toaster position="top-center" richColors />

      {/* ── «صمّم متجرك» ── */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 bg-gradient-to-l from-indigo-50 to-white dark:from-indigo-500/10 dark:to-zinc-900">
        <div className="w-12 h-12 shrink-0 rounded-xl bg-indigo-600 text-white grid place-items-center"><Wand2 size={22} aria-hidden="true" /></div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">{t('design.title')}</h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">{t('design.desc')}</p>
          <p className="text-xs text-gray-600 dark:text-zinc-400 mt-2 inline-flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-emerald-600" aria-hidden="true" />
            {t('studio.current')}: <span className="font-bold">{current}</span>
          </p>
        </div>
        <Link to="/design" className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm">
          <Wand2 size={16} aria-hidden="true" />{t('design.open')}
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* ── Vitrine Couleurs ── */}
        <div className="flex flex-col gap-3 p-5 rounded-2xl border border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 grid place-items-center"><Palette size={18} aria-hidden="true" /></div>
            <h3 className="font-bold text-gray-900 dark:text-white">{t('studio.vitrine_title')}</h3>
          </div>
          <p className="text-sm text-gray-500 dark:text-zinc-400 flex-1">{t('studio.vitrine_desc')}</p>
          {onVitrine && !custom && !codeLive ? (
            <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 size={16} aria-hidden="true" />{t('studio.in_use')}
            </span>
          ) : (
            <button type="button" onClick={useVitrine} disabled={applying || !vitrine}
              className="self-start inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-gray-900 text-sm font-bold disabled:opacity-50">
              {applying ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <RotateCcw size={16} aria-hidden="true" />}
              {custom ? t('studio.restart_vitrine') : t('studio.use_vitrine')}
            </button>
          )}
          {custom && <p className="text-xs text-gray-500 dark:text-zinc-500">{t('studio.restart_note')}</p>}
        </div>

        {/* ── من الصفر مع Claude ── */}
        <div className="flex flex-col gap-3 p-5 rounded-2xl border border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 grid place-items-center"><Sparkles size={18} aria-hidden="true" /></div>
            <h3 className="font-bold text-gray-900 dark:text-white">{t('studio.claude_title')}</h3>
          </div>
          <p className="text-sm text-gray-500 dark:text-zinc-400 flex-1">{t('studio.claude_desc')}</p>
          <Link to="/dashboard/settings/api-keys"
            className="self-start inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold">
            <Sparkles size={16} aria-hidden="true" />{t('studio.claude_btn')}
          </Link>
        </div>
      </div>

      <CodeThemeCard storeId={storeId} onChanged={load} />
    </div>
  );
}
