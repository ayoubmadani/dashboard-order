// أحداث Google Analytics للوحة (app.mdstore.top) — نفس الخاصية التي يرسل إليها الموقع
// النطاقات الحقيقية فقط: لا localhost ولا vercel.app ولا sbox (بيانات الاختبار تفسد التقارير)

export const gaAllowedHost = (host = typeof window !== 'undefined' ? window.location.hostname : '') =>
  /(^|\.)mdstore\.top$/.test(host) && !/^sbox\./.test(host);

/** يرسل حدثاً، وينتظر وصوله (أو ثانية واحدة) — للأحداث التي يليها تحميل صفحة */
export function track(name, params = {}) {
  if (typeof window === 'undefined' || !window.gtag || !gaAllowedHost()) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => resolve();
    window.gtag('event', name, { ...params, event_callback: done, event_timeout: 1000 });
    setTimeout(done, 1200);
  });
}
