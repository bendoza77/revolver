import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { initAnalytics, trackPageview } from "./analytics";

/**
 * Mount once at app root. Initializes GA4 (if VITE_GA_ID is set) and
 * fires a page_view on every SPA route change. Title is read after
 * SEO component has updated it (next tick) for accurate reporting.
 */
export function useAnalytics() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    // Defer one tick so SEO.jsx has set document.title for this route
    const id = window.requestAnimationFrame(() => {
      trackPageview(pathname + search, document.title);
    });
    return () => window.cancelAnimationFrame(id);
  }, [pathname, search]);
}
