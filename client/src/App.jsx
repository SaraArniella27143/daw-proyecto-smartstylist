import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SessionRecovery from './features/auth/components/SessionRecovery';
import useAuthSession from './features/auth/useAuthSession';
import { dashboardPagePaths } from './features/dashboard/dashboardData';

function RequireAuth({ user }) {
  const location = useLocation();

  return user
    ? <Outlet />
    : <Navigate to="/login" state={{ from: location }} replace />;
}

function RequireAdmin({ user }) {
  return user?.role === 'admin'
    ? <Outlet />
    : <Navigate to="/" replace />;
}

function AppRoutes() {
  const {
    user,
    checkingSession,
    sessionError,
    authenticate,
    retrySession,
    continueWithoutSession,
    endSession,
  } = useAuthSession();
  const location = useLocation();
  const navigate = useNavigate();

  if (checkingSession) {
    return <main className="session-loading">Preparando tu espacio...</main>;
  }

  if (sessionError) {
    return (
      <SessionRecovery
        message={sessionError}
        onRetry={retrySession}
        onContinueWithoutSession={continueWithoutSession}
      />
    );
  }

  const dashboard = <HomePage user={user} onLogout={endSession} />;
  const requestedPath = location.state?.from?.pathname;

  return (
    <Routes>
      <Route
        path="/login"
        element={user
          ? <Navigate to="/" replace />
          : (
            <LoginPage
              onAuthenticated={(authenticatedUser) => {
                authenticate(authenticatedUser);
                navigate(requestedPath || '/', { replace: true });
              }}
            />
          )}
      />
      <Route element={<RequireAuth user={user} />}>
        <Route path="/" element={dashboard} />
        <Route path={dashboardPagePaths['Mi armario']} element={dashboard} />
        <Route path={dashboardPagePaths['Mis looks']} element={dashboard} />
        <Route path={dashboardPagePaths.Planificador} element={dashboard} />
        <Route path={dashboardPagePaths.Inspiración} element={dashboard} />
        <Route element={<RequireAdmin user={user} />}>
          <Route path={dashboardPagePaths.Catálogo} element={dashboard} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
