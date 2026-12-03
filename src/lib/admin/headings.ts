/**
 * What the panel says about where you are, per route.
 *
 * One list, two consumers: the header prints the title and the sentence that
 * explains the page, and a nested page prints the way back. Keeping the map here
 * is what stops those two from disagreeing about which routes are nested.
 *
 * Order does not matter: the longest matching prefix wins, which is what lets
 * `/admin/cars/new` and `/admin/cars/123/edit` be described without the list
 * knowing any id.
 */
export interface AdminHeading {
  /** Longest match wins, so sub-routes can be declared without listing every id. */
  match: string;
  title: string;
  description: string;
}

/**
 * What the panel's header says, per route.
 *
 * The header is the one place that knows where you are, so the page title and
 * the sentence that explains the page live here instead of in each page. A page
 * that declared its own heading would drift from this list, and `/admin/cars`
 * briefly had two headings for exactly that reason.
 *
 * Order does not matter: the longest matching prefix wins, which is what lets
 * `/admin/cars/new` and `/admin/cars/123/edit` be described without the list
 * knowing any id.
 */
const HEADINGS: readonly AdminHeading[] = [
  {
    match: "/admin/cars/new",
    title: "Nuevo vehículo",
    description: "Cargá un vehículo al catálogo del sitio.",
  },
  {
    match: "/admin/cars/import",
    title: "Importar inventario",
    description: "Cargá varios vehículos desde una planilla.",
  },
  {
    match: "/admin/cars",
    title: "Vehículos",
    description: "Cargá, editá y publicá los vehículos del catálogo.",
  },
  {
    match: "/admin/leads",
    title: "Consultas",
    description:
      "Todas las consultas recibidas, con su estado y de dónde vienen.",
  },
  {
    match: "/admin/reviews",
    title: "Reseñas",
    description: "Las reseñas que se publican en el sitio.",
  },
  {
    match: "/admin/users",
    title: "Usuarios",
    description: "Quién puede entrar al panel y con qué rol.",
  },
  {
    match: "/admin/config",
    title: "Configuración",
    description: "Los datos del sitio que se muestran en la página pública.",
  },
  {
    match: "/admin/security",
    title: "Seguridad",
    description: "Contraseña y doble factor de tu cuenta.",
  },
  {
    match: "/admin",
    title: "Panel",
    description: "Resumen del sitio: consultas, inventario y visitas.",
  },
];

/**
 * The heading for a path, or the panel's own heading when nothing matches.
 *
 * The fallback matters: a route added without an entry would otherwise render an
 * empty header, which looks like a broken layout rather than a missing string.
 */
export function headingFor(pathname: string): AdminHeading {
  const candidates = HEADINGS.filter(
    (heading) =>
      pathname === heading.match || pathname.startsWith(`${heading.match}/`),
  ).sort((left, right) => right.match.length - left.match.length);

  return (
    candidates[0] ?? {
      match: "/admin",
      title: "Panel",
      description: "Resumen del sitio.",
    }
  );
}

/** The route one level up, when the current one is nested under another. */
export function parentFor(pathname: string): AdminHeading | undefined {
  return HEADINGS.filter(
    (heading) =>
      heading.match !== pathname && pathname.startsWith(`${heading.match}/`),
  ).sort((left, right) => right.match.length - left.match.length)[0];
}
