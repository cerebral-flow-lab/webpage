/**
 * Builds an internal link that respects the configured base path.
 *
 * The site is served at the top of franca-schmid.com, but a preview may live
 * under a sub-path (such as /webpage/). Every internal link goes through this
 * function, so changing `base` in astro.config.mjs is the only change needed.
 */
export function joinBase(base: string, path: string): string {
  const trimmedBase = base.replace(/\/+$/, "");
  const trimmedPath = path.replace(/^\/+/, "");
  if (trimmedPath === "") {
    return `${trimmedBase}/`;
  }
  return `${trimmedBase}/${trimmedPath}`;
}

export function url(path: string): string {
  return joinBase(import.meta.env.BASE_URL, path);
}
