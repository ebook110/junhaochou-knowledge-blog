import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import codeMeta from "./src/remark/code-meta.mjs";
import { legacyCategoryRedirects } from "./src/data/site.ts";

// V5 (比特小屋) removed the research and project sections and the ANSYS article; V4 had already
// merged several V2 sections. Keep every old public URL working.
// nginx/default.conf mirrors these as HTTP 301s; the generated meta-refresh pages are the fallback.
const retiredPages = [
  "/research",
  "/research/vnbtatizr-molecular-dynamics",
  "/research/uts-machine-learning-interpretation",
  "/projects",
  "/projects/knowledge-blog",
  "/projects/uts-machine-learning",
  "/projects/vnbtatizr-md",
];
const redirects = {
  ...Object.fromEntries(retiredPages.map((path) => [path, "/"])),
  "/articles/ansys-codex-workflow": "/articles/",
  "/categories": "/articles/",
  "/friends": "/links/",
  ...Object.fromEntries(
    Object.entries(legacyCategoryRedirects).map(([category, target]) => [
      `/categories/${category}`,
      target,
    ]),
  ),
};

export default defineConfig({
  site: "https://junhaochou.com",
  output: "static",
  redirects,
  // Fetch the next page when a link is hovered or focused, so navigation feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  integrations: [
    mdx(),
    sitemap({ filter: (page) => !new URL(page).pathname.startsWith("/admin/") }),
  ],
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath, codeMeta], rehypePlugins: [rehypeKatex] }),
  },
  vite: { plugins: [tailwindcss()] },
});
