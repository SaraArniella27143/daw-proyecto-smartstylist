export const dashboardNavigation = [
  { label: 'Inicio', icon: '⌂' },
  { label: 'Mi armario', icon: '▤' },
  { label: 'Mis looks', icon: '✳' },
  { label: 'Planificador', icon: '▦' },
  { label: 'Estadísticas', icon: '▥' },
  { label: 'Inspiración', icon: '✧' },
];

export const dashboardPagePaths = {
  Inicio: '/',
  'Mi armario': '/mi-armario',
  'Mis looks': '/mis-looks',
  Planificador: '/planificador',
  Estadísticas: '/estadisticas',
  Inspiración: '/inspiracion',
  Catálogo: '/catalogo',
};

export function getDashboardNavigation(role) {
  if (role !== 'admin') {
    return dashboardNavigation;
  }

  return [...dashboardNavigation, { label: 'Catálogo', icon: '▣' }];
}