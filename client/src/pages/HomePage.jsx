import { useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../features/auth/authService';
import { clearAuthToken } from '../features/auth/authToken';
import ComingSoon from '../features/dashboard/components/ComingSoon';
import DashboardLayout from '../features/dashboard/components/DashboardLayout';
import HomeOverview from '../features/dashboard/components/HomeOverview';
import { dashboardPagePaths, getDashboardNavigation } from '../features/dashboard/dashboardData';
import WardrobePage from '../features/wardrobe/WardrobePage';
import { getApiErrorMessage } from '../shared/apiError';
import { useToast } from '../shared/ToastContext';
import useTheme from '../shared/hooks/useTheme';
import OutfitsPage from '../features/outfits/OutfitsPage';
import CatalogPage from '../features/catalog/CatalogPage';
import InspirationPage from '../features/inspiration/InspirationPage';
import NotFoundPage from '../features/dashboard/components/NotFoundPage';
import PlannerPage from '../features/planner/PlannerPage';
import StatisticsPage from '../features/statistics/StatisticsPage';

export default function HomePage({ user, onLogout, notFound = false }) {
  const { notify } = useToast();
  const logoutInFlight = useRef(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigation = getDashboardNavigation(user.role);
  const firstName = user.name.trim().split(/\s+/)[0];
  const normalizedPathname = pathname.replace(/\/+$/, '') || '/';
  const activePage = notFound
    ? 'Página no encontrada'
    : Object.entries(dashboardPagePaths)
      .find(([, path]) => path === normalizedPathname)?.[0] || 'Inicio';

  const handleNavigate = (page) => {
    navigate(dashboardPagePaths[page] || '/');
  };

  const handleLogout = async () => {
    if (logoutInFlight.current) return;
    logoutInFlight.current = true;
    setLoggingOut(true);
    let canEndSession = true;

    try {
      await logout();
    } catch (error) {
      if (error.response?.status !== 401) {
        notify(getApiErrorMessage(error, 'cerrar sesión'), 'error');
        canEndSession = false;
      }
    } finally {
      logoutInFlight.current = false;
      setLoggingOut(false);
    }

    if (!canEndSession) return;

    clearAuthToken();
    onLogout();
    notify('Has cerrado sesión correctamente.', 'success');
  };

  return (
    <DashboardLayout
      user={user}
      theme={theme}
      onToggleTheme={toggleTheme}
      navigation={navigation}
      activePage={activePage}
      onLogout={handleLogout}
      loggingOut={loggingOut}
    >
      {notFound
        ? <NotFoundPage />
        : activePage === 'Inicio'
        ? <HomeOverview firstName={firstName} onNavigate={handleNavigate} />
        : activePage === 'Mi armario'
          ? <WardrobePage />
          : activePage === 'Mis looks'
            ? <OutfitsPage />
            : activePage === 'Planificador'
              ? <PlannerPage />
            : activePage === 'Estadísticas'
              ? <StatisticsPage />
            : activePage === 'Catálogo'
              ? <CatalogPage />
            : activePage === 'Inspiración'
              ? <InspirationPage />
          : <ComingSoon activePage={activePage} navigation={navigation} onGoHome={() => navigate('/')} />}
    </DashboardLayout>
  );
}
