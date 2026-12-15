/**
 * Stable anchor id for a source entry on /about#<anchor>.
 * Keep this in sync with the source list on about.astro.
 */
export const sourceAnchor = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
