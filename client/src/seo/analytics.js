/**
 * GA4 + Google Search Console verification — runtime, env-driven.
 *  - Tag is injected only if VITE_GA_ID is set (no-op otherwise).
 *  - Loaded async/defer so it doesn't block LCP.
 *  - SPA route changes are tracked via trackPageview(path).
 *  - GSC verification meta is injected if VITE_GSC_TOKEN is set.
 */

import { GA_ID, GSC_TOKEN } from "./config";

let initialized = false;

export function initAnalytics() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  injectGSC();
  if (!GA_ID) return;

  // gtag bootstrap stub — calls queue until script loads
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, {
    send_page_view: false, // we manage SPA pageviews manually
    anonymize_ip: true,
    transport_type: "beacon",
  });

  // Async load so it never blocks first paint
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
}

export function trackPageview(path, title) {
  if (!GA_ID || typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", "page_view", {
    page_path: path,
    page_title: title || document.title,
    page_location: window.location.href,
  });
}

export function trackEvent(name, params = {}) {
  if (!GA_ID || typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", name, params);
}

function injectGSC() {
  if (!GSC_TOKEN) return;
  if (document.querySelector('meta[name="google-site-verification"]')) return;
  const m = document.createElement("meta");
  m.setAttribute("name", "google-site-verification");
  m.setAttribute("content", GSC_TOKEN);
  document.head.appendChild(m);
}
