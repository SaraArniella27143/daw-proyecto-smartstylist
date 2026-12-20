import { NavLink } from 'react-router-dom';
import Brand from '../../../shared/components/Brand';
import { dashboardPagePaths } from '../dashboardData';
import ThemeToggle from './ThemeToggle';

export default function Sidebar({ theme, onToggleTheme, navigation }) {
  return (
    <aside className="sidebar">
      <Brand className="sidebar-brand" />
      <span className="sidebar-label">TU ESPACIO</span>
      <nav className="main-nav" aria-label="Menú principal">
        {navigation.map((item) => (
          <NavLink
            key={item.label}
            to={dashboardPagePaths[item.label]}
            end={item.label === 'Inicio'}
            className={({ isActive }) => `nav-item ${isActive ? 'selected' : ''}`}
          >
            <span className="nav-icon" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
            {item.label === 'Inspiración' && <span className="nav-new">NUEVO</span>}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </aside>
  );
}
