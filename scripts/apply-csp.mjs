/**
 * Post-build step: give every public page a Content-Security-Policy <meta>.
 *
 * Runs last, because the hashes must match the final HTML. Each inline script is allowed by its
 * SHA-256, so injected markup cannot run script. Inline styles stay allowed: Shiki, Mermaid and
 * per-topic hues depend on style attributes. The admin page is skipped because Decap CMS needs
 * eval and GitHub; it sits behind Cloudflare Access. Framing is covered by X-Frame-Options,
 * since frame-ancestors has no effect in a <meta>.
 */
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Cloudflare Web Analytics is switched on in the dashboard, so the edge injects this script into
// pages sent to real browsers. It is never in dist/ and plain curl does not show it either.
const analytics = {
  script: "https://static.cloudflareinsights.com",
  report: "https://cloudflareinsights.com",
};

const charset = /<meta\s+charset=["']?utf-8["']?\s*\/?>/iu;

/** Inline JavaScript bodies and external script origins, as the browser will see them. */
export function pageScripts(html) {
  const inline = [];
  const origins = new Set();
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/giu)) {
    const type = attributes.match(/\btype=["']?([^"'\s>]+)/iu)?.[1]?.toLowerCase();
    if (type && type !== "module" && !type.includes("javascript")) continue;
    const src = attributes.match(/\bsrc=["']([^"']+)["']/iu)?.[1];
    if (!src) inline.push(body.replaceAll("\r\n", "\n"));
    else if (/^https:\/\//iu.test(src)) origins.add(new URL(src).origin);
  }
  return { inline, origins: [...origins] };
}

export const scriptHash = (body) =>
  `'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`;

export function policyFor(html) {
  const { inline, origins } = pageScripts(html);
  // Any other external script (the optional Umami setup) reports back to its own origin.
  const others = origins.filter((origin) => origin !== analytics.script);
  const hashes = [...new Set(inline.map(scriptHash))].sort();
  return [
    "default-src 'self'",
    // Pagefind compiles its search index reader from WebAssembly.
    ["script-src 'self' 'wasm-unsafe-eval'", ...hashes, analytics.script, ...others].join(" "),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    ["connect-src 'self'", analytics.report, ...others].join(" "),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

async function main() {
  const root = fileURLToPath(new URL("../dist/", import.meta.url));
  let pages = 0;
  for (const entry of await readdir(root, { recursive: true })) {
    if (!entry.endsWith(".html")) continue;
    const file = join(root, entry);
    const route = relative(root, file).replaceAll("\\", "/");
    const html = await readFile(file, "utf8");
    if (route.startsWith("admin/") || /http-equiv=["']refresh["']/iu.test(html)) continue;
    if (html.includes("Content-Security-Policy")) throw new Error(`${route}: CSP already applied`);
    if (!charset.test(html)) throw new Error(`${route}: no <meta charset> to insert the CSP after`);
    const tag = `<meta http-equiv="Content-Security-Policy" content="${policyFor(html)}">`;
    await writeFile(
      file,
      html.replace(charset, (match) => match + tag),
    );
    pages += 1;
  }
  console.log(`Content-Security-Policy added to ${pages} pages.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
