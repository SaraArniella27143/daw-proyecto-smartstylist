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
import ForbiddenPage from './features/auth/ForbiddenPage';
import useAuthSession from './features/auth/useAuthSession';
import { dashboardPagePaths } from './features/dashboard/dashboardData';
import { ToastProvider } from './shared/components/ToastProvider';
import useTheme from './shared/hooks/useTheme';

function RequireAuth({ user }) {
  const location = useLocation();

  return user
    ? <Outlet />
    : <Navigate to="/login" state={{ from: location }} replace />;
}

function RequireAdmin({ user, onLogout }) {
  return user?.role === 'admin'
    ? <Outlet />
    : <ForbiddenPage user={user} onLogout={onLogout} />;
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
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  if (checkingSession) {
    return (
      <main className="session-loading" data-theme={theme} role="status">
        <span className="session-loading-spinner" aria-hidden="true" />
        <span>Preparando tu espacio...</span>
      </main>
    );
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

  const dashboard = (
    <HomePage
      user={user}
      onLogout={endSession}
      theme={theme}
      toggleTheme={toggleTheme}
    />
  );
  const notFound = user
    ? (
      <HomePage
        user={user}
        onLogout={endSession}
        theme={theme}
        toggleTheme={toggleTheme}
        notFound
      />
    )
    : <Navigate to="/login" replace />;
  const requestedPath = location.state?.from?.pathname;
  const authPage = user
    ? <Navigate to="/" replace />
    : (
      <LoginPage
        onAuthenticated={(authenticatedUser) => {
          authenticate(authenticatedUser);
          navigate(requestedPath || '/', { replace: true });
        }}
      />
    );

  return (
    <Routes>
      <Route path="/login" element={authPage} />
      <Route path="/register" element={authPage} />
      <Route element={<RequireAuth user={user} />}>
        <Route path="/" element={dashboard} />
        <Route path={dashboardPagePaths['Mi armario']} element={dashboard} />
        <Route path={dashboardPagePaths['Mis looks']} element={dashboard} />
        <Route path={dashboardPagePaths.Planificador} element={dashboard} />
        <Route path={dashboardPagePaths.Estadísticas} element={dashboard} />
        <Route path={dashboardPagePaths.Inspiración} element={dashboard} />
        <Route element={<RequireAdmin user={user} onLogout={endSession} />}>
          <Route path={dashboardPagePaths.Catálogo} element={dashboard} />
        </Route>
      </Route>
      <Route path="*" element={notFound} />
    </Routes>
  );
}

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
