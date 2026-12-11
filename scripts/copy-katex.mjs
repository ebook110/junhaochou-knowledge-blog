/**
 * Copies the KaTeX stylesheet and fonts to public/vendor/katex/<version>/ (git-ignored).
 * Article pages link it only when their Markdown contains math, so other pages do not
 * download or wait for ~23 KB of CSS. Runs before `astro dev` and `astro build`.
 */
import { cp, mkdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = join(root, "node_modules/katex/dist");
const { version } = JSON.parse(
  await readFile(join(root, "node_modules/katex/package.json"), "utf8"),
);
const vendor = join(root, "public/vendor/katex");
const target = join(vendor, version);

await rm(vendor, { recursive: true, force: true });
await mkdir(target, { recursive: true });
await cp(join(source, "katex.min.css"), join(target, "katex.min.css"));
await cp(join(source, "fonts"), join(target, "fonts"), {
  recursive: true,
  filter: (path) => !/\.(ttf|woff)$/u.test(path),
});
console.log(`KaTeX ${version} styles copied to public/vendor/katex/${version}/`);
