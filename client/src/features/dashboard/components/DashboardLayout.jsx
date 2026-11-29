import MobileNavigation from './MobileNavigation';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import './DashboardLayout.css';

export default function DashboardLayout({
  user,
  theme,
  onToggleTheme,
  navigation,
  activePage,
  onNavigate,
  onLogout,
  loggingOut,
  logoutError,
  children,
}) {
  const firstName = user.name.trim().split(/\s+/)[0];
  const date = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  return (
    <div className="dashboard" data-theme={theme}>
      <Sidebar
        theme={theme}
        onToggleTheme={onToggleTheme}
        navigation={navigation}
        activePage={activePage}
        onNavigate={onNavigate}
      />
      <main className="dashboard-main">
        <TopBar
          activePage={activePage}
          firstName={firstName}
          userName={user.name}
          date={date}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onLogout={onLogout}
          loggingOut={loggingOut}
        />
        {logoutError && <p className="dashboard-logout-error" role="alert">{logoutError}</p>}
        {children}
      </main>
      <MobileNavigation navigation={navigation} activePage={activePage} onNavigate={onNavigate} />
    </div>
  );
}
