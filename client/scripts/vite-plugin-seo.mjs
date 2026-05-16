/**
 * Vite plugin — runs sitemap/robots generation right before bundling
 * so the freshly written files in /public are picked up and copied to /dist.
 */
import { generateSeoArtifacts } from "./generate-sitemap.mjs";

export default function seoBuildPlugin() {
  return {
    name: "revolver-seo",
    apply: "build",
    async buildStart() {
      await generateSeoArtifacts();
    },
  };
}
