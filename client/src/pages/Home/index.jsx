import { AnimatePresence } from "framer-motion";
import { useAppContext } from "@context/AppContext";
import PageLayout from "@components/layout/PageLayout";
import Loader from "@components/ui/Loader";
import { SEO, breadcrumbSchema, faqSchema, offerCatalogSchema } from "@seo";
import { PRICING_PLANS } from "@constants/pricing";

import Hero from "./sections/Hero";
import Marquee from "./sections/Marquee";
import Services from "./sections/Services";
import Benefits from "./sections/Benefits";
import Pricing from "./sections/Pricing";
import Portfolio from "./sections/Portfolio";
import CTA from "./sections/CTA";

const HOME_FAQ = [
  {
    question: "What services does REVOLVER offer?",
    answer:
      "REVOLVER provides social media marketing, paid advertising (Meta, Google, TikTok, YouTube), content marketing and creative production, and audio services including sonic branding.",
  },
  {
    question: "How much does it cost to work with REVOLVER?",
    answer:
      "Packages start at 1,500₾/month for our Starter plan. We also offer Business (2,500₾) and Premium (3,500₾) tiers, plus custom enterprise scopes. See the Pricing page for full details.",
  },
  {
    question: "Do you work with international clients?",
    answer:
      "Yes. We work with brands worldwide. Our team is bilingual (English and Georgian) and we run campaigns across global ad platforms with multi-currency reporting.",
  },
];

export default function Home() {
  const { isLoading, finishLoading } = useAppContext();

  const homeSchema = [
    breadcrumbSchema([{ name: "Home", path: "/" }]),
    faqSchema(HOME_FAQ),
    offerCatalogSchema(
      PRICING_PLANS.map((p) => ({
        name: p.key.charAt(0).toUpperCase() + p.key.slice(1),
        price: p.price.replace(/[^\d.]/g, ""),
        currency: "GEL",
        url: "/pricing",
      })),
    ),
  ];

  return (
    <>
      <SEO schema={homeSchema} />
      <AnimatePresence>
        {isLoading && <Loader onDone={finishLoading} />}
      </AnimatePresence>

      {!isLoading && (
        <PageLayout>
          <Hero />
          <Marquee />
          <Services />
          <Benefits />
          <Pricing />
          <Portfolio />
          <CTA />
        </PageLayout>
      )}
    </>
  );
}
