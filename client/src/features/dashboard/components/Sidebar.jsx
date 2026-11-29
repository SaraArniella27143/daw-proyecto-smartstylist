import Brand from '../../../shared/components/Brand';
import ThemeToggle from './ThemeToggle';

export default function Sidebar({ theme, onToggleTheme, navigation, activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <Brand className="sidebar-brand" />
      <span className="sidebar-label">TU ESPACIO</span>
      <nav className="main-nav" aria-label="Menú principal">
        {navigation.map((item) => (
          <button key={item.label} className={`nav-item ${activePage === item.label ? 'selected' : ''}`} onClick={() => onNavigate(item.label)}>
            <span className="nav-icon" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
            {item.label === 'Inspiración' && <span className="nav-new">NUEVO</span>}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </aside>
  );
}
