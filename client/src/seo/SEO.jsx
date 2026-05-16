import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { SITE } from "./config";
import {
  buildTitle,
  buildDescription,
  canonicalFor,
  hreflangAlternates,
  metaForRoute,
  absoluteUrl,
} from "./helpers";
import { isNoIndex } from "./config";

/**
 * Manages document <head> for the current page.
 * Single-source SEO component — pass overrides only for dynamic pages
 * (blog posts, etc). Static pages can rely on /src/seo/config.js routes.
 *
 * Props:
 *   title         string                  page title (without site suffix)
 *   titleAbsolute string                  full title — bypasses suffix
 *   description   string                  meta description (140–160 chars)
 *   keywords      string                  comma-separated keywords
 *   canonical     string                  override canonical URL (default: current path)
 *   image         string                  OG/Twitter image (absolute or path)
 *   imageAlt      string                  alt text for OG image
 *   type          string                  og:type ("website" | "article" | "product"...)
 *   noindex       boolean                 add noindex robots tag
 *   nofollow      boolean                 add nofollow robots tag
 *   schema        object | object[]       JSON-LD schema(s) to inject
 *   article       object                  { publishedTime, modifiedTime, section, tags[] }
 *   alternates    boolean                 emit hreflang tags (default true)
 */
export default function SEO({
  title,
  titleAbsolute,
  description,
  keywords,
  canonical,
  image,
  imageAlt,
  type,
  noindex,
  nofollow,
  schema,
  article,
  alternates = true,
}) {
  const { pathname } = useLocation();

  const meta = useMemo(() => {
    const base = metaForRoute(pathname);
    const finalTitle = title ?? base.title;
    const finalAbs = titleAbsolute ?? base.titleAbsolute;
    return {
      title: finalAbs ? buildTitle(finalAbs, { absolute: true }) : buildTitle(finalTitle),
      description: buildDescription(description ?? base.description),
      keywords: keywords ?? base.keywords,
      canonical: canonical ? absoluteUrl(canonical) : canonicalFor(pathname),
      image: absoluteUrl(image ?? base.image),
      imageAlt: imageAlt || base.title || SITE.name,
      type: type ?? base.type ?? "website",
      noindex: noindex ?? isNoIndex(pathname),
      nofollow: !!nofollow,
    };
  }, [pathname, title, titleAbsolute, description, keywords, canonical, image, imageAlt, type, noindex, nofollow]);

  useEffect(() => {
    document.title = meta.title;

    setMeta("name", "description", meta.description);
    setMeta("name", "keywords", meta.keywords);

    const robots = [
      meta.noindex ? "noindex" : "index",
      meta.nofollow ? "nofollow" : "follow",
      "max-image-preview:large",
      "max-snippet:-1",
      "max-video-preview:-1",
    ].join(", ");
    setMeta("name", "robots", robots);
    setMeta("name", "googlebot", robots);

    setLink("canonical", meta.canonical);

    /* Open Graph */
    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:url", meta.canonical);
    setMeta("property", "og:type", meta.type);
    setMeta("property", "og:site_name", SITE.name);
    setMeta("property", "og:locale", document.documentElement.lang || SITE.defaultLocale);
    setMeta("property", "og:image", meta.image);
    setMeta("property", "og:image:alt", meta.imageAlt);
    setMeta("property", "og:image:width", String(SITE.defaultImageWidth));
    setMeta("property", "og:image:height", String(SITE.defaultImageHeight));

    /* Twitter */
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:site", SITE.twitterHandle);
    setMeta("name", "twitter:creator", SITE.twitterHandle);
    setMeta("name", "twitter:title", meta.title);
    setMeta("name", "twitter:description", meta.description);
    setMeta("name", "twitter:image", meta.image);
    setMeta("name", "twitter:image:alt", meta.imageAlt);

    /* Article-specific */
    if (article && meta.type === "article") {
      if (article.publishedTime) setMeta("property", "article:published_time", article.publishedTime);
      if (article.modifiedTime)  setMeta("property", "article:modified_time", article.modifiedTime);
      if (article.section)       setMeta("property", "article:section", article.section);
      if (Array.isArray(article.tags)) {
        clearMetaAll("property", "article:tag");
        article.tags.forEach((t) => addMeta("property", "article:tag", t));
      }
    } else {
      removeMeta("property", "article:published_time");
      removeMeta("property", "article:modified_time");
      removeMeta("property", "article:section");
      clearMetaAll("property", "article:tag");
    }

    /* hreflang alternates */
    clearLinkAll("alternate");
    if (alternates) {
      hreflangAlternates(meta.canonical.replace(/^https?:\/\/[^/]+/, "")).forEach(({ hreflang, href }) => {
        addLink("alternate", href, { hreflang });
      });
    }

    /* JSON-LD */
    upsertJsonLd(schema);

    return () => {
      // No cleanup — next route will overwrite. Keeping head warm avoids flicker.
    };
  }, [meta, schema, article, alternates]);

  return null;
}

/* ─── DOM head helpers (idempotent: select-or-create-or-update) ─ */

function setMeta(attr, key, content) {
  if (content == null || content === "") {
    removeMeta(attr, key);
    return;
  }
  let el = document.head.querySelector(`meta[${attr}="${cssEscape(key)}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", String(content));
}

function addMeta(attr, key, content) {
  const el = document.createElement("meta");
  el.setAttribute(attr, key);
  el.setAttribute("content", String(content));
  document.head.appendChild(el);
}

function removeMeta(attr, key) {
  const el = document.head.querySelector(`meta[${attr}="${cssEscape(key)}"]`);
  if (el) el.remove();
}

function clearMetaAll(attr, key) {
  document.head.querySelectorAll(`meta[${attr}="${cssEscape(key)}"]`).forEach((el) => el.remove());
}

function setLink(rel, href, extra = {}) {
  let el = document.head.querySelector(`link[rel="${rel}"]:not([data-seo-multi])`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
  Object.entries(extra).forEach(([k, v]) => el.setAttribute(k, v));
}

function addLink(rel, href, extra = {}) {
  const el = document.createElement("link");
  el.setAttribute("rel", rel);
  el.setAttribute("href", href);
  el.setAttribute("data-seo-multi", "");
  Object.entries(extra).forEach(([k, v]) => el.setAttribute(k, v));
  document.head.appendChild(el);
}

function clearLinkAll(rel) {
  document.head
    .querySelectorAll(`link[rel="${rel}"][data-seo-multi]`)
    .forEach((el) => el.remove());
}

function upsertJsonLd(schema) {
  document.head
    .querySelectorAll('script[type="application/ld+json"][data-seo-jsonld]')
    .forEach((el) => el.remove());
  if (!schema) return;
  const list = Array.isArray(schema) ? schema : [schema];
  list.filter(Boolean).forEach((obj) => {
    const el = document.createElement("script");
    el.setAttribute("type", "application/ld+json");
    el.setAttribute("data-seo-jsonld", "");
    el.textContent = JSON.stringify(obj);
    document.head.appendChild(el);
  });
}

function cssEscape(value) {
  if (window.CSS && window.CSS.escape) return window.CSS.escape(value);
  return String(value).replace(/[^a-zA-Z0-9_\-]/g, "\\$&");
}
