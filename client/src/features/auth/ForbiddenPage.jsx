import { Link } from 'react-router-dom';
import { useRef, useState } from 'react';
import { logout } from './authService';
import { clearAuthToken } from './authToken';
import DashboardLayout from '../dashboard/components/DashboardLayout';
import { getDashboardNavigation } from '../dashboard/dashboardData';
import useTheme from '../../shared/hooks/useTheme';
import { useToast } from '../../shared/ToastContext';
import { getApiErrorMessage } from '../../shared/apiError';
import './forbidden.css';

export default function ForbiddenPage({ user, onLogout }) {
  const { notify } = useToast();
  const logoutInFlight = useRef(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const navigation = getDashboardNavigation(user.role);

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
      activePage="Acceso denegado"
      onLogout={handleLogout}
      loggingOut={loggingOut}
    >
      <main className="forbidden-page">
        <section className="forbidden-card" aria-labelledby="forbidden-title">
          <span className="forbidden-code" aria-hidden="true">403</span>
          <span className="forbidden-eyebrow">ACCESO RESTRINGIDO</span>
          <h1 id="forbidden-title">Esta sección es solo para administradores.</h1>
          <p>Tu cuenta no tiene permisos para acceder al catálogo.</p>
          <Link className="forbidden-button" to="/">Volver al inicio</Link>
        </section>
      </main>
    </DashboardLayout>
  );
}
