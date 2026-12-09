import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Cookies from 'js-cookie'; // أو localStorage حسب مكان تخزينك للتوكن

const ProtectedRouteDashboard = () => {
    // جلب التوكن من الكوكيز أو التخزين المحلي
    const token = Cookies.get('access_token');
    const location = useLocation();

    // إذا لم يوجد توكن، يتم تحويل المستخدم لصفحة تسجيل الدخول
    if (!token) {
        // ربط Claude بزر: نرجع لصفحة «سماح» بعد تسجيل الدخول
        if (/^\/(connect|live)\//.test(location.pathname)) sessionStorage.setItem('after_login', location.pathname + location.search);
        return <Navigate to="/auth" replace />;
    }

    // إذا وجد التوكن، يتم عرض المكونات الداخلية (مثل Dashboard)
    return <Outlet />;
};

export default ProtectedRouteDashboard;