import { NavLink } from 'react-router-dom';
import { dashboardPagePaths } from '../dashboardData';

const mobileLabels = {
  'Mi armario': 'Armario',
  'Mis looks': 'Looks',
  Planificador: 'Agenda',
};

export default function MobileNavigation({ navigation }) {
  const mobileNavigation = navigation.filter((item) => item.label !== 'Inspiración');
  const hasCatalog = mobileNavigation.some((item) => item.label === 'Catálogo');

  return (
    <nav className={`mobile-nav ${hasCatalog ? 'has-catalog' : ''}`} aria-label="Menú principal">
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
