import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// استيراد المكونات
import { Otp, Register, NewPassword, Login, ForgotPassword } from './pages/auth/imports';
import LayoutAuth from './layouts/LayoutAuth';
import LayoutDashboard from './layouts/LayoutDashboard';
import DashboardHome from './pages/dashboard/dashboard/DashboardHome';
import Categories from './pages/dashboard/categories/Categories';
import Products from './pages/dashboard/products/Products';
import Orders from './pages/dashboard/orders/Orders';
import Settings from './pages/dashboard/settings/Settings';
import Analytics from './pages/dashboard/analytics/Analytics';
import Seo from './pages/dashboard/seo/Seo';
import SplitTests from './pages/editor/SplitTests';
import Team from './pages/dashboard/team/Team';
import CreateStore from './pages/dashboard/stores/Create'; // <-- استيراد صفحة الإنشاء الجديدة
import Shipping from './pages/dashboard/shipping/Shipping';
import Update from './pages/dashboard/stores/edit';
import CurrentStore from './pages/dashboard/stores/CurrentStore';
import Show from './pages/dashboard/stores/Show';
import CreateProduct from './pages/dashboard/products/Create';
import ProtectedRouteDashboard from './components/ProtectedRouteDashboard';
import ProtectedRouteAuth from './components/ProtectedRouteAuth';
import AuthCallback from './pages/auth/success/AuthCallback';
import CreateCategory from './pages/dashboard/categories/CreateCategory';
import OtpForgotPassword from './pages/auth/OtpForgotPassworde';
import EditProduct from './pages/dashboard/products/edit';
import ShowProduct from './pages/dashboard/products/Show';
import Theme from './pages/dashboard/theme/Theme';
import Wallet from './pages/dashboard/wallet/wallet';
import Inventory from './pages/dashboard/inventory/Inventory';
import Bundles from './pages/dashboard/bundles/Bundles';
import BundleEdit from './pages/dashboard/bundles/BundleEdit';
import Abandoned from './pages/dashboard/orders/Abandoned';
import Meta from './pages/dashboard/meta/Meta';
import Pixels from './pages/dashboard/pixels/pixels';
import Domain from './pages/dashboard/domain/domain';
import Title from './halper/title';
import OrderEditPage from './pages/dashboard/orders/OrderEditPage';
import UploadPage from './pages/upload/UploadPage';
import ConnectClaude from './pages/connect/ConnectClaude';
import Confirmation from './pages/dashboard/confirmation/Confirmation';
import Plugins from './pages/dashboard/plugins/Plugins';
import Messages from './pages/dashboard/messages/messages';
import PagesList from './pages/editor/PagesList';
import PageEditor from './pages/editor/PageEditor';
import DesignPage from './pages/design/DesignPage'; // «صمّم متجرك» (Beta)
import SelectLang from './halper/select-lang';
import GoogleAnalytics from './components/GoogleAnalytics';
import { FEATURES } from './utils/features';

const App = () => {
  const { i18n } = useTranslation();

  // 1. منطق إدارة الوضع الليلي
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return (
    <BrowserRouter>
    <Title title={"MD store"} />
    <GoogleAnalytics />
      <Routes>
        {/* المسارات التسويقية (home/about/contact/plan/privacy/terms/cookies) انتقلت إلى مشروع store لدعم الـ SEO */}
        <Route path="/" element={<Navigate to="/auth/login" replace />} />

        {/* 2. قسم لوحة التحكم */}
        <Route element={<ProtectedRouteDashboard />}>
          <Route path="/dashboard" element={<LayoutDashboard />}>
            <Route index element={<DashboardHome />} />

            {/* مسارات المتاجر - لائحة/إدارة المتاجر انتقلت إلى settings/stores */}
            <Route path="stores">
              <Route index element={<Navigate to="/dashboard/settings/stores" replace />} />
              <Route path="show/:id" element={<Show />} /> {/* <-- المسار: /dashboard/stores/show/:id */}
            </Route>
            <Route path="store" element={<CurrentStore />} /> {/* <-- المسار: /dashboard/store (تعديل المتجر الحالي - تصميم مختلف عن /settings/stores/edit/:id) */}



            <Route path='pixels'  element={<Pixels />}/>
            <Route path='domain'  element={<Domain />}/>
            

            <Route path='theme'>
              <Route index element={<Theme />} />
              <Route path='custom' element={<Navigate to='/dashboard/theme' replace />} />
            </Route>
          

            <Route path="category" >
              <Route index element={<Categories />} />
              <Route path='create' element={<CreateCategory />} />
            </Route>


            <Route path="products">
              <Route index element={<Products />} />
              <Route path="create" element={<CreateProduct />} />
              <Route path="edit/:id" element={<EditProduct />} />
              <Route path=":id" element={<ShowProduct />} />
            </Route>

            <Route path='Wallet' element={<Wallet />} />
            <Route path='inventory' element={<Inventory />} />
            <Route path='bundles' element={<Bundles />} />
            <Route path='bundles/new' element={<BundleEdit />} />
            <Route path='bundles/:id' element={<BundleEdit />} />
            {FEATURES.metaAds && <Route path='meta' element={<Meta />} />}


            <Route path="landing-pages">
              <Route index element={<PagesList />} />
              <Route path='ab-tests' element={<SplitTests />} />
            </Route>


            <Route path="confirmation" element={<Confirmation />} />

            <Route path="orders">
              <Route index  element={<Orders />} />
              <Route path='new' element={<OrderEditPage isNew />} />
              <Route path='abandoned' element={<Abandoned />} />
              <Route path=':id'  element={<OrderEditPage />} />
            </Route>

            <Route path="plugins" element={<Plugins />} />

            <Route path="messages" element={<Messages />} />

            <Route path="analytics" element={<Analytics />} />
            <Route path="seo" element={<Seo />} />
            <Route path="team" element={<Team />} />
            {/* الدعوات صارت تبويباً داخل «الفريق» — الرابط القديم يبقى صالحاً */}
            <Route path="invitations" element={<Navigate to="/dashboard/team?tab=invitations" replace />} />
            <Route path="settings">
              <Route index element={<Navigate to="profile" replace />} />
              <Route path="stores/create" element={<CreateStore />} /> {/* <-- المسار: /dashboard/settings/stores/create */}
              <Route path="stores/edit/:id" element={<Update />} /> {/* <-- المسار: /dashboard/settings/stores/edit/:id */}
              <Route path=":tab" element={<Settings />} />
            </Route>
            <Route path="shipping" element={<Shipping />} />
          </Route>
        </Route>

        {/* محرر الصفحات - شاشة كاملة بدون شريط تنقل لوحة التحكم */}
        <Route element={<ProtectedRouteDashboard />}>
          <Route path="/editor/:id" element={<PageEditor />} />
          <Route path="/design" element={<DesignPage />} />
          <Route path="/design/:storeId" element={<DesignPage />} />
          <Route path="/live/:storeId" element={<DesignPage live />} />
          {/* ربط Claude بزر (OAuth): صفحة «سماح» */}
          <Route path="/connect/claude" element={<ConnectClaude />} />
        </Route>


        {/* 3. قسم التوثيق */}
        <Route element={<ProtectedRouteAuth />}>
          <Route path="/auth" element={<LayoutAuth />} >
            <Route index element={<Login />} />
            <Route path='login' element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="new-password" element={<NewPassword />} />
            <Route path="otp" element={<Otp />} />
            
            <Route path="otp-forgot-password" element={<OtpForgotPassword />} />
          </Route>
        </Route>

        <Route path="auth/callback" element={<AuthCallback />} />

        {/* رفع الصور برابط مؤقت من Claude — عام، بلا تسجيل دخول */}
        <Route path="/upload/:token" element={<UploadPage />} />

        <Route path='select-lang/:lang' element={<SelectLang />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;