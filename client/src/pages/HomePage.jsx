import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../features/auth/authService';
import { clearAuthToken } from '../features/auth/authToken';
import ComingSoon from '../features/dashboard/components/ComingSoon';
import DashboardLayout from '../features/dashboard/components/DashboardLayout';
import HomeOverview from '../features/dashboard/components/HomeOverview';
import { dashboardPagePaths, getDashboardNavigation } from '../features/dashboard/dashboardData';
import WardrobePage from '../features/wardrobe/WardrobePage';
import useTheme from '../shared/hooks/useTheme';

export default function HomePage({ user, onLogout }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const { theme, toggleTheme } = useTheme();
  const navigation = getDashboardNavigation(user.role);
  const firstName = user.name.trim().split(/\s+/)[0];
  const normalizedPathname = pathname.replace(/\/+$/, '') || '/';
  const activePage = Object.entries(dashboardPagePaths)
    .find(([, path]) => path === normalizedPathname)?.[0] || 'Inicio';

  const handleNavigate = (page) => {
    navigate(dashboardPagePaths[page] || '/');
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError('');

    try {
      await logout();
    } catch (error) {
      if (error.response?.status !== 401) {
        setLogoutError('No se pudo cerrar la sesión en el servidor. Inténtalo de nuevo.');
        return;
      }
    } finally {
      setLoggingOut(false);
    }

    clearAuthToken();
    onLogout();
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
      logoutError={logoutError}
    >
      {activePage === 'Inicio'
        ? <HomeOverview firstName={firstName} onNavigate={handleNavigate} />
        : activePage === 'Mi armario'
          ? <WardrobePage />
          : <ComingSoon activePage={activePage} navigation={navigation} onGoHome={() => navigate('/')} />}
    </DashboardLayout>
  );
}
