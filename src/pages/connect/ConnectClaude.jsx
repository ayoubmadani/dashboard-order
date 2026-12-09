import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Check, KeyRound, Link2, Loader2, ShieldCheck, Sparkles, Store, X } from 'lucide-react';
import { baseURL } from '../../constents/const.';
import { getAccessToken } from '../../services/access-token';

// «ربط Claude بزر» (OAuth): خادم MCP يحوّل التاجر إلى هنا بعد تسجيل الدخول — «سماح» ينشئ مفتاحاً خاصاً بهذا الربط
// ويرجعه إلى Claude برمز لمرة واحدة. الرفض يرجع إلى Claude بـ access_denied.

const ALLOWED_REDIRECT = [
  /^https:\/\/claude\.ai\/api\/mcp\/auth_callback$/,
  /^https:\/\/claude\.com\/api\/mcp\/auth_callback$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/[\w\-./]*$/,
];

const T = {
  ar: {
    title: 'ربط Claude بمتجرك', ask: 'يطلب الوصول إلى حسابك في MD Store', can: 'سيتمكن من:',
    items: ['قراءة متاجرك وإنشاء متجر جديد', 'إدارة المنتجات والتصنيفات والصور', 'تعديل تصميم متجرك ونشره بطلبك', 'ضبط أسعار التوصيل والدومين'],
    note: 'يُنشأ مفتاح خاص بهذا الربط — تلغيه متى شئت من الإعدادات ← مفاتيح API.',
    allow: 'سماح', deny: 'رفض', invalid: 'طلب الربط غير صالح. ابدأ الربط من Claude من جديد.', to: 'سيرجعك إلى',
  },
  fr: {
    title: 'Connecter Claude à votre boutique', ask: 'demande l’accès à votre compte MD Store', can: 'Il pourra :',
    items: ['Lire vos boutiques et en créer une nouvelle', 'Gérer produits, catégories et images', 'Modifier le design de votre boutique et le publier à votre demande', 'Régler les tarifs de livraison et le domaine'],
    note: 'Une clé dédiée à cette connexion est créée — révocable à tout moment dans Paramètres → Clés API.',
    allow: 'Autoriser', deny: 'Refuser', invalid: 'Demande de connexion invalide. Relancez la connexion depuis Claude.', to: 'Retour vers',
  },
  en: {
    title: 'Connect Claude to your store', ask: 'is requesting access to your MD Store account', can: 'It will be able to:',
    items: ['Read your stores and create a new one', 'Manage products, categories and images', 'Edit your store design and publish it when you ask', 'Set delivery prices and the domain'],
    note: 'A key dedicated to this connection is created — revoke it anytime in Settings → API keys.',
    allow: 'Allow', deny: 'Deny', invalid: 'Invalid connection request. Start connecting again from Claude.', to: 'Returns to',
  },
};

export default function ConnectClaude() {
  const { i18n } = useTranslation();
  const lang = ['fr', 'en'].includes(i18n.language) ? i18n.language : 'ar';
  const t = T[lang];
  const q = useMemo(() => Object.fromEntries(new URLSearchParams(window.location.search)), []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const valid = q.client_id && q.code_challenge && ALLOWED_REDIRECT.some((r) => r.test(q.redirect_uri || ''));
  const client = (q.client_name || 'Claude').slice(0, 40);
  const host = valid ? new URL(q.redirect_uri).host : '';

  const allow = async () => {
    setBusy(true); setError(null);
    try {
      const { data } = await axios.post(`${baseURL}/oauth/approve`, q, { headers: { Authorization: `Bearer ${getAccessToken()}` } });
      window.location.replace(data.redirect);
    } catch (e) {
      const m = e?.response?.data?.message;
      setError(Array.isArray(m) ? m.join(' — ') : m || e.message);
      setBusy(false);
    }
  };

  const deny = () => {
    const u = new URL(q.redirect_uri);
    u.searchParams.set('error', 'access_denied');
    if (q.state) u.searchParams.set('state', q.state);
    window.location.replace(u.toString());
  };

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen grid place-items-center bg-gray-50 text-gray-900 p-4" style={{ colorScheme: 'light' }}>
      <div className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-sm p-7 space-y-6">
        <div className="flex items-center justify-center gap-3">
          <span className="w-14 h-14 grid place-items-center rounded-2xl bg-gray-900 text-white"><Sparkles size={26} /></span>
          <Link2 className="text-gray-300" size={22} />
          <span className="w-14 h-14 grid place-items-center rounded-2xl bg-violet-600 text-white"><Store size={26} /></span>
        </div>
        {!valid ? (
          <p className="text-center font-semibold text-red-600">{t.invalid}</p>
        ) : (
          <>
            <div className="text-center space-y-1">
              <h1 className="text-xl font-black">{t.title}</h1>
              <p className="text-sm text-gray-600"><b><bdi>{client}</bdi></b> {t.ask}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-bold text-gray-700">{t.can}</p>
              <ul className="space-y-2">
                {t.items.map((x) => (
                  <li key={x} className="flex items-start gap-2 text-sm text-gray-700"><Check size={16} className="mt-0.5 shrink-0 text-emerald-600" /> {x}</li>
                ))}
              </ul>
            </div>
            <p className="flex items-start gap-2 text-xs text-gray-500 bg-gray-50 rounded-xl p-3"><KeyRound size={14} className="mt-0.5 shrink-0" /> {t.note}</p>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2">
              <button type="button" onClick={allow} disabled={busy}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 text-white font-bold py-3 hover:bg-violet-700 disabled:opacity-60">
                {busy ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />} {t.allow}
              </button>
              <button type="button" onClick={deny} disabled={busy}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 text-gray-800 font-bold py-3 hover:bg-gray-200">
                <X size={18} /> {t.deny}
              </button>
            </div>
            <p className="text-center text-xs text-gray-400">{t.to} <bdi dir="ltr">{host}</bdi></p>
          </>
        )}
      </div>
    </div>
  );
}
