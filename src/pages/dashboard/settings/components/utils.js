import { Store, Package, FileText, TrendingUp, Globe } from 'lucide-react';

export const isFree = (plan) =>
  Number(plan?.monthlyPrice ?? 0) === 0 && Number(plan?.yearlyPrice ?? 0) === 0;

// مدد الاشتراك: شهر، 3 أشهر، 6 أشهر، سنة، سنتان — المتاحة لكل خطة تأتي من الـ API (plan.intervals)
export const INTERVAL_ORDER = ['month', 'quarter', 'semester', 'year', 'biennial'];
export const INTERVAL_MONTHS = { month: 1, quarter: 3, semester: 6, year: 12, biennial: 24 };
const PRICE_FIELD = { month: 'monthlyPrice', quarter: 'quarterlyPrice', semester: 'semiannualPrice', year: 'yearlyPrice', biennial: 'biennialPrice' };

const intervalEntry = (plan, interval) => plan?.intervals?.find((x) => x.interval === interval);

export const getPlanPrice = (plan, interval) =>
  Number(intervalEntry(plan, interval)?.price ?? plan?.[PRICE_FIELD[interval]] ?? 0);

/** الخطة معروضة بهذه المدة؟ (مفعّلة عامةً ولها سعر — يحسبه الـ API) */
export const planOffers = (plan, interval) =>
  Array.isArray(plan?.intervals) ? plan.intervals.some((x) => x.interval === interval) : interval === 'month' || interval === 'year';

/** المدد المعروضة في الاختيار: كل مدة متاحة في خطة واحدة على الأقل */
export const intervalsOf = (plans) => {
  const set = new Set((plans || []).flatMap((p) => (Array.isArray(p?.intervals) ? p.intervals.map((x) => x.interval) : ['month', 'year'])));
  return INTERVAL_ORDER.filter((i) => set.has(i));
};

/** نسبة التوفير مقارنة بالدفع الشهري */
export const savingsOf = (plan, interval) => {
  const e = intervalEntry(plan, interval);
  if (e) return e.savingPercent || 0;
  const full = Number(plan?.monthlyPrice ?? 0) * INTERVAL_MONTHS[interval];
  const price = getPlanPrice(plan, interval);
  return full > 0 && price < full ? Math.round((1 - price / full) * 100) : 0;
};

// المدة الطويلة تُعرض بما يعادلها شهرياً (12000/سنة ← 1000/شهر)، والمبلغ المدفوع فعلاً في سطر «تُدفع … كل …»
export const perMonth = (amount, interval) => Math.round(Number(amount) / (INTERVAL_MONTHS[interval] || 1));

export const getDiscountedPrice = (price, couponInfo) => {
  if (!couponInfo || price <= 0) return price;
  const discount = couponInfo.discountType === 'percentage'
    ? price * (Number(couponInfo.discountValue) / 100)
    : Number(couponInfo.discountValue);
  return Math.max(0, Number((price - Math.min(discount, price)).toFixed(2)));
};

// -1 = بلا حد
const lim = (n) => (Number(n) < 0 ? '∞' : n);

export const buildFeatureSummary = (features, t) => {
  if (!features) return [];
  const rows = [];
  if (features.storeNumber) rows.push({ icon: Store, text: `${lim(features.storeNumber)} ${t('feat_stores')}` });
  if (features.productNumber) rows.push({ icon: Package, text: `${lim(features.productNumber)} ${t('feat_products')}` });
  if (features.landingPageNumber) rows.push({ icon: FileText, text: `${lim(features.landingPageNumber)} ${t('feat_pages')}` });
  if (features.domainNumber) rows.push({ icon: Globe, text: `${lim(features.domainNumber)} ${t('feat_domains')}` });
  if (features.orderNumber != null) rows.push({ icon: Package, text: `${lim(features.orderNumber)} ${t('feat_orders')}` });
  if (Number(features.orderNumber) >= 0 && Number(features.commission) > 0)
    rows.push({ icon: TrendingUp, text: `${Number(features.commission)} ${t('feat_extra_order')}` });
  return rows;
};
