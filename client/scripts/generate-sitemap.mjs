#!/usr/bin/env node
/**
 * Generates sitemap.xml + robots.txt at build time.
 * Hooked into `vite build` via the seoBuildPlugin (vite.config.js)
 * but also runnable standalone:  node scripts/generate-sitemap.mjs
 *
 * Output: client/public/sitemap.xml, client/public/robots.txt
 *  - public/* is copied verbatim into dist/ by Vite, so these end up at
 *    https://<domain>/sitemap.xml and /robots.txt with no server config.
 */

import { writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const PUBLIC = resolve(ROOT, "public");

const SITE_URL = (process.env.VITE_SITE_URL || "https://revolver.ge").replace(/\/$/, "");
const SUPPORTED_LOCALES = ["en", "ka"];
const DEFAULT_LOCALE = "en";

/* ─── Pull static routes + dynamic content (blog) from source ─── */

async function loadRoutes() {
  // Dynamic import of the SEO config so a single source of truth wins.
  const cfg = await import(pathToFileURL(resolve(ROOT, "src/seo/config.js")).href);
  return Object.entries(cfg.ROUTES).map(([path, meta]) => ({
    loc: path,
    priority: meta.priority ?? 0.5,
    changefreq: meta.changefreq ?? "monthly",
  }));
}

async function loadBlogPosts() {
  try {
    const mod = await import(pathToFileURL(resolve(ROOT, "src/constants/blog.js")).href);
    return (mod.POSTS || []).map((p) => ({
      loc: `/blog/${p.slug}`,
      lastmod: parseDate(p.date),
      priority: 0.7,
      changefreq: "monthly",
    }));
  } catch {
    return [];
  }
}

function parseDate(input) {
  if (!input) return new Date().toISOString().slice(0, 10);
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

/* ─── XML builders ──────────────────────────────────────────── */

function xmlEscape(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function urlEntry({ loc, lastmod, changefreq, priority }) {
  const fullLoc = `${SITE_URL}${loc}`;
  const alts = SUPPORTED_LOCALES.map(
    (lng) =>
      `    <xhtml:link rel="alternate" hreflang="${lng}" href="${xmlEscape(
        `${fullLoc}?lng=${lng}`,
      )}" />`,
  ).join("\n");
  const xDefault = `    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(fullLoc)}" />`;

  return [
    "  <url>",
    `    <loc>${xmlEscape(fullLoc)}</loc>`,
    lastmod && `    <lastmod>${lastmod}</lastmod>`,
    changefreq && `    <changefreq>${changefreq}</changefreq>`,
    typeof priority === "number" && `    <priority>${priority.toFixed(1)}</priority>`,
    alts,
    xDefault,
    "  </url>",
  ]
    .filter(Boolean)
    .join("\n");
}

function buildSitemap(entries) {
  const today = new Date().toISOString().slice(0, 10);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries.map((e) => urlEntry({ lastmod: today, ...e })),
    "</urlset>",
  ].join("\n");
}

function buildRobots() {
  return [
    "# REVOLVER Agency — robots.txt",
    "User-agent: *",
    "Allow: /",
    "",
    "# Block admin & API",
    "Disallow: /revolver-studio",
    "Disallow: /revolver-studio/",
    "Disallow: /api/",
    "Disallow: /_/",
    "",
    "# Block faceted/filter URLs and tracking params",
    "Disallow: /*?*sort=",
    "Disallow: /*?*filter=",
    "Disallow: /*?*utm_",
    "Disallow: /*?*fbclid",
    "Disallow: /*?*gclid",
    "",
    "# AI bot policy — allow indexing bots, block scrapers",
    "User-agent: GPTBot",
    "Disallow: /",
    "",
    "User-agent: ChatGPT-User",
    "Disallow: /",
    "",
    "User-agent: CCBot",
    "Disallow: /",
    "",
    "User-agent: anthropic-ai",
    "Disallow: /",
    "",
    "User-agent: Google-Extended",
    "Disallow: /",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "Host: " + SITE_URL.replace(/^https?:\/\//, ""),
    "",
  ].join("\n");
}

/* ─── runner ────────────────────────────────────────────────── */

export async function generateSeoArtifacts({ silent = false } = {}) {
  if (!existsSync(PUBLIC)) await mkdir(PUBLIC, { recursive: true });

  const [staticRoutes, blogPosts] = await Promise.all([loadRoutes(), loadBlogPosts()]);
  const all = [...staticRoutes, ...blogPosts];

  const sitemap = buildSitemap(all);
  const robots = buildRobots();

  await Promise.all([
    writeFile(resolve(PUBLIC, "sitemap.xml"), sitemap, "utf8"),
    writeFile(resolve(PUBLIC, "robots.txt"), robots, "utf8"),
  ]);

  if (!silent) {
    console.log(`[seo] sitemap.xml — ${all.length} URLs (${staticRoutes.length} static + ${blogPosts.length} blog)`);
    console.log(`[seo] robots.txt — written`);
  }

  return { count: all.length };
}

// Run if invoked directly
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  generateSeoArtifacts().catch((err) => {
    console.error("[seo] failed:", err);
    process.exit(1);
  });
}
