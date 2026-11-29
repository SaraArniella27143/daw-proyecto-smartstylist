const mobileLabels = {
  'Mi armario': 'Armario',
  'Mis looks': 'Looks',
  Planificador: 'Agenda',
};

export default function MobileNavigation({ navigation, activePage, onNavigate }) {
  const mobileNavigation = navigation.filter((item) => item.label !== 'Inspiración');
  const hasCatalog = mobileNavigation.some((item) => item.label === 'Catálogo');

  return (
    <nav className={`mobile-nav ${hasCatalog ? 'has-catalog' : ''}`} aria-label="Menú principal">
      {mobileNavigation.map((item) => (
        <button key={item.label} className={activePage === item.label ? 'selected' : ''} onClick={() => onNavigate(item.label)}>
          <span aria-hidden="true">{item.icon}</span>{mobileLabels[item.label] || item.label}
        </button>
      ))}
    </nav>
  );
}
