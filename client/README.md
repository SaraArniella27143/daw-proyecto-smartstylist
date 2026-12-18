# SmartStylist · Cliente

Aplicación SPA de SmartStylist creada con React y Vite. Incluye acceso y
registro conectados con la API Laravel, además de un espacio personal adaptable
a escritorio y móvil.

## Contenido

- [Requisitos](#requisitos)
- [Puesta en marcha](#puesta-en-marcha)
- [Configuración de la API](#configuración-de-la-api)
- [Funcionalidad actual](#funcionalidad-actual)
- [Estructura](#estructura)
- [Comandos disponibles](#comandos-disponibles)
- [Estado y limitaciones](#estado-y-limitaciones)

## Requisitos

- Node.js y npm.
- API Laravel iniciada y accesible desde el cliente.

Consulta [`../api/README.md`](../api/README.md) para preparar la API.

## Puesta en marcha

Desde esta carpeta (`client`), instala las dependencias y arranca Vite:

```powershell
npm install
npm run dev
```

La terminal indicará la URL local del cliente.

## Configuración de la API

Vite necesita la variable `VITE_API_BASE_URL` para conectar con la API. Crea
una configuración local a partir de la plantilla:

```powershell
Copy-Item .env.example .env.local
```

La plantilla apunta a `http://localhost:8000`. Si la API usa otra dirección,
actualiza `VITE_API_BASE_URL` en `.env.local` y reinicia Vite.

`.env.local` está excluido de Git. Las variables `VITE_` se incorporan al
código del navegador: no deben contener secretos. En producción, configura la
URL de la API en el entorno de compilación o despliegue.

## Funcionalidad actual

### Acceso y sesión

- Inicio de sesión y registro mediante `POST /api/login` y `POST /api/register`.
- Restauración de la sesión al recargar mediante `GET /api/user`.
- Token JWT almacenado en `localStorage` y enviado como Bearer token.
- Si la API devuelve `401`, se elimina el token y se vuelve al acceso.
- Si no se puede verificar la sesión por un problema de conexión, se conserva
  el token y se permite reintentar o volver al acceso.
- Cierre de sesión mediante `POST /api/logout`, desde el desplegable del avatar
  en la barra superior. El desplegable muestra el nombre del usuario y se cierra
  al pulsar fuera o presionar Escape.
- Rutas SPA: `/login`, `/`, `/mi-armario`, `/mis-looks`, `/planificador`,
  `/estadisticas`, `/inspiracion` y `/catalogo`. El espacio privado requiere
  sesión; `/catalogo` requiere además el rol `admin`. Las rutas desconocidas
  redirigen al inicio (o al acceso si no hay sesión).

### Espacio personal

- Navegación adaptable: barra lateral en escritorio y navegación inferior en
  móvil.
- El menú de «Catálogo» solo se muestra a usuarios cuyo rol recibido de la API
  sea `admin`.
- «Mi armario» carga las prendas propias y permite buscarlas, filtrarlas por
  categoría, añadirlas, editarlas y eliminarlas. El formulario usa los
  catálogos de categorías, colores y estilos de la API y permite subir imágenes.
- Selector de tema claro/oscuro con preferencia persistida en el navegador.
  En móvil se encuentra en la barra superior.
- Inicio con saludo y un panel del look planificado para hoy, con acceso al
  planificador cuando aún no hay uno reservado.
- «Mis looks» permite crear, editar y eliminar combinaciones de prendas.
- «Planificador» permite filtrar por fechas y consultar, crear, editar y
  eliminar planificaciones de looks completos.
- «Estadísticas» cuenta las planificaciones de hoy y anteriores para resumir
  las prendas y combinaciones más frecuentes; las futuras no se contabilizan.
- «Inspiración» y «Catálogo» muestran una pantalla de «Próximamente» por ahora.

## Estructura

```text
src/
├── App.jsx                       # Rutas SPA y guards de sesión/administrador
├── main.jsx                      # Punto de entrada de React
├── index.css                     # Estilos y variables globales
├── pages/
│   ├── HomePage.jsx              # Espacio personal
│   └── LoginPage.jsx             # Acceso y registro
├── features/
│   ├── auth/
│   │   ├── authService.js        # Peticiones de autenticación
│   │   ├── authToken.js          # Gestión del token
│   │   ├── useAuthSession.js     # Restauración y estado de sesión
│   │   └── components/           # Formulario y recuperación de sesión
│   ├── dashboard/
│   │   ├── dashboardData.js      # Navegación por rol
│   │   └── components/           # Layout, navegación y contenido
│   ├── statistics/
│   │   ├── statisticsService.js # Estadísticas desde planes hasta hoy
│   │   ├── StatisticsPage.jsx   # Resumen de uso de prendas y looks
│   │   └── statistics.css       # Estilos adaptables de estadísticas
│   ├── planner/
│   │   ├── plannerService.js     # Planificaciones y looks planificables
│   │   ├── PlannerPage.jsx       # Filtros y gestión del planificador
│   │   ├── planner.css           # Estilos adaptables del planificador
│   │   └── components/           # Formularios, detalles y confirmación
│   └── wardrobe/
│       ├── wardrobeService.js    # Prendas, imágenes y catálogos de la API
│       ├── WardrobePage.jsx      # Listado, búsqueda, filtros y acciones
│       ├── wardrobe.css          # Estilos adaptables del armario
│       └── components/           # Tarjetas, formulario e imágenes
├── services/
│   └── apiClient.ts              # Axios, URL base e interceptores
└── shared/
    ├── components/               # Componentes compartidos
    ├── hooks/useTheme.js         # Preferencia de tema
    └── styles.css                # Estilos compartidos
```

## Comandos disponibles

```powershell
npm run dev       # Inicia el servidor de desarrollo
npm run lint      # Ejecuta ESLint
npm run build     # Compila para producción en dist/
npm run preview   # Previsualiza la compilación
```

## Estado y limitaciones

- El dashboard aún usa contenido de demostración; las secciones secundarias son
  marcadores de posición.
- «Catálogo» se muestra según el rol en la interfaz, pero esto no sustituye la
  autorización que debe aplicar la API a sus endpoints.
- Para que las rutas funcionen al abrirlas directamente en producción, el
  servidor web debe redirigir las rutas SPA al `index.html` (fallback de SPA).
- El despliegue del cliente está pendiente.
