import { Fragment, useEffect, useState, useCallback } from 'react';
import { SourceBadge } from './notes/OrderSources';
import HiddenOrderNotice from './HiddenOrderNotice';
import { CustomerSignalCard } from './CustomerSignal';
import { OrderNotesPanel, ReasonModal } from './notes/OrderNotes';
import { ConfirmedByLine } from './notes/ConfirmedBy';
import { asksReason } from './notes/notes';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate, useLocation, useOutletContext } from 'react-router-dom';
import { can } from '../../../services/storeAccess';
import {
  ArrowLeft, Loader2, MapPin, AlertCircle, Save, Package,
  ShoppingBag, Trash2, CheckCircle2, Calendar, Check, Pencil
} from 'lucide-react';
import { groupOfferItems, expandPieces, resizePieces, offerLines, splitIntoPieces } from '../../../utils/offerGroups';
import axios from 'axios';
import { baseURL } from '../../../constents/const.';
import { getAccessToken } from '../../../services/access-token';
import { timeAgo, formatOrderDate } from '../../../utils/orderTime';
import { Plus } from 'lucide-react';
import { X } from 'lucide-react';
import { Search } from 'lucide-react';

import { lineName } from './lineName';
import VariantChips from './VariantChips';
export const StatusEnum = {
  PENDING: 'pending', APPL1: 'appl1', APPL2: 'appl2', APPL3: 'appl3',
  CONFIRMED: 'confirmed', SHIPPING: 'shipping', CANCELLED: 'cancelled',
  RETURNED: 'returned', DELIVERED: 'delivered', POSTPONED: 'postponed',
};

// لا شحن فعلي لطلب رقمي — "قيد التوصيل" و"مُرجع" لا ينطبقان عليه إطلاقاً.
const DIGITAL_HIDDEN_STATUSES = ['shipping', 'returned'];

const STATUS_META = {
  pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  appl1: { color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)' },
  appl2: { color: '#6366f1', bg: 'rgba(99,102,241,0.12)' },
  appl3: { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
  confirmed: { color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
  shipping: { color: '#06b6d4', bg: 'rgba(6,182,212,0.12)' },
  delivered: { color: '#22c55e', bg: 'rgba(34,197,94,0.12)' },
  cancelled: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  returned: { color: '#f97316', bg: 'rgba(249,115,22,0.12)' },
  postponed: { color: '#a855f7', bg: 'rgba(168,85,247,0.12)' },
};

// attrId isn't reliably populated on existing data (often ""), so attributes are
// grouped/matched by attrName instead — it's the value that's actually unique per attribute.
function attrKey(a) {
  return a.attrName || a.attrId || '';
}

function getVariantAttributeGroups(variants) {
  const groups = [];
  const index = {};
  (variants || []).forEach(v => {
    const attrs = Array.isArray(v.name) ? v.name : [];
    attrs.forEach(a => {
      const key = attrKey(a);
      if (!index[key]) {
        index[key] = { key, attrName: a.attrName, displayMode: a.displayMode, options: [] };
        groups.push(index[key]);
      }
      if (!index[key].options.some(o => o.value === a.value)) {
        index[key].options.push({ value: a.value, label: a.label || '' }); // label: اسم اللون
      }
    });
  });
  return groups;
}

// متوفرة = مخزون > 0 أو «متوفرة دائماً» (المعطّلة لا تصل أصلاً من /variants) — نفس قاعدة المتجر
const variantAvailable = (v) => !!v && v.isActive !== false && (v.autoGenerate || Number(v.stock) > 0);

// كل الخصائص محددة ← التركيبة معروفة بالضبط: إن لم تكن موجودة ومتوفرة فلا بديل لها.
// البحث عن أقرب تركيبة متوفرة فقط لطلب بلا اختيار سابق.
function findVariantForAttrSelection(variants, currentAttrs, key, newValue) {
  const target = {};
  (currentAttrs || []).forEach(a => { target[attrKey(a)] = a.value; });
  target[key] = newValue;
  const exact = (variants || []).find(
    v => Array.isArray(v.name) && v.name.length > 0 && v.name.every(a => target[attrKey(a)] === a.value)
  );
  if (exact) return variantAvailable(exact) ? exact : null;
  const complete = getVariantAttributeGroups(variants).every(g => target[g.key] !== undefined && target[g.key] !== '');
  if (complete) return null;
  return (variants || []).find(v => variantAvailable(v) && Array.isArray(v.name) && v.name.some(a => attrKey(a) === key && a.value === newValue)) || null;
}

// أولوية الفحص: offer.shippingFree > product.shippingFree > عتبة store (نفس منطق §19 في ثيمات المتجر)
function isItemFreeShipping(item) {
  return !!(item?.offer?.shippingFree || item?.product?.shippingFree);
}

// الإضافات بكمية مستقلة (separate): سعرها × كميتها مضاف لسطر الطلب فوق سعر المنتج × كميته
const addonsExtra = (it) => (it?.addons || []).reduce((s, a) => s + (a.separate ? Number(a.price || 0) * Number(a.qty || 1) : 0), 0);

function getItemsTotal(items) {
  return (items || []).reduce((s, it) => s + (parseFloat(it.finalPrice || 0) * (it.quantity || 1)) + addonsExtra(it), 0);
}

// خلفية/لون صريحان على <option> — color-scheme لوحده غير كافٍ لضمان تباين مقروء
// داخل نافذة popup الأصلية على بعض المتصفحات/الأنظمة (خصوصاً Linux/GTK)
const OPTION_CLS = 'bg-white dark:bg-zinc-900 text-gray-900 dark:text-white';

function getOrderFreeShipping(cart) {
  if (!cart) return false;
  if ((cart.items || []).some(isItemFreeShipping)) return true;
  const store = cart.store;
  if (store?.supportFreeShipping && store?.freeShippingMinAmount != null) {
    return getItemsTotal(cart.items) >= parseFloat(store.freeShippingMinAmount);
  }
  return false;
}

// نقطة البداية لطلب جديد من الداشبورد (/dashboard/orders/new)
const EMPTY_ORDER = {
  customerName: '', customerPhone: '', customerEmail: '', customerWhatsapp: '',
  customerWilayaId: null, customerCommuneId: null,
  priceShip: 0, typeShip: 'home', status: 'pending', isDigital: false, items: [],
};

export default function OrderEditPage({ isNew = false }) {
  const { t, i18n } = useTranslation('translation', { keyPrefix: 'orders' });
  const isRtl = i18n.dir() === 'rtl';
  const { id } = useParams();
  const cartId = id

  console.log(cartId);

  const navigate = useNavigate();
  const location = useLocation();
  // صفحة الإنشاء/التعديل لمن يملك «إدارة الطلبات» فقط — عضو العرض يكتفي بالعرض السريع في القائمة
  const { selectedProject } = useOutletContext() || {};
  const canManage = can(selectedProject, 'order.manage');
  useEffect(() => { if (!canManage) navigate('/dashboard/orders', { replace: true }); }, [canManage, navigate]);

  const [editedCart, setEditedCart] = useState(null);
  const [originalCart, setOriginalCart] = useState(null);
  const [reasonFor, setReasonFor] = useState(null); // سبب اختياري بعد تغيير الحالة
  const [notesKey, setNotesKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [wilayasData, setWilayaData] = useState([]);
  const [communes, setCommunes] = useState([]);
  const [productOptions, setProductOptions] = useState({});
  const [hasChanges, setHasChanges] = useState(false);
  const [error, setError] = useState(null);

  const [addItems, setItems] = useState([]);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  // القطعة المفتوحة للتعديل («بطاقة-قطعة»): سطر ملخص لكل قطعة، و«تعديل» يفتح خياراتها وحدها
  const [openPiece, setOpenPiece] = useState('');

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatPrice = (price) => {
    return new Intl.NumberFormat(isRtl ? 'ar-DZ' : 'en-US', {
      style: 'currency',
      currency: 'DZD',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleSelectProduct = async (product) => {
    const price = parseFloat(product.price || 0);

    // إنشاء عنصر جديد بهيكل البيانات المتوقع في السلة
    const newItem = {
      id: `new-${Date.now()}`, // توليد معرف فريد مؤقت للعنصر الجديد
      productId: product.id,
      product: {
        ...product,
        imagesProduct: [{ imageUrl: product.image }] // مطابقة هيكل البيانات للصور
      },
      quantity: 1,
      initPrice: price,
      finalPrice: price,
      itemTotal: price,
      variantDetailId: null,
      offerId: null
    };

    // إضافة المنتج الجديد إلى مصفوفة العناصر الحالية
    setEditedCart(prev => ({
      ...prev,
      // طلب جديد: نوعه (رقمي/عادي) يحدده أول منتج يُضاف
      isDigital: isNew && !prev.items?.length ? !!product.isDigital : prev.isDigital,
      items: [...(prev.items || []), newItem]
    }));

    // جلب خيارات المتغيرات والعروض للمنتج الجديد فور إضافته
    await fetchProductOptions([newItem]);

    setIsProductModalOpen(false);
    setSearchQuery(''); // تنظيف البحث للمرة القادمة
  };



  const token = getAccessToken();
  const storeId = localStorage.getItem('storeId');

  useEffect(() => {
    const getProduct = async () => {
      try {
        const response = await axios.get(`${baseURL}/stores/${storeId}/products`, {
          headers: { Authorization: `bearer ${token}` }
        });
        const listProduct = response.data.products.map(p => ({
          id: p.id,
          name: p.name,
          price: p.price,
          image: p.imagesProduct[0]?.imageUrl,
          isDigital: p.isDigital,
          shippingFree: p.shippingFree,
        }));
        setProducts(listProduct);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };
    if (storeId) getProduct();
  }, [storeId, token]);

  useEffect(() => {
    axios.get(`${baseURL}/shipping/get-shipping`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => setWilayaData(r.data || []))
      .catch(e => console.error('Failed to load wilayas:', e));
  }, [token]);


  const fetchOrderData = useCallback(async () => {
    if (isNew) {
      const draft = location.state?.draft; // من «الطلبات المتروكة»
      setEditedCart(draft ? { ...EMPTY_ORDER, customerName: draft.name || '', customerPhone: draft.phone || '' } : EMPTY_ORDER);
      setOriginalCart(EMPTY_ORDER);
      setLoading(false);
      return;
    }
    if (!cartId) return;
    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.get(`${baseURL}/orders/get-one/${cartId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log(data);

      const cartData = Array.isArray(data) ? data[0] : data;

      const initialCart = {
        ...cartData,
        customerWilayaId: cartData.customerWilayaId ?? cartData.customerWilaya?.id,
        customerCommuneId: cartData.customerCommuneId ?? cartData.customerCommune?.id,
        priceShip: parseFloat(cartData.priceShip || 0),
        typeShip: cartData.typeShip || 'home',
        status: cartData.status || cartData.items?.[0]?.status || 'pending',
        items: (cartData.items || []).map(item => {
          const baseTotal = Number(item.totalPrice || 0) - Number(item.priceShip || 0);
          const initPrice = item.quantity > 0 ? baseTotal / item.quantity : baseTotal;
          return {
            ...item,
            initPrice,
            itemTotal: baseTotal,
            finalPrice: item.finalPrice || item.product?.price || 0
          };
        })
      };

      setEditedCart(initialCart);
      setOriginalCart(JSON.parse(JSON.stringify(initialCart)));

      if (initialCart.customerWilaya?.id) {
        fetchCommunes(initialCart.customerWilaya.id);
      }

      await fetchProductOptions(cartData.items || []);

    } catch (e) {
      console.error('Failed to load order:', e);
      setError(t('edit.load_error'));
    } finally {
      setLoading(false);
    }
  }, [cartId, token, t, isNew]);

  useEffect(() => {
    fetchOrderData();
  }, [fetchOrderData]);

  useEffect(() => {
    if (!editedCart || !originalCart) return;
    setHasChanges(JSON.stringify(editedCart) !== JSON.stringify(originalCart));
  }, [editedCart, originalCart]);

  const fetchCommunes = async (wilayaId) => {
    if (!wilayaId) return;
    try {
      const { data } = await axios.get(
        `${baseURL}/shipping/get-communes/${wilayaId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log(data);

      setCommunes(data || []);
    } catch (e) {
      console.error('Failed to load communes:', e);
      setCommunes([]);
    }
  };

  const fetchProductOptions = async (items) => {
    const ids = [...new Set(items.map(i => i.productId).filter(Boolean))];
    if (ids.length === 0) return;

    const opts = { ...productOptions };

    await Promise.all(ids.map(async pid => {
      if (!opts[pid]) {
        try {
          const [vR, oR] = await Promise.all([
            axios.get(`${baseURL}/products/${pid}/variants`, {
              headers: { Authorization: `Bearer ${token}` }
            }),
            axios.get(`${baseURL}/products/${pid}/offers`, {
              headers: { Authorization: `Bearer ${token}` }
            }),
          ]);
          opts[pid] = { variants: vR.data || [], offers: oR.data || [] };
        } catch (e) {
          console.error(`Failed to load options for product ${pid}:`, e);
          opts[pid] = { variants: [], offers: [] };
        }
      }
    }));

    setProductOptions(opts);
  };

  const handleGeneralChange = (field, value) => {
    setEditedCart(prev => ({ ...prev, [field]: value }));
    if (field === 'customerWilayaId') fetchCommunes(value);
  };

  const handleWilayaChange = (wilayaId) => {
    const w = wilayasData.find(x => x.id === parseInt(wilayaId));
    if (!w) return;

    const priceShip = editedCart.typeShip === 'office'
      ? parseFloat(w.livraisonOfice || 0)
      : parseFloat(w.livraisonHome || 0);

    setEditedCart(prev => ({
      ...prev,
      customerWilayaId: parseInt(wilayaId),
      customerCommuneId: null,
      customerWilaya: w,
      priceShip,
    }));

    fetchCommunes(wilayaId);
  };

  const handleChangeTypeShip = (typeShip) => {
    const w = wilayasData.find(x => x.id === parseInt(editedCart.customerWilayaId));
    if (!w) {
      handleGeneralChange('typeShip', typeShip);
      return;
    }

    const priceShip = typeShip === 'office'
      ? parseFloat(w.livraisonOfice || 0)
      : parseFloat(w.livraisonHome || 0);

    setEditedCart(prev => ({ ...prev, typeShip, priceShip }));
  };

  const handleItemChange = (itemId, field, value) => {
    setEditedCart(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (item.id !== itemId) return item;

        let updatedItem = { ...item, [field]: value };

        if (field === 'variantDetailId') {
          const v = productOptions[item.productId]?.variants.find(
            x => String(x.id) === String(value)
          );
          if (v && v.price > -1) updatedItem.finalPrice = parseFloat(v.price);
          updatedItem.variantDetail = v;
        }

        if (field === 'offerId') {
          const o = productOptions[item.productId]?.offers.find(
            x => String(x.id) === String(value)
          );
          if (o) {
            updatedItem.finalPrice = parseFloat(o.price);
            updatedItem.offer = o;
          } else {
            const basePrice = updatedItem.variantDetail?.price > -1
              ? updatedItem.variantDetail.price
              : updatedItem.product?.price || 0;
            updatedItem.finalPrice = parseFloat(basePrice);
            updatedItem.offer = null;
          }
        }

        updatedItem.itemTotal = updatedItem.finalPrice * updatedItem.quantity + addonsExtra(updatedItem);
        return updatedItem;
      })
    }));
  };

  const handleVariantAttrChange = (item, key, newValue) => {
    const variants = productOptions[item.productId]?.variants || [];
    const currentAttrs = Array.isArray(item.variantDetail?.name) ? item.variantDetail.name : [];
    const match = findVariantForAttrSelection(variants, currentAttrs, key, newValue);
    if (match) handleItemChange(item.id, 'variantDetailId', match.id);
  };

  const handleDeleteItem = (itemId) => {
    if (isNew) {
      setEditedCart(prev => {
        const items = prev.items.filter(item => item.id !== itemId);
        return { ...prev, items, isDigital: items.length ? prev.isDigital : false };
      });
      return;
    }
    if (editedCart.items.length <= 1) {
      alert(t('edit.cannot_delete_last_item'));
      return;
    }

    if (window.confirm(t('edit.confirm_delete_item'))) {
      // 1. حساب القائمة الجديدة
      const updatedItems = editedCart.items.filter(item => item.id !== itemId);

      // 2. تحديث الواجهة
      setEditedCart(prev => ({
        ...prev,
        items: updatedItems
      }));

      // 3. إرسال القائمة الجديدة فوراً للباك إند
      handleSave(true, updatedItems);
    }
  };

  // منتج جديد في الطلب وله عروض: يأخذ شكل بطاقة العرض بأول عرض (إلا إن اختار التاجر «بدون عرض»)
  useEffect(() => {
    if (!editedCart?.items?.length) return;
    const pending = editedCart.items.filter((it) => String(it.id).startsWith('new-') && !it.offerId && !it.noOffer && productOptions[it.productId]?.offers?.length);
    if (!pending.length) return;
    setEditedCart((prev) => ({
      ...prev,
      items: prev.items.flatMap((it) => {
        if (!pending.some((x) => x.id === it.id)) return [it];
        const o = productOptions[it.productId].offers[0];
        return offerLines(resizePieces(expandPieces([it]), 1, Number(o.quantity) || 1), o);
      }),
    }));
  }, [editedCart?.items, productOptions]);

  // ── بطاقة العرض في تعديل الطلب: العرض والكمية (عدد العروض) في رأسها، وقسم خيارات لكل عرض ──
  const updateGroup = (g, lines) => setEditedCart((prev) => {
    const ids = new Set(g.items.map((it) => it.id));
    const at = prev.items.findIndex((it) => ids.has(it.id));
    const rest = prev.items.filter((it) => !ids.has(it.id));
    rest.splice(at < 0 ? rest.length : at, 0, ...lines);
    return { ...prev, items: rest };
  });

  // لوحة الخيارات بنفس تصميم بطاقة المنتج العادية (دوائر اللون/الصورة، قائمة للنص)
  // منتج بدون عرض وله خيارات: رفع الكمية يضيف بطاقة لكل قطعة (خياراتها مستقلة)؛ بدون خيارات: الكمية كما كانت
  const setPlainQuantity = (item, qty) => {
    const hasVariants = (productOptions[item.productId]?.variants || []).length > 0;
    if (!hasVariants || item.offerId || qty <= 1) return handleItemChange(item.id, 'quantity', qty);
    setEditedCart((prev) => {
      const at = prev.items.findIndex((it) => it.id === item.id);
      const rest = prev.items.filter((it) => it.id !== item.id);
      rest.splice(at < 0 ? rest.length : at, 0, ...splitIntoPieces(item, qty));
      return { ...prev, items: rest };
    });
  };

  const renderVariantPanel = (variants, currentAttrs, onPick, title) => {
    const groups = getVariantAttributeGroups(variants);
    if (!groups.length) return null;
    return (
      <div className="rounded-xl border border-gray-100 dark:border-zinc-800 bg-gray-50/60 dark:bg-zinc-800/30 p-3.5 space-y-3">
        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-1">{title}</div>
        {groups.map(group => {
          const selectedValue = currentAttrs.find(a => attrKey(a) === group.key)?.value ?? '';
          const isSwatch = group.displayMode === 'color' || group.displayMode === 'image';
          const attrLabel = group.attrName || t('edit.attribute_fallback');
          return (
            <div key={group.key} className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-gray-600 dark:text-zinc-300 shrink-0">{attrLabel}</span>
              {isSwatch ? (
                <div className="flex flex-wrap justify-end gap-2.5">
                  {group.options.map(o => {
                    const isSel = selectedValue === o.value;
                    const available = isSel || !!findVariantForAttrSelection(variants, currentAttrs, group.key, o.value);
                    return (
                      <button key={o.value} type="button" disabled={!available}
                        title={available ? (o.label || undefined) : t('edit.option_unavailable')}
                        onClick={() => available && onPick(group.key, o.value)}
                        className={`relative w-9 h-9 rounded-full overflow-hidden ring-2 ring-offset-2 ring-offset-white dark:ring-offset-zinc-900 transition-all ${isSel ? 'ring-indigo-500' : 'ring-gray-200 dark:ring-zinc-700 hover:ring-gray-300'} ${available ? '' : 'opacity-35 cursor-not-allowed'}`}>
                        {!available && <span className="absolute inset-0 z-10 m-auto h-0.5 w-[140%] -ms-[20%] bg-rose-500 rotate-45" />}
                        {group.displayMode === 'color'
                          ? <span className="w-full h-full block" style={{ background: o.value }} />
                          : <img src={o.value} className="w-full h-full object-cover" alt="" />}
                        {isSel && (
                          <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                            <CheckCircle2 size={16} className="text-white" strokeWidth={2.5} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <select value={selectedValue} onChange={e => onPick(group.key, e.target.value)}
                  className="max-w-[55%] bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-sm font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all dark:[color-scheme:dark]">
                  {!selectedValue && <option value="" disabled className={OPTION_CLS}>{t('edit.choose_attr', { attr: attrLabel })}</option>}
                  {group.options.map(o => {
                    const available = selectedValue === o.value || !!findVariantForAttrSelection(variants, currentAttrs, group.key, o.value);
                    return <option key={o.value} value={o.value} disabled={!available} className={OPTION_CLS}>{o.value}{available ? '' : ` — ${t('edit.option_unavailable')}`}</option>;
                  })}
                </select>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // سطر القطعة: ملخص خياراتها وإضافاتها، وزر «تعديل» يفتح لوحة خياراتها وإضافاتها فقط
  const perPieceAddonsPrice = (addons) => (addons || []).reduce((s, a) => s + (a.separate ? 0 : Number(a.price || 0) * Number(a.qty || 1)), 0);
  const renderPieceRow = ({ rowKey, label, variants, cur, onPick, addonsList, pieceAddons, onAddon }) => {
    const isOpen = openPiece === rowKey;
    const groups = getVariantAttributeGroups(variants);
    const missing = groups.some((g) => !cur.find((a) => attrKey(a) === g.key));
    const colorPart = cur.find((a) => a.displayMode === 'color');
    // image-type option: its value is a picture URL — show the picture (and its name if any), never the URL as text
    const imagePart = cur.find((a) => a.displayMode === 'image');
    const text = cur.map((a) => (a.displayMode === 'color' || a.displayMode === 'image' ? (a.label || '') : a.value)).filter(Boolean).join(' · ');
    const added = (pieceAddons || []).filter((a) => !a.separate);
    return (
      <div key={rowKey} className="border-t border-gray-100 dark:border-zinc-800">
        <div className="flex items-center gap-3 py-2.5">
          <span className="w-16 shrink-0 text-xs font-bold text-gray-500 dark:text-zinc-400">{label}</span>
          <div className="flex-1 min-w-0 flex flex-wrap items-center gap-2 text-sm">
            {missing && <span className="font-bold text-amber-600 dark:text-amber-400">⚠ {t('edit.choose_options', 'اختر الخيارات')}</span>}
            {colorPart && <span className="w-3 h-3 rounded-full border border-gray-300 dark:border-zinc-600" style={{ background: colorPart.value }} />}
            {imagePart && <img src={imagePart.value} alt="" className="w-7 h-7 rounded-md object-cover ring-1 ring-gray-200 dark:ring-zinc-700" />}
            {text && <span className="font-semibold text-gray-900 dark:text-white">{text}</span>}
            {added.length > 0 && <span className="px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300 text-[11px] font-bold">+ {added.map((a) => `${a.name}${Number(a.qty) > 1 ? ` ×${a.qty}` : ''}`).join('، ')}</span>}
          </div>
          <button type="button" onClick={() => setOpenPiece(isOpen ? '' : rowKey)} aria-expanded={isOpen}
            className={`shrink-0 inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-bold transition-all ${isOpen ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-300' : 'border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-zinc-200 hover:bg-gray-50 dark:hover:bg-zinc-800'}`}>
            <Pencil size={13} /> {t('edit.edit', 'تعديل')}
          </button>
        </div>
        {isOpen && (
          <div className="mb-3 space-y-3">
            {renderVariantPanel(variants, cur, onPick, t('edit.variant_selected'))}
            {addonsList.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 px-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{t('edit.addons', 'الإضافات')}</span>
                {addonsList.map((ad) => {
                  const found = (pieceAddons || []).find((x) => x.id === ad.id);
                  const n = found ? Number(found.qty) || 1 : 0;
                  const max = Math.max(1, Math.floor(Number(ad.maxQty) || 1));
                  return (
                    <span key={ad.id} className="inline-flex items-center gap-1">
                      <button type="button" onClick={() => onAddon(ad, n ? 0 : 1)} aria-pressed={n > 0}
                        className={`px-2.5 py-1 rounded-full border text-[11px] font-bold transition-all ${n ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-zinc-300'}`}>
                        {n ? '✓ ' : '+ '}{ad.name}{Number(ad.price) ? ` (${Number(ad.price).toLocaleString()} DA)` : ''}
                      </button>
                      {n > 0 && max > 1 && (
                        <span className="inline-flex items-center rounded-full border border-orange-300 dark:border-orange-700/60 overflow-hidden" dir="ltr">
                          <button type="button" onClick={() => onAddon(ad, n - 1)} className="w-6 h-6 text-xs font-black text-orange-600">−</button>
                          <span className="w-5 text-center text-[11px] font-black">{n}</span>
                          <button type="button" disabled={n >= max} onClick={() => onAddon(ad, n + 1)} className="w-6 h-6 text-xs font-black text-orange-600 disabled:opacity-30">+</button>
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            )}
            <button type="button" onClick={() => setOpenPiece('')} className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">{t('edit.done', 'تم')}</button>
          </div>
        )}
      </div>
    );
  };

  // منتج بدون عرض وله خيارات: نفس البطاقة (صورة، اسم، سعر، حذف) وسطر للقطعة، و«+ قطعة أخرى»
  const renderPlainCard = (item) => {
    const pOpts = productOptions[item.productId] || { variants: [], offers: [] };
    const cur = Array.isArray(item.variantDetail?.name) ? item.variantDetail.name : [];
    const addonsList = (item.product?.addons || []).filter((a) => a && a.isActive !== false && a.name);
    const baseOf = (v) => parseFloat(v && v.price > -1 ? v.price : item.product?.price || 0);
    const replaceItem = (patch) => setEditedCart((prev) => ({ ...prev, items: prev.items.map((it) => (it.id === item.id ? { ...it, ...patch, itemTotal: Number(patch.finalPrice ?? it.finalPrice) * (it.quantity || 1) } : it)) }));
    const onPick = (key, value) => {
      const v = findVariantForAttrSelection(pOpts.variants, cur, key, value);
      if (!v) return;
      replaceItem({ variantDetailId: v.id, variantDetail: v, finalPrice: baseOf(v) + perPieceAddonsPrice(item.addons) });
    };
    const onAddon = (ad, qty) => {
      const max = Math.max(1, Math.floor(Number(ad.maxQty) || 1));
      const q = Math.max(0, Math.min(max, qty));
      const rest = (item.addons || []).filter((x) => !x.separate && x.id !== ad.id);
      const next = q > 0 ? [...rest, { id: ad.id, name: ad.name, price: Number(ad.price) || 0, ...(q > 1 ? { qty: q } : {}) }] : rest;
      replaceItem({ addons: next.length ? next : null, finalPrice: baseOf(item.variantDetail) + perPieceAddonsPrice(next) });
    };
    const addPiece = () => setEditedCart((prev) => {
      const at = prev.items.findIndex((it) => it.id === item.id);
      const items = [...prev.items];
      items.splice(at + 1, 0, { ...item, id: `new-${Date.now()}`, quantity: 1 });
      return { ...prev, items };
    });
    return (
      <div key={item.id} className="bg-white dark:bg-zinc-900 rounded-2xl px-5 pt-5 pb-2 border border-gray-100 dark:border-zinc-800 shadow-sm">
        <div className="flex gap-4 mb-3">
          <div className="relative w-15 h-15 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 ring-1 ring-gray-200/50">
            <img src={item.product?.imagesProduct?.[0]?.imageUrl || item.external?.image} alt="" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
            <h3 className="font-bold text-gray-900 dark:text-zinc-100 text-sm leading-tight line-clamp-2">{item.product?.name || lineName(item) || t('edit.product_unknown')}</h3>
            <VariantChips item={item} />
            <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">{Number(item.finalPrice || 0).toLocaleString()} <small className="text-[10px] font-bold">DA</small></span>
          </div>
          <button type="button" onClick={() => handleDeleteItem(item.id)} aria-label={t('edit.delete_item', 'حذف')}
            className="self-start p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-full transition-all">
            <Trash2 size={16} />
          </button>
        </div>
        {renderPieceRow({ rowKey: `p-${item.id}`, label: t('edit.options', 'الخيارات'), variants: pOpts.variants, cur, onPick, addonsList, pieceAddons: item.addons, onAddon })}
        <div className="border-t border-gray-100 dark:border-zinc-800 py-1.5">
          <button type="button" onClick={addPiece} className="h-9 px-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">+ {t('edit.add_piece', 'قطعة أخرى من نفس المنتج')}</button>
        </div>
      </div>
    );
  };

  const renderOfferCard = (g) => {
    const pOpts = productOptions[g.items[0].productId] || { variants: [], offers: [] };
    const per = Math.max(1, Number(g.offer.quantity) || 1);
    const pieces = expandPieces(g.items);
    const count = Math.max(1, Math.ceil(pieces.length / per));
    // حذف بطاقة عرض واحدة (لا يُحذف آخر منتج في الطلب)
    const removeUnit = (b) => {
      if (!isNew && editedCart.items.length - g.items.length + Math.max(0, pieces.length - per) <= 0) { alert(t('edit.cannot_delete_last_item')); return; }
      const rest = [...pieces.slice(0, b * per), ...pieces.slice(b * per + per)];
      updateGroup(g, offerLines(rest, g.offer));
    };
    // كل عرض مستقل: تغيير عرض البطاقة b وحدها (مثلاً tow الثانية ← one)، والبقية كما هي
    const setUnitOffer = (b, offerId) => {
      const seen = new Set();
      const before = offerLines(pieces.slice(0, b * per), g.offer, seen);
      const after = offerLines(pieces.slice(b * per + per), g.offer, seen);
      const unit = pieces.slice(b * per, b * per + per);
      const o = pOpts.offers.find((x) => String(x.id) === String(offerId));
      const mid = o
        ? offerLines(resizePieces(unit, 1, Number(o.quantity) || 1), o, seen)
        : unit.slice(0, 1).map((p) => {
          const price = parseFloat(p.variantDetail?.price > -1 ? p.variantDetail.price : p.product?.price || 0);
          return { ...p, id: `new-${Date.now()}-n${b}`, offerId: null, offer: null, noOffer: true, quantity: 1, finalPrice: price, itemTotal: price };
        });
      updateGroup(g, [...before, ...mid, ...after]);
    };
    // إضافات القطعة: تشغيل/إيقاف وكمية (حتى حد التاجر)، وسعرها لكل قطعة داخل سعر السطر
    const productAddons = (g.product?.addons || []).filter((a) => a && a.isActive !== false && a.name);
    const setPieceAddon = (k, addon, qty) => {
      const cur = (pieces[k].addons || []).filter((a) => !a.separate && a.id !== addon.id);
      const max = Math.max(1, Math.floor(Number(addon.maxQty) || 1));
      const q = Math.max(0, Math.min(max, qty));
      const next = q > 0 ? [...cur, { id: addon.id, name: addon.name, price: Number(addon.price) || 0, ...(q > 1 ? { qty: q } : {}) }] : cur;
      updateGroup(g, offerLines(pieces.map((p, x) => (x === k ? { ...p, addons: next.length ? next : null } : p)), g.offer));
    };
    const setPieceAttr = (k, key, value) => {
      const cur = Array.isArray(pieces[k].variantDetail?.name) ? pieces[k].variantDetail.name : [];
      const v = findVariantForAttrSelection(pOpts.variants, cur, key, value);
      if (!v) return;
      const next = pieces.map((p, x) => (x === k ? { ...p, variantDetailId: v.id, variantDetail: v } : p));
      updateGroup(g, offerLines(next, g.offer));
    };
    return (
      <Fragment key={g.key}>
        {Array.from({ length: count }, (_, b) => (
          <div key={b} className="bg-white dark:bg-zinc-900 rounded-2xl px-5 pt-5 pb-2 border border-gray-100 dark:border-zinc-800 shadow-sm">
            {/* نفس رأس بطاقة المنتج العادية: الصورة، الاسم والسعر، ثم العرض، ثم زر الحذف */}
            <div className="flex gap-4 mb-3">
              <div className="relative w-15 h-15 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 ring-1 ring-gray-200/50">
                <img src={g.product?.imagesProduct?.[0]?.imageUrl} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <h3 className="font-bold text-gray-900 dark:text-zinc-100 text-sm leading-tight line-clamp-2">{g.product?.name}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">
                    {Number(g.offer.price).toLocaleString()} <small className="text-[10px] font-bold">DA</small>
                  </span>
                  {/* العرض: شارة صغيرة بجانب السعر، والضغط يفتح قائمة العروض */}
                  <span className="relative inline-flex items-center">
                    <select value={g.offer.id} onChange={(e) => setUnitOffer(b, e.target.value)} aria-label={t('edit.offer_label')}
                      className="appearance-none cursor-pointer rounded-full border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-900/20 ps-2.5 pe-6 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 outline-none dark:[color-scheme:dark]">
                      <option value="" className={OPTION_CLS}>{t('edit.offer_none')}</option>
                      {pOpts.offers.map((o) => <option key={o.id} value={o.id} className={OPTION_CLS}>{o.name}</option>)}
                    </select>
                    <span aria-hidden="true" className="pointer-events-none absolute end-2 text-[9px] text-amber-600 dark:text-amber-400">▾</span>
                  </span>
                </div>
              </div>
              <button type="button" onClick={() => removeUnit(b)} aria-label={t('edit.delete_item', 'حذف')}
                className="self-start p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-full transition-all">
                <Trash2 size={16} />
              </button>
            </div>
            {pieces.slice(b * per, b * per + per).map((p, i) => {
              const k = b * per + i;
              return renderPieceRow({
                rowKey: `${g.key}-${k}`,
                label: per > 1 ? `${t('edit.piece', 'القطعة')} ${i + 1}` : t('edit.options', 'الخيارات'),
                variants: pOpts.variants,
                cur: Array.isArray(p.variantDetail?.name) ? p.variantDetail.name : [],
                onPick: (key, value) => setPieceAttr(k, key, value),
                addonsList: productAddons,
                pieceAddons: p.addons,
                onAddon: (ad, q) => setPieceAddon(k, ad, q),
              });
            })}
          </div>
        ))}
      </Fragment>
    );
  };

  const calculateTotals = () => {
    if (!editedCart) return { items: 0, shipping: 0, total: 0, freeShipping: false };
    const itemsTotal = getItemsTotal(editedCart.items);
    const freeShipping = getOrderFreeShipping(editedCart);
    const shipping = freeShipping ? 0 : parseFloat(editedCart.priceShip || 0);
    return {
      items: itemsTotal,
      shipping,
      total: itemsTotal + shipping,
      freeShipping,
    };
  };

  const handleSave = async (isDelete = false, itemsOverride = null) => {
    // استخدام القائمة الممررة (في حال الحذف) أو القائمة الحالية في الـ state
    const itemsToSave = itemsOverride || editedCart.items;

    !isDelete && setSaving(true);
    try {
      const finalPriceShip = getOrderFreeShipping({ ...editedCart, items: itemsToSave })
        ? 0
        : parseFloat(editedCart.priceShip || 0);

      const dtos = itemsToSave.map((item) => ({
        customerName: editedCart.customerName,
        customerPhone: editedCart.customerPhone,
        customerEmail: editedCart.customerEmail,
        customerWhatsapp: editedCart.customerWhatsapp,
        customerWilayaId: editedCart.customerWilayaId,
        customerCommuneId: editedCart.customerCommuneId,
        status: editedCart.status,
        typeShip: editedCart.typeShip,
        priceShip: finalPriceShip,

        productId: item.productId,
        quantity: item.quantity,
        variantDetailId: item.variantDetailId || null,
        offerId: item.offerId || null,
        finalPrice: item.finalPrice,
        // سطور العرض: إضافات كل قطعة (تكرار المعرّف = الكمية) — وإلا ينسخ الخادم إضافات أول سطر للمنتج
        ...(!(item.addons || []).some((a) => a.separate)
          ? { addonIds: (item.addons || []).flatMap((a) => Array(Math.max(1, Number(a.qty) || 1)).fill(a.id)) }
          : {}),
      }));

      await axios.patch(`${baseURL}/orders/${editedCart.id}`, dtos, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // سبب اختياري إن تغيّرت الحالة إلى ملغى/مرتجع/مؤجل/لا يرد
      if (originalCart && originalCart.status !== editedCart.status && asksReason(editedCart.status)) {
        setReasonFor({ orderId: editedCart.id, from: originalCart.status, to: editedCart.status, name: editedCart.customerName });
      }
      // تحديث الحالة المرجعية للمقارنة لاحقاً
      const newCartState = { ...editedCart, items: itemsToSave };
      setOriginalCart(JSON.parse(JSON.stringify(newCartState)));
      setHasChanges(false);

      if (!isDelete) {
        alert(t('edit.save_success'));
      }
    } catch (e) {
      console.error("Save Error:", e);
      alert(t('edit.save_failed'));
    } finally {
      setSaving(false);
    }
  };

  // إنشاء طلب جديد من الداشبورد — نفس endpoint طلبات المتجر، الحالة دائماً "قيد الانتظار"
  const handleCreate = async () => {
    const c = editedCart;
    const missing = [];
    if (!c.customerName?.trim()) missing.push(t('edit.customer_name'));
    if (!c.customerPhone?.trim()) missing.push(t('edit.customer_phone'));
    if (c.isDigital) {
      if (!c.customerEmail?.trim() && !c.customerWhatsapp?.trim()) missing.push(`${t('edit.customer_email')} / ${t('edit.customer_whatsapp')}`);
    } else {
      if (!c.customerWilayaId) missing.push(t('edit.wilaya'));
      if (!c.customerCommuneId) missing.push(t('edit.commune'));
    }
    if (!c.items.length) missing.push(t('edit.products_section_title'));
    if (missing.length) {
      alert(`${t('edit.create_missing')}\n- ${missing.join('\n- ')}`);
      return;
    }

    setSaving(true);
    try {
      const priceShip = getOrderFreeShipping(c) ? 0 : parseFloat(c.priceShip || 0);
      const dtos = c.items.map((item) => ({
        storeId,
        customerName: c.customerName.trim(),
        customerPhone: c.customerPhone.trim(),
        customerEmail: c.customerEmail?.trim() || undefined,
        customerWhatsapp: c.customerWhatsapp?.trim() || undefined,
        customerWilayaId: c.customerWilayaId || undefined,
        customerCommuneId: c.customerCommuneId || undefined,
        typeShip: c.typeShip,
        priceShip,
        priceLoss: 0,
        platform: 'dashboard',

        productId: item.productId,
        quantity: item.quantity || 1,
        variantDetailId: item.variantDetailId || undefined,
        offerId: item.offerId || undefined,
        finalPrice: parseFloat(item.finalPrice || 0),
        totalPrice: parseFloat(item.finalPrice || 0) * (item.quantity || 1),
      }));

      const { data } = await axios.post(`${baseURL}/orders`, dtos, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const newId = (data?.data || data)?.id;
      navigate(newId ? `/dashboard/orders/${newId}` : '/dashboard/orders', { replace: true });
    } catch (e) {
      console.error('Create Error:', e);
      const msg = e.response?.data?.message;
      alert(`${t('edit.create_failed')}${msg ? `\n${Array.isArray(msg) ? msg.join('\n') : msg}` : ''}`);
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    if (hasChanges) {
      if (window.confirm(t('edit.unsaved_changes'))) {
        navigate('/dashboard/orders');
      }
    } else {
      navigate('/dashboard/orders');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={40} className="animate-spin text-indigo-500" />
          <p className="text-gray-500 dark:text-zinc-400">{t('edit.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 flex items-center justify-center" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 shadow-lg border border-red-200 dark:border-red-900/30 max-w-md text-center">
          <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{t('edit.error_title')}</h2>
          <p className="text-gray-500 dark:text-zinc-400 mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            <button onClick={fetchOrderData} className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700">{t('edit.retry')}</button>
            <button onClick={() => navigate('/dashboard/orders')} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50">{t('edit.back')}</button>
          </div>
        </div>
      </div>
    );
  }

  if (!editedCart) return null;

  const statusOptions = Object.entries(StatusEnum)
    .filter(([, value]) => !editedCart.isDigital || !DIGITAL_HIDDEN_STATUSES.includes(value))
    .map(([, value]) => ({
      value,
      // "تم التوصيل" لا معنى له لمنتج رقمي — لا يوجد توصيل فعلي، فقط بيع.
      // القيمة المخزّنة في الـ backend تبقى 'delivered' كما هي، هذا تبديل
      // للتسمية المعروضة فقط.
      label: value === 'delivered' && editedCart.isDigital ? t('status.delivered_digital') : t(`status.${value}`),
    }));

  const totals = calculateTotals();
  const freeShippingMin = editedCart.store?.supportFreeShipping ? editedCart.store?.freeShippingMinAmount : null;
  const freeShippingRemaining = (!totals.freeShipping && freeShippingMin != null)
    ? Math.max(0, parseFloat(freeShippingMin) - totals.items)
    : 0;
  const statusMeta = STATUS_META[editedCart.status] || STATUS_META.pending;
  const shortId = (editedCart.cartId || editedCart.id || '').split('-')[0].toUpperCase();

  return (
    <div className='md:pb-20 '>
      <div className="min-h-screen bg-gray-50/50 dark:bg-zinc-950 pb-20" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          {isNew && (
            <div className="flex items-center gap-3 mb-6">
              <button onClick={handleBack} className="w-9 h-9 flex items-center justify-center rounded-xl border border-gray-200 dark:border-zinc-700 text-gray-500 hover:bg-gray-50 dark:hover:bg-zinc-800">
                <ArrowLeft size={16} className={isRtl ? 'rotate-180' : ''} />
              </button>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">{t('edit.new_order_title')}</h1>
            </div>
          )}
          {!isNew && editedCart.confirmationCompanyId && (
            <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 text-sm text-indigo-900 dark:text-indigo-200">
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-indigo-600" />
              <div>
                <p className="font-bold">{t('edit.locked_title', { name: editedCart.confirmationCompany?.name ?? '', defaultValue: 'هذه الطلبية عند شركة التأكيد {{name}}' })}</p>
                <p className="text-xs mt-1">
                  {['confirmed', 'shipping', 'delivered', 'returned'].includes(editedCart.status)
                    ? t('edit.locked_confirmed', 'أكدتها الشركة — يمكن فقط تغيير حالة الشحن من قائمة الطلبات.')
                    : t('edit.locked_queue', 'لتعديلها استرجعها أولاً من قائمة الطلبات (حدّدها ← استرجاع).')}
                </p>
              </div>
            </div>
          )}
          {/* نفس الزبون: طلبات سابقة/مكرر/نسبة إرجاع — للمعلومة فقط */}
          {!isNew && editedCart?.customerSignal && <CustomerSignalCard signal={editedCart.customerSignal} />}
          {/* طلب مخفي (حصة الخطة): لا يُعدَّل شيء فيه حتى يُكشف بدفع ثمنه */}
          {!isNew && editedCart?.customerHidden && (
            <div className="mb-6"><HiddenOrderNotice orderId={editedCart.id} fee={editedCart.quotaFee} onRevealed={() => window.location.reload()} /></div>
          )}
          <div inert={!isNew && !!editedCart?.customerHidden} className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${!isNew && editedCart?.customerHidden ? 'opacity-60 select-none' : ''}`}>
            <div className="lg:col-span-2 space-y-6">
              {/* بيانات الزبون */}
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-zinc-800 bg-gray-50/50">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-indigo-500" />
                    <h2 className="font-bold text-gray-900 dark:text-white">{t('edit.customer_section_title')}</h2>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">{t('edit.customer_name')}</label>
                      <input type="text" value={editedCart.customerName || ''} onChange={e => handleGeneralChange('customerName', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:border-indigo-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">{t('edit.customer_phone')}</label>
                      <input type="tel" dir="ltr" value={editedCart.customerPhone || ''} onChange={e => handleGeneralChange('customerPhone', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:border-indigo-500 outline-none" />
                    </div>
                  </div>

                  {editedCart.isDigital ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">{t('edit.customer_email')}</label>
                        <input type="email" dir="ltr" value={editedCart.customerEmail || ''} onChange={e => handleGeneralChange('customerEmail', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:border-indigo-500 outline-none" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">{t('edit.customer_whatsapp')}</label>
                        <input type="tel" dir="ltr" value={editedCart.customerWhatsapp || ''} onChange={e => handleGeneralChange('customerWhatsapp', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:border-indigo-500 outline-none" />
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">{t('edit.wilaya')}</label>
                          <select value={editedCart.customerWilayaId || ''} onChange={e => handleWilayaChange(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:border-indigo-500 outline-none dark:[color-scheme:dark]">
                            <option value="" className={OPTION_CLS}>{t('edit.select_wilaya')}</option>
                            {wilayasData.map(w => <option key={w.id} value={w.id} className={OPTION_CLS}>{w.code ?? w.id} - {w.ar_name}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">{t('edit.commune')}</label>
                          <select value={editedCart.customerCommuneId || ''} onChange={e => handleGeneralChange('customerCommuneId', parseInt(e.target.value))} disabled={!communes.length} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white focus:border-indigo-500 outline-none disabled:opacity-50 dark:[color-scheme:dark]">
                            <option value="" className={OPTION_CLS}>{t('edit.select_commune')}</option>
                            {communes.map(c => <option key={c.id} value={c.id} className={OPTION_CLS}>{c.ar_name}</option>)}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">{t('edit.ship_type')}</label>
                        <div className="grid grid-cols-2 gap-3">
                          {[{ key: 'home', label: t('edit.ship_home'), icon: '🏠' }, { key: 'office', label: t('edit.ship_office'), icon: '🏢' }].map(o => (
                            <button key={o.key} onClick={() => handleChangeTypeShip(o.key)} className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 font-semibold text-sm transition-all ${editedCart.typeShip === o.key ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                              <span>{o.icon}</span>{o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {!isNew && <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">{t('edit.status_label')}</label>
                    <select value={editedCart.status} onChange={e => handleGeneralChange('status', e.target.value)} className="w-full px-4 py-3 rounded-xl border-2 font-semibold text-sm outline-none dark:[color-scheme:dark]" style={{ borderColor: `${statusMeta.color}40`, color: statusMeta.color, backgroundColor: statusMeta.bg }}>
                      {statusOptions.map(o => <option key={o.value} value={o.value} className={OPTION_CLS}>{o.label}</option>)}
                    </select>
                    <ConfirmedByLine order={originalCart ?? editedCart} />
                  </div>}
                </div>
              </div>

              {editedCart?.quotaState === 'test' && (
                <div className="rounded-2xl border-2 border-gray-300 dark:border-zinc-600 bg-gray-50 dark:bg-zinc-800/60 px-5 py-3 text-sm font-bold text-gray-600 dark:text-zinc-300">🧪 {t('list.test_order_hint')}</div>
              )}

              {/* من أين جاء الزبون */}
              {!isNew && editedCart?.source?.channel && (
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-5 py-3 text-sm">
                  <span className="text-xs font-semibold text-gray-500">{t('sources.h_source')}:</span>
                  <SourceBadge source={editedCart.source} />
                  {[editedCart.source.campaign, editedCart.source.content, editedCart.source.ref].filter(Boolean).map((x) => <span key={x} className="text-xs font-semibold text-gray-700 dark:text-zinc-300">{x}</span>)}
                </div>
              )}

              {/* سجل الطلب: ملاحظات المتجر والمؤكّدين */}
              {!isNew && editedCart?.id && <OrderNotesPanel orderId={editedCart.id} reloadKey={notesKey} />}

              {/* المنتجات */}
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 overflow">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-zinc-800 bg-gray-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingBag size={16} className="text-indigo-500" />
                    <h2 className="font-bold text-gray-900 dark:text-white">{t('edit.products_section_title')}</h2>
                    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-xs font-semibold">{editedCart.items.length}</span>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  {/* سطور العرض الواحد في صندوق: اسم العرض وسعره والمنتج، وتحته بطاقة كل سطر للتعديل */}
                  {(() => {
                    const renderItem = (item, idx) => {
                      const pOpts = productOptions[item.productId] || { variants: [], offers: [] };
                      const attributeGroups = getVariantAttributeGroups(pOpts.variants);
                      const currentAttrs = Array.isArray(item.variantDetail?.name) ? item.variantDetail.name : [];
  
                      return (
                        <div key={item.id} className="group relative bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-gray-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all duration-300">
  
                          {/* الجزء العلوي: الصورة، الاسم وزر الحذف */}
                          <div className="flex gap-4 mb-5">
                            <div className="relative w-15 h-15 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 ring-1 ring-gray-200/50">
                              <img
                                src={item.product?.imagesProduct?.[0]?.imageUrl || item.external?.image}
                                alt=""
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                              />
                            </div>
  
                            <div className="flex-1 flex flex-col justify-between py-0.5">
                              <div className="flex justify-between items-center">
                                {/* the name is clamped to 2 lines: options and add-ons go below it, never inside (they'd be cut off) */}
                                <div className="min-w-0">
                                  <h3 className="font-bold text-gray-900 dark:text-zinc-100 text-sm leading-tight line-clamp-2">
                                    {item.product?.name || lineName(item) || item.productName || t('edit.product_unknown')}
                                  </h3>
                                  <VariantChips item={item} size="xs" />
                                  {item.addons?.length > 0 && (
                                    <span className="block mt-0.5 text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                                      + {item.addons.map(a => `${a.name}${Number(a.qty) > 1 ? ` ×${a.qty}` : ''}${Number(a.price) ? ` (${Number(a.price).toLocaleString()} DA)` : ''}`).join('، ')}
                                    </span>
                                  )}
                                </div>
                                <button
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-full transition-all"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
  
                              <div className="flex items-center flex-wrap gap-2">
                                <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">
                                  {parseFloat(item.finalPrice || 0).toLocaleString()} <small className="text-[10px] font-bold">DA</small>
                                </span>
                                {item.quantity > 1 && (
                                  <span className="text-xs text-gray-400 line-through">
                                    {parseFloat(item.itemTotal || 0).toLocaleString()} DA
                                  </span>
                                )}
                                {isItemFreeShipping(item) && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold border border-emerald-200 dark:border-emerald-800">
                                    🚚 {t('edit.free_shipping_badge')}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
  
                          {/* أدوات التحكم: الكمية، العرض، والمتغير */}
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                              {/* حقل الكمية بتصميم أنظف */}
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-1">{t('edit.quantity')}</label>
                                <div className="relative">
                                  <input
                                    type="number"
                                    min="1"
                                    value={item.quantity || 1}
                                    onChange={e => setPlainQuantity(item, parseInt(e.target.value) || 1)}
                                    className="w-full bg-gray-50 dark:bg-zinc-800/50 border-none rounded-xl px-4 py-2.5 text-sm font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 transition-all"
                                  />
                                </div>
                              </div>
  
                              {/* اختيار العرض */}
                              {pOpts.offers.length > 0 && (
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-1">{t('edit.offer_label')}</label>
                                  <select
                                    value={item.offerId || ''}
                                    onChange={e => handleItemChange(item.id, 'offerId', e.target.value)}
                                    className="w-full bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-xl px-2 py-2.5 text-[11px] font-bold text-amber-700 dark:text-amber-400 focus:ring-2 focus:ring-amber-500/20 outline-none appearance-none dark:[color-scheme:dark]"
                                  >
                                    <option value="" className={OPTION_CLS}>{t('edit.offer_none')}</option>
                                    {pOpts.offers.map(o => <option key={o.id} value={o.id} className={OPTION_CLS}>{o.name}</option>)}
                                  </select>
                                </div>
                              )}
                            </div>
  
                            {/* اختيار المتغير (Variant) — سطر منفصل لكل خاصية */}
                            {attributeGroups.length > 0 && (
                              <div className="rounded-xl border border-gray-100 dark:border-zinc-800 bg-gray-50/60 dark:bg-zinc-800/30 p-3.5 space-y-3">
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-1">{t('edit.variant_selected')}</div>
                                {attributeGroups.map(group => {
                                  const selectedAttr = currentAttrs.find(a => attrKey(a) === group.key);
                                  const selectedValue = selectedAttr?.value ?? '';
                                  const isSwatch = group.displayMode === 'color' || group.displayMode === 'image';
                                  const attrLabel = group.attrName || t('edit.attribute_fallback');
                                  return (
                                    <div key={group.key} className="flex items-center justify-between gap-3">
                                      <span className="text-xs font-semibold text-gray-600 dark:text-zinc-300 shrink-0">
                                        {attrLabel}
                                      </span>
                                      {isSwatch ? (
                                        <div className="flex flex-wrap justify-end gap-2.5">
                                          {group.options.map(o => {
                                            const isSel = selectedValue === o.value;
                                            // غير متوفر مع الخيارات الأخرى = لا يمكن اختياره (المختار حالياً يبقى ظاهراً)
                                            const available = isSel || !!findVariantForAttrSelection(pOpts.variants, currentAttrs, group.key, o.value);
                                            return (
                                              <button
                                                key={o.value}
                                                type="button"
                                                disabled={!available}
                                                title={available ? (o.label || undefined) : t('edit.option_unavailable')}
                                                onClick={() => available && handleVariantAttrChange(item, group.key, o.value)}
                                                className={`relative w-9 h-9 rounded-full overflow-hidden ring-2 ring-offset-2 ring-offset-white dark:ring-offset-zinc-900 transition-all ${isSel ? 'ring-indigo-500' : 'ring-gray-200 dark:ring-zinc-700 hover:ring-gray-300'} ${available ? '' : 'opacity-35 cursor-not-allowed'}`}
                                              >
                                                {!available && <span className="absolute inset-0 z-10 m-auto h-0.5 w-[140%] -ms-[20%] bg-rose-500 rotate-45" />}
                                                {group.displayMode === 'color'
                                                  ? <span className="w-full h-full block" style={{ background: o.value }} />
                                                  : <img src={o.value} className="w-full h-full object-cover" alt="" />
                                                }
                                                {isSel && (
                                                  <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                                                    <CheckCircle2 size={16} className="text-white" strokeWidth={2.5} />
                                                  </span>
                                                )}
                                              </button>
                                            );
                                          })}
                                        </div>
                                      ) : (
                                        <select
                                          value={selectedValue}
                                          onChange={e => handleVariantAttrChange(item, group.key, e.target.value)}
                                          className="max-w-[55%] bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-sm font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all dark:[color-scheme:dark]"
                                        >
                                          {!selectedValue && <option value="" disabled className={OPTION_CLS}>{t('edit.choose_attr', { attr: attrLabel })}</option>}
                                          {group.options.map(o => {
                                            const available = selectedValue === o.value || !!findVariantForAttrSelection(pOpts.variants, currentAttrs, group.key, o.value);
                                            return (
                                              <option key={o.value} value={o.value} disabled={!available} className={OPTION_CLS}>
                                                {o.value}{available ? '' : ` — ${t('edit.option_unavailable')}`}
                                              </option>
                                            );
                                          })}
                                        </select>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
  
                          </div>
  
                        </div>
                      );
                    };
                    // منتج له خيارات (بلا عرض): البطاقة المختصرة؛ بلا خيارات: البطاقة السابقة بكميتها
                    const hasOptions = (it) => !it.offerId && (productOptions[it.productId]?.variants || []).length > 0;
                    return groupOfferItems(editedCart.items).map((g, gi) => g.type !== 'item' ? renderOfferCard(g) : hasOptions(g.item) ? renderPlainCard(g.item) : renderItem(g.item, gi));
                  })()}

                  {!editedCart.isDigital && (
                    <button
                      onClick={() => setIsProductModalOpen(true)}
                      className="group relative w-full h-40 bg-white dark:bg-zinc-900/40 border-2 border-dashed border-gray-300 dark:border-zinc-700 hover:border-indigo-500 dark:hover:border-indigo-400 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 rounded-2xl transition-all duration-300 flex flex-col items-center justify-center gap-4 active:scale-[0.98] overflow-hidden"
                    >
                      {/* حاوية الأيقونة المركزية */}
                      <div className="relative">
                        {/* تم تغيير bg-white إلى bg-amber-50 لزيادة التباين مع الأيقونة */}
                        <div className="w-16 h-16 bg-amber-50 dark:bg-amber-400/10 border-2 border-dashed border-amber-400 rounded-full flex items-center justify-center transition-all duration-500 group-hover:rotate-90 group-hover:scale-110 group-hover:border-solid group-hover:bg-amber-400">
                          <Plus size={32} className="text-amber-500 transition-colors duration-300 group-hover:text-white" />
                        </div>

                        {/* تأثير النبض الضوئي خلف الأيقونة */}
                        <div className="absolute inset-0 bg-amber-400 rounded-full animate-ping opacity-0 group-hover:opacity-20" />
                      </div>

                      <div className="text-center z-10">
                        <span className="block text-sm font-black text-gray-900 dark:text-zinc-100 uppercase tracking-wide">
                          {t('edit.add_product_title')}
                        </span>
                        <span className="text-[11px] text-gray-400 dark:text-zinc-500 font-medium mt-1 block">
                          {t('edit.add_product_subtitle')}
                        </span>
                      </div>

                      {/* خلفية جمالية عند التحويم (Gradient Shine) */}
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* الملخص */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-4">
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 dark:border-zinc-800 bg-gray-50/50">
                    <h2 className="font-bold text-gray-900 dark:text-white">{t('edit.summary_title')}</h2>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex justify-between text-sm"><span className="text-gray-500">{t('edit.items_count')}</span><span className="font-semibold">{editedCart.items.length}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-gray-500">{t('edit.items_total')}</span><span className="font-semibold">{parseFloat(totals.items).toLocaleString()} DA</span></div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">{t('edit.shipping_cost')}</span>
                      {totals.freeShipping ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">🚚 {t('edit.free_shipping_badge')}</span>
                      ) : (
                        <span className="font-semibold">{parseFloat(totals.shipping).toLocaleString()} DA</span>
                      )}
                    </div>
                    <div className="h-px bg-gray-200" />
                    <div className="flex justify-between"><span className="text-sm font-bold uppercase">{t('edit.total')}</span><span className="text-2xl font-black text-emerald-600">{parseFloat(totals.total).toLocaleString()} DA</span></div>

                    {totals.freeShipping ? (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs font-semibold">
                        🎉 {t('edit.free_shipping_reached')}
                      </div>
                    ) : (freeShippingRemaining > 0 && (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-xs font-semibold">
                        {t('edit.free_shipping_remaining', { amount: `${parseFloat(freeShippingRemaining).toLocaleString()} DA` })}
                      </div>
                    ))}
                  </div>
                </div>

                {!isNew && <div className="bg-indigo-50 rounded-2xl border border-indigo-100 p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center"><Package size={14} className="text-indigo-600" /></div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-indigo-900">{t('edit.order_number')}</p>
                      <p className="text-xs text-indigo-600/70 font-mono break-all">{editedCart.id}</p>
                    </div>
                  </div>
                  {editedCart.createdAt && (
                    <div className="flex items-start gap-3 mt-3 pt-3 border-t border-indigo-100">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0"><Calendar size={14} className="text-indigo-600" /></div>
                      <div>
                        <p className="text-sm font-semibold text-indigo-900">{t('edit.order_date')}</p>
                        <p className="text-xs text-indigo-600/80">{formatOrderDate(editedCart.createdAt, i18n.language)}</p>
                        <p className="text-[11px] text-indigo-500/70">{timeAgo(editedCart.createdAt, i18n.language)}</p>
                      </div>
                    </div>
                  )}
                </div>}

                <div className="flex flex-col items-center gap-3 mt-10">

                  {isNew ? (
                    <button onClick={handleCreate} disabled={saving || !editedCart.items.length} className="flex w-full justify-center items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-semibold text-sm transition-all shadow-lg">
                      {saving ? <><Loader2 size={16} className="animate-spin" /> {t('edit.creating')}</> : <><Plus size={16} /> {t('edit.create')}</>}
                    </button>
                  ) : (
                    <button onClick={handleSave} disabled={saving || !hasChanges || !!editedCart.confirmationCompanyId} className="flex w-full justify-center items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-semibold text-sm transition-all shadow-lg">
                      {saving ? <><Loader2 size={16} className="animate-spin" /> {t('edit.saving')}</> : <><Save size={16} /> {t('edit.save')}</>}
                    </button>
                  )}
                  {hasChanges && !isNew && (
                    <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-600 text-xs font-semibold border border-amber-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      {t('edit.unsaved_badge')}
                    </span>
                  )}
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-zinc-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t('edit.select_product_title')}</h2>
              <button onClick={() => setIsProductModalOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <div className="p-4 border-b border-gray-200 dark:border-zinc-800">
              <div className="relative">
                <Search className={`absolute ${isRtl ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400`} size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('edit.search_placeholder')}
                  className={`w-full ${isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white`}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-2">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map(product => (
                    <button
                      key={product.id}
                      onClick={() => handleSelectProduct(product)}
                      className="w-full flex items-center gap-4 p-3 bg-gray-50 dark:bg-zinc-800 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all border border-transparent hover:border-indigo-200"
                    >
                      <img src={product.image} alt="" className="w-14 h-14 rounded-lg object-cover" />
                      <div className={`flex-1 ${isRtl ? 'text-right' : 'text-left'}`}>
                        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1 break-words max-w-full">
                          {product.name}
                        </h3>                        <p className="text-sm text-indigo-600">{formatPrice(product.price)}</p>
                      </div>
                      {selectedProduct?.id === product.id && <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center"><Check size={14} className="text-white" /></div>}
                    </button>
                  ))
                ) : (
                  <p className="text-center text-gray-500 py-4">{t('edit.no_products')}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ReasonModal change={reasonFor} onClose={() => setReasonFor(null)} onSaved={() => setNotesKey((k) => k + 1)} />
    </div>
  );
}