import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import codeMeta from "./src/remark/code-meta.mjs";
import { legacyCategoryTopics } from "./src/data/site.ts";

// V4 merged several V2 sections. Keep every old public URL working.
// nginx/default.conf mirrors these as HTTP 301s; the generated meta-refresh pages are the fallback.
const redirects = {
  "/projects": "/research/#projects",
  "/categories": "/articles/",
  "/tools": "/about/#tools",
  "/friends": "/about/#friends",
  ...Object.fromEntries(
    Object.entries(legacyCategoryTopics).map(([category, topic]) => [
      `/categories/${category}`,
      `/articles/?topic=${topic}`,
    ]),
  ),
};

export default defineConfig({
  site: "https://junhaochou.com",
  output: "static",
  redirects,
  integrations: [
    mdx(),
    sitemap({ filter: (page) => !new URL(page).pathname.startsWith("/admin/") }),
  ],
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath, codeMeta], rehypePlugins: [rehypeKatex] }),
  },
  vite: { plugins: [tailwindcss()] },
});
