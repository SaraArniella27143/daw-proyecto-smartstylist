import { NavLink } from 'react-router-dom';
import { dashboardPagePaths } from '../dashboardData';

const mobileLabels = {
  'Mi armario': 'Armario',
  'Mis looks': 'Looks',
  Planificador: 'Agenda',
  Estadísticas: 'Stats',
  Inspiración: 'Ideas',
};

export default function MobileNavigation({ navigation }) {
  const mobileNavigation = navigation;
  const hasCatalog = mobileNavigation.some((item) => item.label === 'Catálogo');
  const hasStatistics = mobileNavigation.some((item) => item.label === 'Estadísticas');
  const hasInspiration = mobileNavigation.some((item) => item.label === 'Inspiración');

  return (
    <nav
      className={`mobile-nav ${hasCatalog ? 'has-catalog' : ''} ${hasStatistics ? 'has-statistics' : ''} ${hasInspiration ? 'has-inspiration' : ''}`}
      aria-label="Menú principal"
    >
      {mobileNavigation.map((item) => (
        <NavLink
          key={item.label}
          to={dashboardPagePaths[item.label]}
          end={item.label === 'Inicio'}
          className={({ isActive }) => (isActive ? 'selected' : '')}
        >
          <span aria-hidden="true">{item.icon}</span>{mobileLabels[item.label] || item.label}
        </NavLink>
      ))}
    </nav>
  );
}
