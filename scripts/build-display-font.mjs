/**
 * Post-build step: subset the Chinese display face to the glyphs the site actually shows.
 *
 * Contract (see DESIGN.md): the display face is applied only to elements carrying the
 * `font-display` class. This script collects exactly that text from every built HTML page,
 * subsets ZCOOL KuaiLe (SIL OFL 1.1, self-hosted through @fontsource) into one WOFF2,
 * writes it under a content hash and rewrites the placeholder URL in every page.
 *
 * Publishing a new article therefore needs no manual font work: the next build adds its glyphs.
 */
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

export const placeholder = "/fonts/display.woff2";
const root = fileURLToPath(new URL("../dist/", import.meta.url));
const source = fileURLToPath(
  new URL(
    "../node_modules/@fontsource/zcool-kuaile/files/zcool-kuaile-chinese-simplified-400-normal.woff2",
    import.meta.url,
  ),
);
const budgetBytes = 200 * 1024;

async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) return htmlFiles(path);
      return path.endsWith(".html") ? [path] : [];
    }),
  );
  return nested.flat();
}

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(text) {
  return text.replaceAll(/&(#x[\da-f]+|#\d+|[a-z]+);/giu, (match, body) => {
    if (body[0] === "#") {
      const code =
        body[1] === "x" || body[1] === "X"
          ? Number.parseInt(body.slice(2), 16)
          : Number(body.slice(1));
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return entities[body.toLowerCase()] ?? match;
  });
}

/** Returns the inner HTML of an element that opens at `start`, honouring nested same-name tags. */
function innerHtml(html, start, tag) {
  const openEnd = html.indexOf(">", start) + 1;
  const pattern = new RegExp(`<(/?)${tag}\\b[^>]*>`, "giu");
  pattern.lastIndex = openEnd;
  let depth = 1;
  for (let match = pattern.exec(html); match; match = pattern.exec(html)) {
    depth += match[1] ? -1 : 1;
    if (depth === 0) return html.slice(openEnd, match.index);
  }
  return "";
}

export function displayText(html) {
  const body = html
    .replaceAll(/<script\b[\s\S]*?<\/script>/giu, "")
    .replaceAll(/<style\b[\s\S]*?<\/style>/giu, "")
    .replaceAll(/<template\b[\s\S]*?<\/template>/giu, "");
  const opener = /<([a-z][\w-]*)\b([^>]*)>/giu;
  let text = "";
  for (const match of body.matchAll(opener)) {
    const tag = match[1].toLowerCase();
    if (!/\bclass="[^"]*\bfont-display\b[^"]*"/u.test(match[2])) continue;
    text += decode(innerHtml(body, match.index, tag).replaceAll(/<[^>]+>/gu, " "));
  }
  return text;
}

async function main() {
  const pages = await htmlFiles(root);
  const glyphs = new Set();
  for (let code = 0x20; code < 0x7f; code += 1) glyphs.add(String.fromCodePoint(code));
  for (const character of "，。、：；！？“”‘’（）《》「」—…·") glyphs.add(character);

  const contents = new Map();
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    contents.set(page, html);
    for (const character of displayText(html)) if (character.trim()) glyphs.add(character);
  }

  const text = [...glyphs].sort().join("");
  const font = await subsetFont(await readFile(source), text, { targetFormat: "woff2" });
  if (font.length > budgetBytes) {
    throw new Error(
      `Display font is ${(font.length / 1024).toFixed(1)} KiB (budget ${budgetBytes / 1024} KiB). ` +
        "Reduce text set in the display face or raise the budget deliberately.",
    );
  }

  const hash = createHash("sha256").update(font).digest("hex").slice(0, 10);
  const publicPath = `/fonts/display.${hash}.woff2`;
  const fontDirectory = join(root, "fonts");
  await mkdir(fontDirectory, { recursive: true });
  for (const entry of await readdir(fontDirectory)) {
    if (/^display\.[\da-f]+\.woff2$/u.test(entry)) await rm(join(fontDirectory, entry));
  }
  await writeFile(join(fontDirectory, `display.${hash}.woff2`), font);

  let rewritten = 0;
  for (const [page, html] of contents) {
    if (!html.includes(placeholder)) continue;
    await writeFile(page, html.replaceAll(placeholder, publicPath));
    rewritten += 1;
  }

  console.log(
    `Display font: ${glyphs.size} glyphs, ${(font.length / 1024).toFixed(1)} KiB -> ${publicPath}; ` +
      `${rewritten}/${pages.length} pages linked (${relative(process.cwd(), source)}).`,
  );
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]).toLowerCase() : "";
if (invokedPath === fileURLToPath(import.meta.url).toLowerCase()) {
  await main();
}
