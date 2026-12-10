import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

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

// V4 merged sections; each legacy route must still resolve through a redirect page.
const expectedRedirects = {
  "projects/index.html": "/research/#projects",
  "categories/index.html": "/articles/",
  "tools/index.html": "/about/#tools",
  "friends/index.html": "/about/#friends",
  "categories/vps/index.html": "/articles/?topic=engineering",
  "categories/ansys/index.html": "/articles/?topic=computing",
  "categories/learning/index.html": "/articles/?topic=methods",
  "categories/cards/index.html": "/articles/?topic=digital",
};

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
  if (!isAdmin) {
    if (!/<title>[^<]+<\/title>/iu.test(content)) fail(file, "missing a non-empty title");
    if (!meta(content, "description")) fail(file, "missing description metadata");
    if (!/<link\s+rel=["']canonical["'][^>]+href=["']https:\/\/junhaochou\.com/iu.test(content)) {
      fail(file, "missing canonical URL");
    }
  }

  for (const image of content.matchAll(/<img\b[^>]*>/giu)) {
    if (!/\salt=["'][^"']*["']/iu.test(image[0])) fail(file, "image is missing an alt attribute");
  }

  if (/^(articles|research|projects)\/[^/]+\/index\.html$/u.test(route)) {
    if (!content.includes("data-pagefind-body")) fail(file, "canonical detail lacks Pagefind body");
    if (content.includes('data-pagefind-ignore="all"')) fail(file, "canonical detail is ignored");
    if (meta(content, "og:type") !== "article") fail(file, "detail Open Graph type is not article");
  }
}

if (pagefindBodies !== 14) {
  failures.push(`Expected 14 canonical Pagefind bodies, found ${pagefindBodies}.`);
}

const homepagePath = join(root, "index.html");
const homepage = await readFile(homepagePath, "utf8");
if (!homepage.includes("FORM: V4 Research Notebook")) {
  fail(homepagePath, "V4 design direction contract was removed by the build");
}
for (const route of Object.keys(expectedRedirects)) {
  if (!redirectRoutes.includes(route)) failures.push(`Missing legacy redirect page: ${route}`);
}
if (allFiles.some((file) => /\.(glb|blend)$/iu.test(file))) {
  failures.push("dist contains 3D model files; V4 removed the 3D introduction.");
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
    /https:\/\/junhaochou\.com\/(projects|categories|tools|friends)\/<\/loc>/u.test(sitemapContent)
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
