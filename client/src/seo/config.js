/**
 * Single source of truth for site-wide SEO config.
 * Override per environment via Vite env vars (VITE_SITE_URL, VITE_GA_ID, VITE_GSC_TOKEN).
 */

const env = (typeof import.meta !== "undefined" && import.meta.env) || {};

export const SITE_URL = (env.VITE_SITE_URL || "https://revolver.ge").replace(/\/$/, "");

export const SITE = {
  name: "REVOLVER",
  legalName: "REVOLVER Agency",
  domain: SITE_URL,
  defaultLocale: "en",
  supportedLocales: ["en", "ka"],
  defaultImage: `${SITE_URL}/og-image.jpg`,
  defaultImageWidth: 1200,
  defaultImageHeight: 630,
  twitterHandle: "@revolveragency",
  themeColor: "#080808",
  themeColorLight: "#fafafa",
  brandColor: "#e85d04",
  contact: {
    email: "amirandolidze5@gmail.com",
    phone: "+995-555-000-000",
    address: {
      street: "Rustaveli Ave",
      city: "Tbilisi",
      region: "Tbilisi",
      postalCode: "0108",
      country: "GE",
    },
  },
  social: [
    "https://www.instagram.com/revolveragency",
    "https://www.tiktok.com/@revolveragency",
    "https://www.linkedin.com/company/revolveragency",
    "https://www.facebook.com/revolveragency",
  ],
  founded: "2022",
};

export const GA_ID = env.VITE_GA_ID || "";
export const GSC_TOKEN = env.VITE_GSC_TOKEN || "";

/**
 * Per-route SEO. Keys are pathnames (no trailing slash, except root).
 * Each entry: { title, description, keywords, image?, type?, schema? }
 *  - title is auto-suffixed with " | REVOLVER" by buildTitle() unless absolute
 *  - description aim: 140–160 chars
 *  - title aim: 50–60 chars (excluding suffix)
 */
export const ROUTES = {
  "/": {
    title: "Premium Digital Marketing Agency",
    titleAbsolute: "REVOLVER — Premium Digital Marketing Agency",
    description:
      "REVOLVER is a premium digital marketing agency. We grow brands through strategy, paid media, content, and creative production with measurable ROI.",
    keywords:
      "digital marketing agency, social media marketing, paid ads, content marketing, brand strategy, video production, Tbilisi marketing agency",
    type: "website",
    priority: 1.0,
    changefreq: "weekly",
  },
  "/services": {
    title: "Marketing Services Built for Real Results",
    description:
      "Full-funnel marketing services: social media, paid ads, content production, and audio branding. Strategy and execution under one roof.",
    keywords: "marketing services, paid ads, social media management, content production, audio branding",
    type: "website",
    priority: 0.9,
    changefreq: "monthly",
  },
  "/services/social-media": {
    title: "Social Media Marketing & Management",
    description:
      "Grow audience and engagement on Instagram, TikTok, Facebook, and LinkedIn. Strategy, daily content, scheduling, and paid amplification.",
    keywords: "social media marketing, Instagram marketing, TikTok marketing, social media management",
    type: "service",
    priority: 0.8,
    changefreq: "monthly",
  },
  "/services/content-marketing": {
    title: "Content Marketing, Copy & Creative Production",
    description:
      "Brand storytelling that converts. Copywriting, graphic design, photography, video and motion design — built for performance.",
    keywords: "content marketing, copywriting, graphic design, video production, brand storytelling",
    type: "service",
    priority: 0.8,
    changefreq: "monthly",
  },
  "/services/digital-ads": {
    title: "Digital Advertising & Paid Media",
    description:
      "Meta, Google, YouTube and TikTok ads engineered for ROAS. Lead-gen, e-commerce funnels, retargeting and creative testing at scale.",
    keywords: "digital advertising, Google Ads, Meta Ads, paid media, ROAS, lead generation",
    type: "service",
    priority: 0.8,
    changefreq: "monthly",
  },
  "/services/audio": {
    title: "Audio Services, Sonic Branding & Voiceover",
    description:
      "Original music, voiceover, mixing/mastering and sonic identity. Sound that elevates your brand across every audio touchpoint.",
    keywords: "audio branding, sonic branding, voiceover, music production, audio mastering",
    type: "service",
    priority: 0.7,
    changefreq: "monthly",
  },
  "/about": {
    title: "About REVOLVER — Our Mission & Team",
    description:
      "Meet REVOLVER: the team, the values, and the mission behind a results-driven digital marketing agency trusted by 150+ brands.",
    keywords: "about revolver agency, marketing team, agency values, agency mission",
    type: "website",
    priority: 0.6,
    changefreq: "monthly",
  },
  "/work": {
    title: "Our Work — Case Studies & Portfolio",
    description:
      "Selected case studies across social, video, branding and paid ads. Real campaigns, real numbers — see what we've built.",
    keywords: "marketing case studies, agency portfolio, marketing results, ROAS case studies",
    type: "website",
    priority: 0.8,
    changefreq: "weekly",
  },
  "/pricing": {
    title: "Pricing — Transparent Marketing Packages",
    description:
      "Clear, fixed-price marketing packages. Starter, Business and Premium plans with no surprises and no long-term contracts.",
    keywords: "marketing agency pricing, social media management pricing, marketing packages",
    type: "website",
    priority: 0.8,
    changefreq: "monthly",
  },
  "/blog": {
    title: "Marketing Blog — Strategy, Ads & Content Insights",
    description:
      "Senior-level marketing insights: paid media frameworks, copywriting, content strategy, sonic branding, and platform deep-dives.",
    keywords: "marketing blog, paid media insights, content strategy, advertising frameworks",
    type: "website",
    priority: 0.8,
    changefreq: "weekly",
  },
  "/privacy": {
    title: "Privacy Policy",
    description:
      "How REVOLVER Agency collects, uses, and protects your personal information. Your privacy rights and our commitments to you.",
    keywords: "privacy policy, data protection, personal information",
    type: "website",
    priority: 0.3,
    changefreq: "yearly",
  },
  "/terms": {
    title: "Terms of Service",
    description:
      "The terms governing use of REVOLVER Agency's website and services. Read before engaging our services or using our site.",
    keywords: "terms of service, legal terms, agency contract",
    type: "website",
    priority: 0.3,
    changefreq: "yearly",
  },
};

/* Routes that must NEVER be indexed */
export const NOINDEX_PATTERNS = [
  /^\/revolver-studio(\/|$)/, // admin
  /^\/api(\/|$)/,
  /^\/_/,                     // internal
];

export function isNoIndex(pathname) {
  return NOINDEX_PATTERNS.some((re) => re.test(pathname));
}
