import { SITE, ROUTES, SITE_URL } from "./config";

const TITLE_SUFFIX = " | REVOLVER";
const TITLE_MAX = 60;
const DESC_MAX = 160;

/* ─── string utilities ──────────────────────────────────────── */

export function clamp(str, max) {
  if (!str) return "";
  if (str.length <= max) return str;
  return str.slice(0, max - 1).trimEnd() + "…";
}

export function buildTitle(title, { absolute = false } = {}) {
  if (!title) return SITE.name;
  if (absolute) return clamp(title, TITLE_MAX + TITLE_SUFFIX.length);
  return clamp(`${title}${TITLE_SUFFIX}`, TITLE_MAX + TITLE_SUFFIX.length);
}

export function buildDescription(desc) {
  return clamp(desc || "", DESC_MAX);
}

/* ─── URL utilities ─────────────────────────────────────────── */

export function absoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return SITE_URL + "/";
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return SITE_URL + path;
}

export function canonicalFor(pathname) {
  // strip query and hash for canonical
  const clean = (pathname || "/").split("?")[0].split("#")[0];
  // strip trailing slash except for root
  const norm = clean === "/" ? "/" : clean.replace(/\/+$/, "");
  return absoluteUrl(norm);
}

export function hreflangAlternates(pathname) {
  const path = canonicalFor(pathname).replace(SITE_URL, "");
  return [
    ...SITE.supportedLocales.map((lng) => ({
      hreflang: lng,
      href: `${SITE_URL}${path}${path.includes("?") ? "&" : "?"}lng=${lng}`,
    })),
    { hreflang: "x-default", href: `${SITE_URL}${path}` },
  ];
}

/* ─── route metadata resolution ─────────────────────────────── */

export function metaForRoute(pathname, overrides = {}) {
  const base = ROUTES[pathname] || {};
  return {
    title: base.title || SITE.name,
    titleAbsolute: base.titleAbsolute || null,
    description: base.description || "",
    keywords: base.keywords || "",
    image: base.image || SITE.defaultImage,
    type: base.type || "website",
    ...overrides,
  };
}

/* ─── slug + text utilities (used for dynamic blog SEO) ─────── */

export function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function plainText(markdownish) {
  if (!markdownish) return "";
  return String(markdownish)
    .replace(/[#>*_`~\[\]\(\)]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function readingTimeMinutes(text) {
  const words = plainText(text).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
