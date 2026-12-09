// «صمّم متجرك» (Beta) داخل لوحة التحكم — صفحة كاملة الشاشة مثل محرر صفحات الهبوط.
// تحمّل المتجر (لغته واسمه) ثم المحرر نفسه عند الحاجة فقط (lazy): Puck لا يدخل حزمة باقي اللوحة.
import { lazy, Suspense, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { baseURL } from '../../constents/const.';
import { getAccessToken } from '../../services/access-token';
import Loading from '../../components/Loading';

const DesignEditor = lazy(() => import('./editor/DesignEditor.jsx'));
const LiveView = lazy(() => import('./editor/LiveView.jsx')); // «شاهد متجرك يُبنى»
import { setSampleStore } from './core/lib/sampleStore';
const LANGS = ['ar', 'fr', 'en'];
// تطوير فقط: ?domain=… = بيانات متجر عامة بلا حساب ← المحرر يعمل على ملف التطوير المحلي
const devDomainOf = () => (import.meta.env.DEV ? new URLSearchParams(window.location.search).get('domain') : null);

export default function DesignPage({ live = false }) {
  const { i18n } = useTranslation();
  const params = useParams();
  const storeId = params.storeId || localStorage.getItem('storeId');
  const [store, setStore] = useState(undefined); // undefined = يُحمَّل · null = لا متجر

  useEffect(() => {
    // تطوير فقط: ?domain=xxx.mdstore.top يحمّل بيانات متجر عامة مباشرة (لتجربة المعاينة بلا تسجيل دخول حقيقي)
    const devDomain = import.meta.env.DEV ? new URLSearchParams(window.location.search).get('domain') : null;
    if (devDomain) {
      axios.get(`${baseURL}/stores/domain/${devDomain}`).then((r) => { const st = r.data?.data || null; setSampleStore(st); setStore(st); }).catch(() => setStore(null));
      return;
    }
    if (!storeId) { setStore(null); return; }
    axios.get(`${baseURL}/stores/${storeId}`, { headers: { Authorization: `Bearer ${getAccessToken()}` } })
      .then(async (r) => {
        const st = r.data?.data || null;
        // بيانات المتجر كما يراها الزبون (منتجات، تصنيفات، أطقم، الغلاف، الشعار، التواصل) — لمعاينة حقيقية
        if (st?.subdomain) {
          try { const pub = await axios.get(`${baseURL}/stores/domain/${st.subdomain}.mdstore.top`); setSampleStore(pub.data?.data || st); } catch { setSampleStore(st); }
        } else setSampleStore(st);
        setStore(st);
      })
      .catch(() => setStore(null));
  }, [storeId]);

  if (store === undefined) return <Loading />;

  // لغة الواجهة = لغة اللوحة · لغة المتجر = لغة المتجر (إلا إن اختيرت في الرابط) — تُقرأ عند تحميل المحرر
  const ui = (i18n.language || 'ar').slice(0, 2);
  try {
    localStorage.setItem('mds-ui-lang', LANGS.includes(ui) ? ui : 'ar');
    if (!new URLSearchParams(window.location.search).get('lang')) localStorage.setItem('mds-store-lang', LANGS.includes(store?.language) ? store.language : 'ar');
  } catch { /* تصفح خاص */ }

  return (
    <div className="mds-design">
      <Suspense fallback={<Loading />}>
        {live
          ? <LiveView storeId={storeId} api={{ base: baseURL, headers: () => ({ Authorization: `Bearer ${getAccessToken()}` }) }} />
          : <DesignEditor store={store} storeId={storeId} api={devDomainOf() ? null : { base: baseURL, headers: () => ({ Authorization: `Bearer ${getAccessToken()}` }) }} />}
      </Suspense>
    </div>
  );
}
