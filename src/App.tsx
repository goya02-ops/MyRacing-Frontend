import './index.css';
import { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { setAuthFailureHandler } from './services/authService';
import { useUser } from './context/UserContext';
import { ProtectedRoute } from './components/ProtectedRoute.tsx';
import { Navbar } from './components/NavBar.tsx';
import { DecorativeBackground } from './components/DecorativeBackground.tsx';
import { Footer } from './components/Footer.tsx';
import Spinner from './components/Spinner.tsx';
import { Toaster } from './components/ui/Toaster.tsx'; 

const AuthPage = lazy(() => import('./features/Auth/pages/AuthPage.tsx'));
const PasswordRecoveryPage = lazy(
  () => import('./features/Auth/pages/PasswordRecoveryPage.tsx')
);
const ResetPasswordPage = lazy(
  () => import('./features/Auth/pages/ResetPasswordPage.tsx')
);
const MembershipPayment = lazy(
  () => import('./features/MembershipPayment/pages/membershipPayment.tsx')
);
const UserProfile = lazy(
  () => import('./features/UserProfile/pages/UserProfile.tsx')
);
const AvailableRaces = lazy(
  () => import('./features/AvailableRaces/pages/AvailableRaces.tsx')
);
const UserAdmin = lazy(
  () => import('./features/UserAdmin/pages/UserAdmin.tsx')
);
const AdminDashboard = lazy(
  () => import('./features/AdminDashboard/pages/AdminDashboard.tsx')
);

const PaymentStatus = lazy(
  () => import('./features/MembershipPayment/pages/paymentStatus.tsx')
);

const ROUTE_ORDER: Record<string, number> = {
  '/': 0,
  '/my-profile': 1,
  '/membership-payment': 2,
  '/payment-status': 2,
  '/admin-dashboard': 3,
  '/user-admin': 3,
  '/login': 4,
  '/login-register': 4,
  '/signin': 4,
  '/password-recovery': 5,
  '/reset-password': 5,
};

const AUTH_ROUTES = new Set([
  '/login',
  '/login-register',
  '/signin',
  '/register',
  '/password-recovery',
  '/reset-password',
]);

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { clearSession } = useUser();
  const prevPathRef = useRef(location.pathname);

  const prevOrder = ROUTE_ORDER[prevPathRef.current] ?? 0;
  const nextOrder = ROUTE_ORDER[location.pathname] ?? 0;
  const slideClass =
    nextOrder < prevOrder ? 'page-slide-left' : 'page-slide-right';

  useEffect(() => {
    prevPathRef.current = location.pathname;
  }, [location.pathname]);

  const isFullBleed =
    location.pathname === '/' ||
    location.pathname === '/my-profile' ||
    location.pathname === '/membership-payment';

  const isAdminRoute =
    location.pathname === '/admin-dashboard' ||
    location.pathname === '/user-admin';

  const isAuthRoute = AUTH_ROUTES.has(location.pathname);

  useEffect(() => {
    setAuthFailureHandler(() => {
      clearSession();
      navigate('/login', { replace: true });
    });
    return () => setAuthFailureHandler(null);
  }, [clearSession, navigate]);

  return (
    <div className="bg-[#050505] min-h-screen relative isolate">
      {isAuthRoute && <DecorativeBackground />}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar overlay={isFullBleed} />

        <main
          className={
            isFullBleed
              ? 'flex-1 w-full overflow-x-hidden'
              : `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full flex-1 overflow-x-hidden ${
                  isAdminRoute ? 'py-4 sm:py-6' : 'py-8'
                }`
          }
        >
          <Suspense
            fallback={
              <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#050505]">
                <Spinner>Cargando páginas...</Spinner>
              </div>
            }
          >
            <div key={location.pathname} className={slideClass}>
              <Routes>
              <Route path="/" element={<AvailableRaces />} />
              <Route
                path="/user-admin"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <UserAdmin />
                  </ProtectedRoute>
                }
              />

              <Route path="/login-register" element={<AuthPage />} />
              <Route path="/login" element={<AuthPage />} />
              <Route path="/signin" element={<AuthPage />} />
              <Route path="/register" element={<AuthPage />} />
              <Route path="/password-recovery" element={<PasswordRecoveryPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              <Route
                path="/my-profile"
                element={
                  <ProtectedRoute>
                    <UserProfile />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/membership-payment"
                element={
                  <ProtectedRoute>
                    <MembershipPayment />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/payment-status"
                element={
                  <ProtectedRoute>
                    <PaymentStatus />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin-dashboard"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              </Routes>
            </div>
          </Suspense>
        </main>

        <Footer overlay={isFullBleed} />
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
      <Toaster />
    </BrowserRouter>
  );
}

export default App;
