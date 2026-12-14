import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { policyFor } from "./apply-csp.mjs";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const failures = [];

async function files(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? files(path) : [path];
    }),
  );
  return nested.flat();
}

async function exists(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

function fail(file, message) {
  failures.push(`${relative(root, file)}: ${message}`);
}

function meta(content, property) {
  const escaped = property.replaceAll(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  const pattern = new RegExp(
    `<meta\\s+(?:name|property)=["']${escaped}["'][^>]*content=["']([^"']+)["']`,
    "iu",
  );
  return content.match(pattern)?.[1];
}

const allFiles = await files(root);
const htmlFiles = allFiles.filter((file) => file.endsWith(".html"));
let pagefindBodies = 0;
const redirectRoutes = [];

// V5 retired the research and project sections; V4 merged V2 sections. Each legacy route must
// still resolve through a redirect page.
const expectedRedirects = {
  "research/index.html": "/",
  "research/vnbtatizr-molecular-dynamics/index.html": "/",
  "projects/index.html": "/",
  "projects/knowledge-blog/index.html": "/",
  "articles/ansys-codex-workflow/index.html": "/articles/",
  "categories/index.html": "/articles/",
  "friends/index.html": "/links/",
  "categories/vps/index.html": "/articles/?topic=server",
  "categories/ansys/index.html": "/articles/",
  "categories/learning/index.html": "/articles/?topic=software",
  "categories/cards/index.html": "/articles/?topic=crypto",
};
// The site is anonymous: the owner's name, account and address must not reach public pages.
const identityPattern = /JunhaoChou|ebook110|junhaozhou163/u;

for (const file of htmlFiles) {
  const content = await readFile(file, "utf8");
  const route = relative(root, file).replaceAll("\\", "/");
  const isAdmin = route === "admin/index.html";
  const refresh = content.match(
    /<meta\s+http-equiv=["']refresh["'][^>]*content=["']\d+;\s*url=([^"']+)["']/iu,
  );

  if (refresh) {
    redirectRoutes.push(route);
    const expected = expectedRedirects[route];
    if (expected && refresh[1].replaceAll("&amp;", "&") !== expected) {
      fail(file, `redirects to ${refresh[1]} instead of ${expected}`);
    }
    if (!/<meta\s+name=["']robots["'][^>]*noindex/iu.test(content)) {
      fail(file, "redirect page must be noindex");
    }
    continue;
  }

  if (content.includes("data-pagefind-body")) pagefindBodies += 1;
  if (identityPattern.test(content)) fail(file, "page exposes the owner's identity");
  if (!isAdmin) {
    // Recompute the policy from the shipped HTML: a stale hash would block that page's scripts.
    const policy = content.match(
      /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/u,
    )?.[1];
    if (!policy) fail(file, "missing Content-Security-Policy");
    else if (policy !== policyFor(content)) fail(file, "Content-Security-Policy does not match");
    if (/<[a-z][^>]*\son[a-z]+=["']/iu.test(content))
      fail(file, "inline event handler would be blocked by the Content-Security-Policy");
    // Every share image must be a generated card that ships in this build.
    const shareImage = content.match(
      /<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/iu,
    )?.[1];
    if (!shareImage?.startsWith("https://junhaochou.com/art/og/")) {
      fail(file, `share image must be a generated card under /art/og/, got ${shareImage}`);
    } else if (!(await exists(join(root, new URL(shareImage).pathname.slice(1))))) {
      fail(file, `share image is missing from the build: ${shareImage}`);
    }
    if (!/<title>[^<]+<\/title>/iu.test(content)) fail(file, "missing a non-empty title");
    if (!meta(content, "description")) fail(file, "missing description metadata");
    if (!/<link\s+rel=["']canonical["'][^>]+href=["']https:\/\/junhaochou\.com/iu.test(content)) {
      fail(file, "missing canonical URL");
    }
  }

  for (const image of content.matchAll(/<img\b[^>]*>/giu)) {
    // A bare `alt` is the serialised form of alt="" (decorative image).
    if (!/\salt(?:=["'][^"']*["'])?(?=[\s/>])/iu.test(image[0]))
      fail(file, "image is missing an alt attribute");
  }

  if (/^articles\/[^/]+\/index\.html$/u.test(route)) {
    if (!content.includes("data-pagefind-body")) fail(file, "canonical detail lacks Pagefind body");
    if (content.includes('data-pagefind-ignore="all"')) fail(file, "canonical detail is ignored");
    if (meta(content, "og:type") !== "article") fail(file, "detail Open Graph type is not article");
  }
}

// Every published article plus the four tool pages.
const articleSources = fileURLToPath(new URL("../src/content/articles/", import.meta.url));
let publishedArticles = 0;
for (const entry of await readdir(articleSources)) {
  if (!/\.mdx?$/u.test(entry)) continue;
  const source = await readFile(join(articleSources, entry), "utf8");
  if (!/^draft:\s*true\s*$/mu.test(source.split(/^---\s*$/mu)[1] ?? "")) publishedArticles += 1;
}
const expectedPagefindBodies = publishedArticles + 4;
if (pagefindBodies !== expectedPagefindBodies) {
  failures.push(
    `Expected ${expectedPagefindBodies} canonical Pagefind bodies (${publishedArticles} articles + 4 tool pages), found ${pagefindBodies}.`,
  );
}

const homepagePath = join(root, "index.html");
const homepage = await readFile(homepagePath, "utf8");
if (!homepage.includes("FORM: V5 比特小屋")) {
  fail(homepagePath, "V5 design direction contract was removed by the build");
}
for (const route of Object.keys(expectedRedirects)) {
  if (!redirectRoutes.includes(route)) failures.push(`Missing legacy redirect page: ${route}`);
}
if (allFiles.some((file) => /\.(glb|blend)$/iu.test(file))) {
  failures.push("dist contains 3D model files; the 3D introduction was removed in V4.");
}
const displayFont = homepage.match(/\/fonts\/display\.[\da-f]{10}\.woff2/u)?.[0];
if (!displayFont) {
  fail(
    homepagePath,
    "missing the hashed, subset display font (run scripts/build-display-font.mjs)",
  );
} else {
  const fontPath = join(root, displayFont);
  if (!(await exists(fontPath))) fail(homepagePath, `display font ${displayFont} is not in dist`);
  else if ((await stat(fontPath)).size > 200 * 1024) fail(fontPath, "display font exceeds 200 KiB");
  if (!new RegExp(`<link[^>]+rel="preload"[^>]+href="${displayFont}"`, "u").test(homepage)) {
    fail(homepagePath, "display font is not preloaded");
  }
}
for (const file of htmlFiles) {
  if ((await readFile(file, "utf8")).includes("/fonts/display.woff2")) {
    fail(file, "unresolved display font placeholder");
  }
}
if (/unpkg\.com|fonts\.googleapis\.com/iu.test(homepage)) {
  fail(homepagePath, "homepage contains a forbidden floating CDN or external font");
}

const homepageScripts = new Set(
  [...homepage.matchAll(/<script\b[^>]*\ssrc=["']([^"']+\.js)["']/giu)]
    .map((match) => match[1])
    .filter((source) => source.startsWith("/_astro/")),
);
let homepageGzipBytes = 0;
for (const source of homepageScripts) {
  const scriptPath = join(root, source.slice(1));
  if (!(await exists(scriptPath))) {
    fail(homepagePath, `missing entry script ${source}`);
    continue;
  }
  homepageGzipBytes += gzipSync(await readFile(scriptPath)).byteLength;
}
if (homepageGzipBytes > 100 * 1024) {
  fail(homepagePath, `initial JavaScript is ${(homepageGzipBytes / 1024).toFixed(1)} KiB gzip`);
}

const adminPath = join(root, "admin", "index.html");
const admin = await readFile(adminPath, "utf8");
if (meta(admin, "robots") !== "noindex, nofollow, noarchive") {
  fail(adminPath, "admin robots policy is missing");
}
if (/unpkg\.com|cdn\.jsdelivr\.net/iu.test(admin)) {
  fail(adminPath, "admin still references a floating CDN");
}
if (!admin.includes("/_astro/")) fail(adminPath, "admin does not use a local bundled script");

const requiredArtifacts = [
  "rss.xml",
  "robots.txt",
  "pagefind/pagefind.js",
  "admin/config.yml",
  "admin/preview.css",
];
for (const artifact of requiredArtifacts) {
  if (!(await exists(join(root, artifact)))) failures.push(`Missing dist artifact: ${artifact}`);
}
if (
  !(await exists(join(root, "sitemap-index.xml"))) &&
  !(await exists(join(root, "sitemap-0.xml")))
) {
  failures.push("Missing generated sitemap.");
}

const sitemapFiles = allFiles.filter((file) => /sitemap(?:-\d+)?\.xml$/u.test(file));
for (const sitemapFile of sitemapFiles) {
  const sitemapContent = await readFile(sitemapFile, "utf8");
  if (/https:\/\/junhaochou\.com\/admin\//u.test(sitemapContent)) {
    fail(sitemapFile, "admin route must not be discoverable through the sitemap");
  }
  if (
    /https:\/\/junhaochou\.com\/(research|projects|categories|friends)\/[^<]*<\/loc>/u.test(
      sitemapContent,
    )
  ) {
    fail(sitemapFile, "legacy redirect routes must not be listed in the sitemap");
  }
}

if (failures.length > 0) {
  console.error(
    `Distribution validation failed:\n${failures.map((item) => `- ${item}`).join("\n")}`,
  );
  process.exit(1);
}

console.log(
  `Distribution validation passed: ${htmlFiles.length} HTML files (${redirectRoutes.length} legacy redirects), ${pagefindBodies} canonical Pagefind bodies, ${(homepageGzipBytes / 1024).toFixed(1)} KiB initial JS gzip.`,
);
