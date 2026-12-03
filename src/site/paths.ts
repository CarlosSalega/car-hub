/**
 * Where the site's public pages live: at the root (S1).
 *
 * There is no tenant segment to prefix, so both helpers are pure string work
 * and take no site. They exist anyway — and every generated link, canonical and
 * JSON-LD `url` goes through them — because that is what keeps a header link, a
 * car card and a canonical tag from disagreeing about the path a page lives at.
 * A helper that returned a prefix again would have to be changed in one place
 * instead of everywhere.
 */
export function siteBasePath(): string {
  return "";
}

/**
 * `sitePath("/catalogo")` → `/catalogo`; `sitePath()` → `/`.
 *
 * `path` is optional because the catalog is not the only entry point: a link
 * with no path is the site's home. A missing leading slash is normalized so a
 * caller cannot produce `catalogo` and silently resolve it relative to whatever
 * page it was rendered on.
 */
export function sitePath(path = ""): string {
  const suffix = path && !path.startsWith("/") ? `/${path}` : path;
  return `/${suffix.replace(/^\/+/, "")}`;
}
