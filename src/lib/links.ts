/** Whether a link leaves the site (an http or https address). */
export function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/** Attributes that open external links in a new tab; nothing for internal links. */
export function externalAttrs(href: string): { target?: string; rel?: string } {
  if (isExternal(href)) {
    return { target: "_blank", rel: "noopener noreferrer" };
  }
  return {};
}
