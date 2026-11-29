export const dashboardNavigation = [
  { label: 'Inicio', icon: '⌂' },
  { label: 'Mi armario', icon: '▤' },
  { label: 'Mis looks', icon: '✳' },
  { label: 'Planificador', icon: '▦' },
  { label: 'Inspiración', icon: '✧' },
];

export function getDashboardNavigation(role) {
  if (role !== 'admin') {
    return dashboardNavigation;
  }

  return [...dashboardNavigation, { label: 'Catálogo', icon: '▣' }];
}