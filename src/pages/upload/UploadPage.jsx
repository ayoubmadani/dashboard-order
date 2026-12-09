import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { DndContext, PointerSensor, TouchSensor, KeyboardSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  AppWindow, ArrowLeft, Camera, CircleAlert, Clock, Image as ImageIcon, Images, Layers, LayoutPanelTop,
  Loader2, Package, QrCode, Smartphone, Star, Tag, Trash2, Upload, Folder, FolderInput, X,
} from 'lucide-react';
import { baseURL } from '../../constents/const.';

// صفحة رفع الصور (رابط مؤقت ينشئه Claude عبر MCP): بلا تسجيل دخول — الرمز في الرابط هو الإذن.
// مجلدات ← صور. الهاتف: من المعرض أو الكاميرا. الحاسوب: QR لفتح نفس الصفحة على الهاتف + مزامنة كل 3 ثوان.

const T = {
  ar: {
    dir: 'rtl', title: 'رفع الصور', for: 'لمتجر', scanTitle: 'امسح بهاتفك لترفع الصور من المعرض',
    scanSub: 'تفتح نفس الصفحة على الهاتف، وما ترفعه يظهر هنا فوراً.', folders: 'المجلدات', images: 'صورة',
    cancel: 'إلغاء',
    gallery: 'من المعرض', camera: 'التقاط صورة', pick: 'اختر صوراً أو اسحبها هنا', back: 'المجلدات',
    main: 'الرئيسية', fromPhone: 'من الهاتف', uploading: 'جارٍ رفع', failed: 'تعذر رفع', retry: 'أعد المحاولة',
    empty: 'لا صور بعد', delete: 'حذف', confirmDelete: 'حذف هذه الصورة؟', moveTo: 'نقل إلى…',
    expired: 'انتهت صلاحية هذا الرابط. اطلب من Claude رابطاً جديداً.', notFound: 'الرابط غير صالح.',
    expires: 'صالح حتى', done: 'عندما تنتهي، ارجع إلى Claude وقل «انتهيت».', dragHint: 'اسحب الصور لترتيبها — الأولى هي الرئيسية.',
    bulkHint: 'ضع هنا صور كل منتجاتك دفعة واحدة — Claude يجمعها في منتجات.', limit: 'الحد الأقصى',
    storeImages: 'صور المتجر', choose: 'اختر صورة', change: 'تغيير',
    hints: { logo: 'شعار متجرك — PNG بخلفية شفافة إن أمكن', favicon: 'مربع 512×512 — يظهر في تبويب المتصفح', hero: 'أفقية 1920×800 — أعلى الرئيسية على الحاسوب', heroMobile: 'عمودية 1080×1350 (4:5) — الغلاف على الهاتف' },
    kinds: { logo: 'شعار', favicon: 'شعار صغير', heroMobile: 'غلاف هاتف', hero: 'غلاف', products: 'دفعة منتجات', product: 'منتج', category: 'تصنيف', section: 'قسم', other: 'أخرى' },
  },
  fr: {
    dir: 'ltr', title: 'Envoi des photos', for: 'pour', scanTitle: 'Scannez avec votre téléphone pour envoyer depuis la galerie',
    scanSub: 'La même page s’ouvre sur le téléphone, et vos photos apparaissent ici aussitôt.', folders: 'Dossiers', images: 'photo(s)',
    cancel: 'Annuler',
    gallery: 'Galerie', camera: 'Prendre une photo', pick: 'Choisissez des photos ou déposez-les ici', back: 'Dossiers',
    main: 'Principale', fromPhone: 'Du téléphone', uploading: 'Envoi de', failed: 'Échec pour', retry: 'Réessayer',
    empty: 'Aucune photo', delete: 'Supprimer', confirmDelete: 'Supprimer cette photo ?', moveTo: 'Déplacer vers…',
    expired: 'Ce lien a expiré. Demandez un nouveau lien à Claude.', notFound: 'Lien invalide.',
    expires: 'Valable jusqu’au', done: 'Une fois terminé, revenez sur Claude et dites « terminé ».', dragHint: 'Glissez pour réordonner — la première est la principale.',
    bulkHint: 'Mettez ici les photos de tous vos produits — Claude les regroupe en produits.', limit: 'Maximum',
    storeImages: 'Images de la boutique', choose: 'Choisir une image', change: 'Changer',
    hints: { logo: 'Logo de votre boutique — PNG transparent si possible', favicon: 'Carré 512×512 — affiché dans l’onglet du navigateur', hero: 'Horizontale 1920×800 — haut de l’accueil sur ordinateur', heroMobile: 'Verticale 1080×1350 (4:5) — couverture sur mobile' },
    kinds: { logo: 'Logo', favicon: 'Petit logo', heroMobile: 'Couverture mobile', hero: 'Couverture', products: 'Lot produits', product: 'Produit', category: 'Catégorie', section: 'Section', other: 'Autre' },
  },
  en: {
    dir: 'ltr', title: 'Upload photos', for: 'for', scanTitle: 'Scan with your phone to upload from your gallery',
    scanSub: 'The same page opens on your phone, and your photos show up here right away.', folders: 'Folders', images: 'photo(s)',
    cancel: 'Cancel',
    gallery: 'Gallery', camera: 'Take a photo', pick: 'Choose photos or drop them here', back: 'Folders',
    main: 'Main', fromPhone: 'From phone', uploading: 'Uploading', failed: 'Failed', retry: 'Retry',
    empty: 'No photos yet', delete: 'Delete', confirmDelete: 'Delete this photo?', moveTo: 'Move to…',
    expired: 'This link has expired. Ask Claude for a new one.', notFound: 'Invalid link.',
    expires: 'Valid until', done: 'When you are done, go back to Claude and say “done”.', dragHint: 'Drag to reorder — the first one is the main photo.',
    bulkHint: 'Put the photos of all your products here at once — Claude groups them into products.', limit: 'Limit',
    storeImages: 'Store images', choose: 'Choose an image', change: 'Change',
    hints: { logo: 'Your store logo — transparent PNG if possible', favicon: 'Square 512×512 — shown in the browser tab', hero: 'Landscape 1920×800 — top of the home page on desktop', heroMobile: 'Portrait 1080×1350 (4:5) — cover on phones' },
    kinds: { logo: 'Logo', favicon: 'Small logo', heroMobile: 'Mobile cover', hero: 'Cover', products: 'Product batch', product: 'Product', category: 'Category', section: 'Section', other: 'Other' },
  },
};

const KIND_ICON = { logo: Star, favicon: AppWindow, hero: LayoutPanelTop, heroMobile: Smartphone, products: Layers, product: Package, category: Tag, section: ImageIcon, other: Folder };
const POLL_MS = 3000;
const CONCURRENCY = 3;
const isTouch = () => typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent));

// ضغط في المتصفح قبل الرفع (صور الهاتف كبيرة): أطول ضلع 2000px، JPEG 0.85 — الخادم يحوّلها WebP بعد ذلك
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) || file.size < 400 * 1024) return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[a-z0-9]+$/i, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file; // المتصفح لا يقرأ الصيغة (HEIC مثلاً): نرسلها كما هي والخادم يتكفل
  }
}

const errText = (e) => {
  const m = e?.response?.data?.message;
  return Array.isArray(m) ? m.join(' — ') : m || e?.message || 'error';
};

// خانة بصورة واحدة (الشعار، الشعار الصغير، الغلاف، غلاف الهاتف): اختيار مباشر، والجديدة تستبدل القديمة
const SINGLE = ['logo', 'favicon', 'hero', 'heroMobile'];
const SLOT_BOX = {
  logo: 'aspect-[3/2]', favicon: 'aspect-square max-w-40 mx-auto', hero: 'aspect-[12/5]', heroMobile: 'aspect-[4/5] max-w-56 mx-auto',
};
function SlotCard({ f, t, touch, busy, onFiles, onDelete }) {
  const pick = useRef(null);
  const cam = useRef(null);
  const img = f.images[0];
  const Icon = KIND_ICON[f.kind] ?? ImageIcon;
  const contain = f.kind === 'logo' || f.kind === 'favicon';
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col gap-3">
      <div className="flex items-start gap-2">
        <span className="w-8 h-8 shrink-0 grid place-items-center rounded-lg bg-violet-50 text-violet-700"><Icon size={16} /></span>
        <div className="min-w-0">
          <p className="font-bold">{f.name}</p>
          <p className="text-xs text-gray-500">{t.hints[f.kind]}</p>
        </div>
      </div>
      <button type="button" onClick={() => pick.current?.click()}
        className={`relative w-full ${SLOT_BOX[f.kind]} rounded-xl overflow-hidden border-2 ${img ? 'border-gray-200' : 'border-dashed border-gray-300'} ${contain ? 'bg-[repeating-conic-gradient(#f3f4f6_0_25%,#fff_0_50%)] bg-[length:16px_16px]' : 'bg-gray-100'} grid place-items-center hover:border-violet-400`}>
        {img
          ? <img src={img.url} alt="" className={`absolute inset-0 w-full h-full ${contain ? 'object-contain p-3' : 'object-cover'}`} />
          : <span className="flex flex-col items-center gap-1.5 text-gray-400 text-sm"><Upload size={24} /> {t.choose}</span>}
        {busy && <span className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 size={26} className="animate-spin text-violet-600" /></span>}
      </button>
      <div className="flex gap-2">
        <button type="button" onClick={() => pick.current?.click()}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-600 text-white text-sm font-semibold py-2.5 hover:bg-violet-700">
          <Images size={16} /> {img ? t.change : touch ? t.gallery : t.choose}
        </button>
        {touch && (
          <button type="button" onClick={() => cam.current?.click()} aria-label={t.camera}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gray-900 text-white text-sm font-semibold px-3 py-2.5">
            <Camera size={16} />
          </button>
        )}
        {img && (
          <button type="button" onClick={() => onDelete(img)} aria-label={t.delete}
            className="inline-flex items-center justify-center rounded-xl bg-red-50 text-red-600 px-3 py-2.5"><Trash2 size={16} /></button>
        )}
      </div>
      <input ref={pick} type="file" accept="image/*" hidden onChange={(e) => { onFiles(f.id, e.target.files); e.target.value = ''; }} />
      <input ref={cam} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { onFiles(f.id, e.target.files); e.target.value = ''; }} />
    </div>
  );
}

function SortableImage({ img, index, t, showPhone, folders, folderId, onDelete, onMove }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: img.id });
  const [menu, setMenu] = useState(false);
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : undefined }}
      className={`relative aspect-square rounded-xl overflow-hidden bg-gray-100 border ${index === 0 ? 'border-violet-500 ring-2 ring-violet-200' : 'border-gray-200'} ${isDragging ? 'opacity-70 shadow-xl' : ''}`}
    >
      <img src={img.url} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover select-none touch-none" draggable={false} {...attributes} {...listeners} />
      {index === 0 && (
        <span className="absolute bottom-1.5 end-1.5 inline-flex items-center gap-1 rounded-full bg-violet-600 text-white text-[11px] font-semibold px-2 py-0.5">
          <Star size={11} /> {t.main}
        </span>
      )}
      {showPhone && img.from === 'phone' && (
        <span className="absolute bottom-1.5 start-1.5 inline-flex items-center gap-1 rounded-full bg-black/60 text-white text-[11px] px-2 py-0.5">
          <Smartphone size={11} /> {t.fromPhone}
        </span>
      )}
      <div className="absolute top-1.5 end-1.5 flex gap-1">
        {folders.length > 1 && (
          <button type="button" onClick={() => setMenu((v) => !v)} aria-label={t.moveTo}
            className="w-8 h-8 grid place-items-center rounded-full bg-white/90 text-gray-700 shadow hover:bg-white">
            <FolderInput size={15} />
          </button>
        )}
        <button type="button" onClick={() => onDelete(img)} aria-label={t.delete}
          className="w-8 h-8 grid place-items-center rounded-full bg-white/90 text-red-600 shadow hover:bg-white">
          <Trash2 size={15} />
        </button>
      </div>
      {menu && (
        <div className="absolute inset-x-1.5 top-11 z-20 max-h-44 overflow-auto rounded-lg bg-white shadow-lg border border-gray-200 text-sm">
          {folders.filter((f) => f.id !== folderId).map((f) => (
            <button key={f.id} type="button" onClick={() => { setMenu(false); onMove(img, f.id); }}
              className="block w-full text-start px-3 py-2 hover:bg-gray-50 truncate">{f.name}</button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function UploadPage() {
  const { token } = useParams();
  const api = `${baseURL}/upload/${encodeURIComponent(token)}`;
  const [data, setData] = useState(null);
  const [error, setError] = useState(null); // 'notFound' | 'expired' | نص
  // id المجلد المفتوح (?folder= يفتحه مباشرة)
  const [open, setOpen] = useState(() => new URLSearchParams(window.location.search).get('folder'));
  const [queue, setQueue] = useState([]); // نسخة للعرض من jobs: {key, folderId, name, state:'wait'|'up'|'fail', file, err}
  const [over, setOver] = useState(false);
  const touch = useMemo(isTouch, []);
  const busy = useRef(0); // تعديلات جارية: لا نستبدل البيانات بنتيجة مزامنة قديمة
  const running = useRef(0);
  const galleryRef = useRef(null);
  const cameraRef = useRef(null);
  const t = T[data?.lang] ?? T.ar;

  const load = useCallback(async () => {
    try {
      const { data: d } = await axios.get(api);
      if (busy.current) return;
      setData((cur) => (cur && cur.rev === d.rev ? cur : d));
      if (d.expired) setError('expired');
    } catch (e) {
      const s = e?.response?.status;
      setError(s === 404 ? 'notFound' : s === 410 ? 'expired' : errText(e));
    }
  }, [api]);

  useEffect(() => {
    load();
    const id = setInterval(() => { if (document.visibilityState === 'visible') load(); }, POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  useEffect(() => {
    document.documentElement.lang = data?.lang ?? 'ar';
  }, [data?.lang]);

  // تعديل محلي فوري + طلب للخادم، ثم مزامنة
  const act = useCallback(async (local, request) => {
    busy.current++;
    if (local) setData((d) => (d ? local(structuredClone(d)) : d));
    try { await request(); } catch (e) { alert(errText(e)); } finally { busy.current--; load(); }
  }, [load]);

  // ── طابور الرفع (في ref: لا آثار جانبية داخل setState) ──
  const jobs = useRef([]);
  const syncQueue = () => setQueue([...jobs.current]);
  const pump = useCallback(() => {
    while (running.current < CONCURRENCY) {
      const job = jobs.current.find((x) => x.state === 'wait');
      if (!job) break;
      job.state = 'up';
      running.current++;
      (async () => {
        try {
          const fd = new FormData();
          fd.append('file', await shrink(job.file));
          fd.append('from', touch ? 'phone' : 'desktop');
          const { data: img } = await axios.post(`${api}/folders/${job.folderId}/images`, fd);
          setData((d) => d && { ...d, folders: d.folders.map((f) => (f.id === job.folderId && !f.images.some((i) => i.id === img.id) ? { ...f, images: [...f.images, img] } : f)) });
          jobs.current = jobs.current.filter((x) => x !== job);
        } catch (e) {
          job.state = 'fail';
          job.err = errText(e);
        } finally {
          running.current--;
          syncQueue();
          pump();
        }
      })();
    }
    syncQueue();
  }, [api, touch]);

  const addFiles = (folderId, files) => {
    const list = [...(files || [])].filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name));
    if (!list.length) return;
    jobs.current.push(...list.map((file, i) => ({ key: `${Date.now()}-${i}-${file.name}`, folderId, name: file.name, state: 'wait', file })));
    pump();
  };
  const retry = () => { jobs.current.forEach((x) => { if (x.state === 'fail') { x.state = 'wait'; x.err = null; } }); pump(); };
  const dropFailed = () => { jobs.current = jobs.current.filter((x) => x.state !== 'fail'); syncQueue(); };

  const folder = data?.folders.find((f) => f.id === open && !SINGLE.includes(f.kind));
  const slots = data?.folders.filter((f) => SINGLE.includes(f.kind)) ?? [];
  const groups = data?.folders.filter((f) => !SINGLE.includes(f.kind)) ?? [];
  // رابط فيه مجلد واحد فقط (صور المنتجات): يُفتح مباشرة
  const onlyGroup = data && data.folders.length === 1 && !SINGLE.includes(data.folders[0].kind) ? data.folders[0].id : null;
  useEffect(() => {
    if (onlyGroup && open === null) setOpen(onlyGroup);
  }, [onlyGroup, open]);
  const total = data?.folders.reduce((n, f) => n + f.images.length, 0) ?? 0;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = ({ active, over: o }) => {
    if (!folder || !o || active.id === o.id) return;
    const ids = folder.images.map((i) => i.id);
    const next = arrayMove(ids, ids.indexOf(active.id), ids.indexOf(o.id));
    act(
      (d) => { const f = d.folders.find((x) => x.id === folder.id); f.images = next.map((id) => f.images.find((i) => i.id === id)); return d; },
      () => axios.put(`${api}/folders/${folder.id}/order`, { imageIds: next }),
    );
  };

  const onDelete = (img) => {
    if (!window.confirm(t.confirmDelete)) return;
    act(
      (d) => { d.folders.forEach((f) => { f.images = f.images.filter((i) => i.id !== img.id); }); return d; },
      () => axios.delete(`${api}/images/${img.id}`),
    );
  };

  const onMove = (img, toId) => {
    const target = data.folders.find((f) => f.id === toId);
    act(
      (d) => { d.folders.forEach((f) => { f.images = f.images.filter((i) => i.id !== img.id); }); d.folders.find((f) => f.id === toId).images.push(img); return d; },
      () => axios.put(`${api}/folders/${toId}/order`, { imageIds: [...target.images.map((i) => i.id), img.id] }),
    );
  };

  const pending = queue.filter((x) => x.state !== 'fail');
  const failed = queue.filter((x) => x.state === 'fail');

  // ── حالات الخطأ ──
  if (error === 'notFound' || error === 'expired' || (error && !data)) {
    const msg = error === 'notFound' ? t.notFound : error === 'expired' ? t.expired : error;
    return (
      <div dir={t.dir} className="min-h-screen grid place-items-center bg-gray-50 text-gray-900 p-6" style={{ colorScheme: 'light' }}>
        <div className="max-w-sm text-center bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          {error === 'expired' ? <Clock className="mx-auto text-amber-500" size={40} /> : <CircleAlert className="mx-auto text-red-500" size={40} />}
          <p className="mt-4 font-semibold">{msg}</p>
        </div>
      </div>
    );
  }
  if (!data) {
    return <div className="min-h-screen grid place-items-center bg-gray-50"><Loader2 className="animate-spin text-violet-600" size={32} /></div>;
  }

  const expiresAt = new Date(data.expiresAt).toLocaleString(data.lang === 'ar' ? 'ar-DZ' : data.lang, { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div dir={t.dir} className="min-h-screen bg-gray-50 text-gray-900 pb-28" style={{ colorScheme: 'light' }}>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          {folder ? (
            <button type="button" onClick={() => setOpen(null)} className="inline-flex items-center gap-1.5 text-violet-700 font-semibold">
              <ArrowLeft size={18} style={{ transform: t.dir === 'rtl' ? 'scaleX(-1)' : 'none' }} /> {t.back}
            </button>
          ) : (
            <span className="w-9 h-9 grid place-items-center rounded-xl bg-violet-600 text-white"><Images size={18} /></span>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="font-bold truncate">{folder ? folder.name : t.title}</h1>
            <p className="text-xs text-gray-500 truncate">{t.for} <bdi>{data.storeName}</bdi> · <bdi>{total} {t.images}</bdi> · {t.expires} <bdi>{expiresAt}</bdi></p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-4 space-y-4">
        {!touch && !folder && (
          <section className="flex items-center gap-5 bg-white rounded-2xl border border-gray-200 p-5">
            <div className="shrink-0 p-2 bg-white rounded-xl border border-gray-200"><QRCodeSVG value={window.location.href} size={132} /></div>
            <div>
              <p className="flex items-center gap-2 font-bold text-lg"><QrCode size={20} className="text-violet-600" /> {t.scanTitle}</p>
              <p className="mt-1 text-sm text-gray-600">{t.scanSub}</p>
              <p className="mt-3 text-sm text-gray-500">{t.done}</p>
            </div>
          </section>
        )}
        {touch && !folder && <p className="text-sm text-gray-600 bg-violet-50 border border-violet-100 rounded-xl p-3">{t.done}</p>}

        {/* شريط الرفع */}
        {(pending.length > 0 || failed.length > 0) && (
          <div className="bg-white rounded-xl border border-gray-200 p-3 text-sm space-y-2">
            {pending.length > 0 && <p className="flex items-center gap-2"><Loader2 size={16} className="animate-spin text-violet-600" /> {t.uploading} {pending.length}…</p>}
            {failed.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-red-600">
                <CircleAlert size={16} /> {t.failed} {failed.length}: <span className="text-gray-600">{failed[0].err}</span>
                <button type="button" onClick={retry} className="ms-auto rounded-lg bg-red-50 px-3 py-1 font-semibold">{t.retry}</button>
                <button type="button" onClick={dropFailed} aria-label={t.cancel} className="rounded-lg p-1 hover:bg-gray-100"><X size={16} /></button>
              </div>
            )}
          </div>
        )}

        {!folder ? (
          <>
            {slots.length > 0 && (
              <>
                <h2 className="font-semibold text-gray-700">{t.storeImages}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                  {slots.map((f) => (
                    <SlotCard key={f.id} f={f} t={t} touch={touch} onDelete={onDelete}
                      busy={queue.some((x) => x.folderId === f.id && x.state !== 'fail')}
                      onFiles={(id, files) => files?.[0] && addFiles(id, [files[0]])} />
                  ))}
                </div>
              </>
            )}
            {groups.length > 0 && <h2 className="font-semibold text-gray-700">{t.folders}</h2>}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {groups.map((f) => {
                const Icon = KIND_ICON[f.kind] ?? Folder;
                const ups = queue.filter((x) => x.folderId === f.id && x.state !== 'fail').length;
                return (
                  <button key={f.id} type="button" onClick={() => setOpen(f.id)}
                    className="flex flex-col text-start bg-white rounded-2xl border border-gray-200 overflow-hidden hover:border-violet-400 hover:shadow-sm transition">
                    <div className="w-full aspect-[4/3] bg-gray-100 grid place-items-center relative overflow-hidden">
                      {f.images[0] ? <img src={f.images[0].url} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /> : <Icon size={34} className="text-gray-400" />}
                      {ups > 0 && <span className="absolute top-2 end-2 inline-flex items-center gap-1 rounded-full bg-violet-600 text-white text-xs px-2 py-0.5"><Loader2 size={12} className="animate-spin" />{ups}</span>}
                    </div>
                    <div className="p-3 w-full">
                      <p className="font-semibold truncate">{f.name}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1"><Icon size={12} /> {t.kinds[f.kind]} · {f.images.length} {t.images}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <section
            onDragOver={(e) => { if (e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); setOver(true); } }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { if (e.dataTransfer?.files?.length) { e.preventDefault(); setOver(false); addFiles(folder.id, e.dataTransfer.files); } }}
            className={`space-y-3 rounded-2xl ${over ? 'ring-2 ring-violet-400 bg-violet-50' : ''}`}
          >
            {folder.kind === 'products' && <p className="text-sm text-gray-600 bg-white border border-gray-200 rounded-xl p-3">{t.bulkHint}</p>}
            {folder.images.length > 1 && <p className="text-xs text-gray-500">{t.dragHint}</p>}
            {folder.images.length === 0 ? (
              <button type="button" onClick={() => galleryRef.current?.click()}
                className="w-full rounded-2xl border-2 border-dashed border-gray-300 bg-white py-14 text-gray-500 flex flex-col items-center gap-2">
                <Upload size={30} /> <span>{touch ? t.empty : t.pick}</span>
              </button>
            ) : (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                <SortableContext items={folder.images.map((i) => i.id)} strategy={rectSortingStrategy}>
                  <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                    {folder.images.map((img, i) => (
                      <SortableImage key={img.id} img={img} index={i} t={t} showPhone={!touch} folders={groups}
                        folderId={folder.id} onDelete={onDelete} onMove={onMove} />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
            {!touch && folder.images.length > 0 && <p className="text-center text-sm text-gray-400">{t.pick}</p>}
          </section>
        )}
      </main>

      {/* أزرار الرفع داخل مجلد: كبيرة في أسفل الشاشة */}
      {folder && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-gray-200 p-3">
          <div className="max-w-5xl mx-auto flex gap-2">
            <button type="button" onClick={() => galleryRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 text-white font-semibold py-3.5 hover:bg-violet-700">
              <Images size={20} /> {touch ? t.gallery : t.pick}
            </button>
            {touch && (
              <button type="button" onClick={() => cameraRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 text-white font-semibold py-3.5">
                <Camera size={20} /> {t.camera}
              </button>
            )}
          </div>
          <input ref={galleryRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(folder.id, e.target.files); e.target.value = ''; }} />
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { addFiles(folder.id, e.target.files); e.target.value = ''; }} />
        </div>
      )}

    </div>
  );
}
