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
  onLogout,
  loggingOut,
  children,
}) {
  const firstName = user.name.trim().split(/\s+/)[0];

  return (
    <div className="dashboard" data-theme={theme}>
      <Sidebar
        theme={theme}
        onToggleTheme={onToggleTheme}
        navigation={navigation}
      />
      <main className="dashboard-main">
        <TopBar
          activePage={activePage}
          firstName={firstName}
          userName={user.name}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onLogout={onLogout}
          loggingOut={loggingOut}
        />
        {children}
      </main>
      <MobileNavigation navigation={navigation} />
    </div>
  );
}
