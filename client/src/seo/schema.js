/**
 * JSON-LD schema generators (schema.org).
 * Output is a plain object — render with <script type="application/ld+json">.
 */

import { SITE, SITE_URL } from "./config";
import { absoluteUrl, plainText } from "./helpers";

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE.legalName,
    alternateName: SITE.name,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/icons.svg`,
      width: 512,
      height: 512,
    },
    image: SITE.defaultImage,
    foundingDate: SITE.founded,
    sameAs: SITE.social,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: SITE.contact.phone,
        email: SITE.contact.email,
        contactType: "customer service",
        availableLanguage: ["English", "Georgian"],
      },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.contact.address.street,
      addressLocality: SITE.contact.address.city,
      addressRegion: SITE.contact.address.region,
      postalCode: SITE.contact.address.postalCode,
      addressCountry: SITE.contact.address.country,
    },
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE.name,
    description: "Premium digital marketing agency",
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: SITE.supportedLocales,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/blog?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbSchema(items) {
  // items: [{ name, path }]
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export function serviceSchema({ name, description, path, areaServed = "Worldwide" }) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: absoluteUrl(path),
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed,
    serviceType: name,
  };
}

export function articleSchema({
  title,
  description,
  slug,
  category,
  datePublished,
  dateModified,
  image,
  body,
  authorName = SITE.legalName,
}) {
  const url = absoluteUrl(`/blog/${slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: image || SITE.defaultImage,
    datePublished,
    dateModified: dateModified || datePublished,
    articleSection: category,
    inLanguage: SITE.defaultLocale,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    author: {
      "@type": "Organization",
      name: authorName,
      url: SITE_URL,
    },
    publisher: { "@id": `${SITE_URL}/#organization` },
    wordCount: plainText(body).split(/\s+/).filter(Boolean).length,
  };
}

export function faqSchema(items) {
  // items: [{ question, answer }]
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: it.answer,
      },
    })),
  };
}

export function offerCatalogSchema(plans) {
  // plans: [{ name, price, currency?, description?, url? }]
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "REVOLVER Marketing Packages",
    itemListElement: plans.map((p) => ({
      "@type": "Offer",
      name: p.name,
      price: p.price,
      priceCurrency: p.currency || "GEL",
      description: p.description || "",
      url: p.url ? absoluteUrl(p.url) : SITE_URL + "/pricing",
      availability: "https://schema.org/InStock",
    })),
  };
}

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#localbusiness`,
    name: SITE.legalName,
    image: SITE.defaultImage,
    url: SITE_URL,
    telephone: SITE.contact.phone,
    email: SITE.contact.email,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.contact.address.street,
      addressLocality: SITE.contact.address.city,
      addressRegion: SITE.contact.address.region,
      postalCode: SITE.contact.address.postalCode,
      addressCountry: SITE.contact.address.country,
    },
  };
}
