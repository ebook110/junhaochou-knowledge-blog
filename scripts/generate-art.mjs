/**
 * Generates the site's original raster art from hand-written SVG:
 *   public/art/covers/<slug>.webp  1600×900 article cover (cards and article header)
 *   public/art/og/<slug>.png       1200×630 share card with the article title
 *   public/art/og/default.png      1200×630 share card for every other page
 *   public/icons/*.png             apple-touch-icon, 192/512 app icons, maskable icon
 *
 * Run `npm run art` after adding or renaming an article, then commit the files. Pages fall back to
 * the default share card and a topic placeholder when an article has no generated art yet.
 * Rendering uses Playwright's Chromium and the ZCOOL KuaiLe display face from @fontsource.
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { site, topics } from "../src/data/site.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const articlesDir = join(root, "src/content/articles");
const out = {
  covers: join(root, "public/art/covers"),
  og: join(root, "public/art/og"),
  icons: join(root, "public/icons"),
};
const fontCss = pathToFileURL(join(root, "node_modules/@fontsource/zcool-kuaile/400.css")).href;
const ink = "#1f2440";

// ---------------------------------------------------------------- content

function frontmatter(source) {
  const block = source.match(/^---\r?\n([\s\S]*?)\r?\n---/u)?.[1] ?? "";
  const field = (name) =>
    block
      .match(new RegExp(`^${name}:\\s*(.+)$`, "mu"))?.[1]
      ?.trim()
      .replace(/^["']|["']$/gu, "");
  const tags = (field("tags") ?? "")
    .replace(/^\[|\]$/gu, "")
    .split(",")
    .map((tag) => tag.trim().replace(/^["']|["']$/gu, ""))
    .filter(Boolean);
  return {
    title: field("title"),
    slug: field("slug"),
    topic: field("topic"),
    draft: field("draft") === "true",
    tags,
  };
}

async function readArticles() {
  const files = (await readdir(articlesDir)).filter((file) => /\.mdx?$/u.test(file));
  const articles = [];
  for (const file of files) {
    const data = frontmatter(await readFile(join(articlesDir, file), "utf8"));
    if (!data.slug || !data.title || !data.topic) throw new Error(`${file}: missing frontmatter`);
    if (!data.draft) articles.push(data);
  }
  return articles.sort((a, b) => a.slug.localeCompare(b.slug));
}

// ---------------------------------------------------------------- drawing helpers

function seeded(text) {
  let seed = 2166136261;
  for (const char of text) seed = Math.imul(seed ^ char.codePointAt(0), 16777619);
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const escapeXml = (text) =>
  text.replace(
    /[&<>"]/gu,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char],
  );

/** 小比特, same drawing as src/components/Mascot.astro, in a 120×120 box. */
function mascot(id, mood = "happy") {
  const eyes =
    mood === "wink"
      ? `<ellipse cx="45" cy="64" rx="7.5" ry="9" fill="#fff"/><circle cx="46.5" cy="66" r="4.2" fill="${ink}"/><circle cx="48" cy="63.5" r="1.5" fill="#fff"/><path d="M68 66q7-6 14 0" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`
      : `<ellipse cx="45" cy="64" rx="7.5" ry="9" fill="#fff"/><circle cx="46.5" cy="66" r="4.2" fill="${ink}"/><circle cx="48" cy="63.5" r="1.5" fill="#fff"/><ellipse cx="75" cy="64" rx="7.5" ry="9" fill="#fff"/><circle cx="76.5" cy="66" r="4.2" fill="${ink}"/><circle cx="78" cy="63.5" r="1.5" fill="#fff"/>`;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6c84ff"/><stop offset="1" stop-color="#a66bff"/></linearGradient></defs>
  <path d="M60 12v14" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="60" cy="11" r="7" fill="#ffb547" stroke="${ink}" stroke-width="3.5"/><circle cx="57.5" cy="8.5" r="2" fill="#fff"/>
  <rect x="10" y="26" width="100" height="84" rx="26" fill="#fff" stroke="${ink}" stroke-width="4.5"/>
  <rect x="21" y="37" width="78" height="60" rx="17" fill="url(#${id})"/>
  <path d="M28 44q10-5 22-4" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>
  ${eyes}
  <path d="M53 81q7 6 14 0" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>
  <ellipse cx="33" cy="76" rx="5" ry="3" fill="#ff8fb8" opacity=".7"/><ellipse cx="87" cy="76" rx="5" ry="3" fill="#ff8fb8" opacity=".7"/>`;
}

/** One illustration per topic, drawn in a 240×240 box. */
function motif(topic, hue) {
  const tint = `hsl(${hue} 90% 88%)`;
  const strong = `hsl(${hue} 75% 55%)`;
  const line = `stroke="${ink}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
  switch (topic) {
    case "server":
      return `<rect x="48" y="20" width="144" height="200" rx="18" fill="#fff" ${line}/>
        ${[0, 1, 2]
          .map(
            (
              row,
            ) => `<rect x="66" y="${42 + row * 58}" width="108" height="40" rx="9" fill="${tint}" ${line}/>
        <circle cx="88" cy="${62 + row * 58}" r="7" fill="${row === 1 ? "#ffb547" : "#3ddc97"}"/>
        <path d="M112 ${56 + row * 58}h46M112 ${68 + row * 58}h30" ${line} stroke-width="5"/>`,
          )
          .join("")}`;
    case "opensource":
      return `<path d="M70 40v160M70 120q0-40 50-40h40" fill="none" ${line}/>
        <circle cx="70" cy="40" r="20" fill="#fff" ${line}/><circle cx="70" cy="200" r="20" fill="${tint}" ${line}/>
        <circle cx="70" cy="120" r="14" fill="${strong}" ${line}/><circle cx="176" cy="80" r="22" fill="#fff" ${line}/>
        <path d="M176 140l9 18 20 3-14 14 3 20-18-9-18 9 3-20-14-14 20-3z" fill="#ffd166" ${line} stroke-width="5"/>`;
    case "gadgets":
      return `<rect x="38" y="16" width="118" height="208" rx="24" fill="#fff" ${line}/>
        <rect x="54" y="42" width="86" height="140" rx="10" fill="${tint}" ${line} stroke-width="5"/>
        <path d="M82 200h30" ${line}/>
        <path d="M150 116h56l20 20v80h-76z" fill="#fff" ${line}/>
        <rect x="166" y="148" width="44" height="50" rx="7" fill="#ffd166" ${line} stroke-width="5"/>
        <path d="M188 148v50M166 172h44" ${line} stroke-width="4"/>`;
    case "crypto":
      return `${[0, 1, 2]
        .map(
          (row) =>
            `<ellipse cx="90" cy="${196 - row * 26}" rx="62" ry="20" fill="${row === 2 ? "#ffd166" : "#ffe7a3"}" ${line}/>`,
        )
        .join("")}
        <circle cx="160" cy="92" r="58" fill="#ffd166" ${line}/><circle cx="160" cy="92" r="40" fill="none" ${line} stroke-width="4"/>
        <path d="M160 64l22 28-22 28-22-28z" fill="${strong}" ${line} stroke-width="5"/>`;
    case "invest":
      return `<path d="M30 214h184" ${line}/>
        ${[
          [44, 150],
          [90, 118],
          [136, 132],
          [182, 74],
        ]
          .map(
            ([x, top], index) =>
              `<rect x="${x}" y="${top}" width="34" height="${214 - top}" rx="7" fill="${index === 3 ? strong : tint}" ${line}/>`,
          )
          .join("")}
        <path d="M40 112l50-34 46 16 70-64" fill="none" ${line} stroke="${ink}"/>
        <path d="M178 28h30v30" fill="none" ${line}/>`;
    case "life":
      return `<path d="M56 96h112v70a44 44 0 0 1-44 44h-24a44 44 0 0 1-44-44z" fill="#fff" ${line}/>
        <path d="M168 112h14a24 24 0 0 1 0 48h-16" fill="none" ${line}/>
        <path d="M70 110h84" stroke="${strong}" stroke-width="10" stroke-linecap="round"/>
        <path d="M90 70q-12-16 0-32M120 70q-12-16 0-32M150 70q-12-16 0-32" fill="none" ${line} stroke-width="5"/>
        <path d="M40 222h160" ${line}/>`;
    default:
      // software
      return `<rect x="20" y="36" width="200" height="168" rx="20" fill="#fff" ${line}/>
        <path d="M20 76h200" ${line}/>
        <circle cx="46" cy="56" r="7" fill="#ff6b8b"/><circle cx="68" cy="56" r="7" fill="#ffd166"/><circle cx="90" cy="56" r="7" fill="#3ddc97"/>
        <path d="M70 116l-26 24 26 24M118 112l-20 56M146 116l26 24-26 24" fill="none" ${line} stroke="${strong}"/>
        <circle cx="196" cy="186" r="30" fill="${tint}" ${line}/><circle cx="196" cy="186" r="10" fill="#fff" ${line} stroke-width="5"/>`;
  }
}

function decorations(random, width, height, count, avoid) {
  const items = [];
  for (let index = 0; index < count; index += 1) {
    const x = random() * width;
    const y = random() * height;
    if (
      avoid &&
      x > avoid.x &&
      x < avoid.x + avoid.width &&
      y > avoid.y &&
      y < avoid.y + avoid.height
    )
      continue;
    const kind = random();
    const size = 18 + random() * 34;
    const opacity = (0.35 + random() * 0.45).toFixed(2);
    if (kind < 0.45)
      items.push(
        `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" font-size="${size.toFixed(0)}" fill="#fff" opacity="${opacity}" font-family="ui-monospace, Consolas, monospace" font-weight="700">${random() > 0.5 ? 1 : 0}</text>`,
      );
    else if (kind < 0.75)
      items.push(
        `<path d="M${x} ${y - size / 2}l${size / 6} ${size / 3} ${size / 3} ${size / 6}-${size / 3} ${size / 6}-${size / 6} ${size / 3}-${size / 6}-${size / 3}-${size / 3}-${size / 6} ${size / 3}-${size / 6}z" fill="#fff" opacity="${opacity}"/>`,
      );
    else
      items.push(
        `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(size / 5).toFixed(1)}" fill="#fff" opacity="${opacity}"/>`,
      );
  }
  return items.join("");
}

function background(id, hue, width, height) {
  return `<defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 85% 64%)"/><stop offset="1" stop-color="hsl(${hue + 45} 80% 70%)"/>
    </linearGradient>
    <pattern id="${id}-grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="2" fill="#fff" opacity=".22"/>
    </pattern>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#${id}-bg)"/>
  <rect width="${width}" height="${height}" fill="url(#${id}-grid)"/>`;
}

// ---------------------------------------------------------------- compositions

function coverSvg(article, topic) {
  const random = seeded(article.slug);
  const width = 1600;
  const height = 900;
  const hue = topic.hue;
  // Motif (432px) and mascot (360px) sit inside the central 880px, so square-ish card crops
  // and the 21:9 article banner keep both.
  const motifX = 380 + Math.round(random() * 20);
  const tilt = (random() * 10 - 5).toFixed(1);
  const mood = random() > 0.6 ? "wink" : "happy";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    ${background("c", hue, width, height)}
    <circle cx="${300 + random() * 200}" cy="${120 + random() * 120}" r="260" fill="#fff" opacity=".12"/>
    <circle cx="${1250 + random() * 200}" cy="${700 + random() * 120}" r="320" fill="#fff" opacity=".1"/>
    ${decorations(random, width, height, 46, { x: 340, y: 180, width: 920, height: 560 })}
    <ellipse cx="800" cy="712" rx="440" ry="40" fill="${ink}" opacity=".14"/>
    <g transform="translate(${motifX} 230) rotate(${tilt} 216 216) scale(1.8)">${motif(article.topic, hue)}</g>
    <g transform="translate(852 290) rotate(${-tilt} 180 180) scale(3)">${mascot("cm", mood)}</g>
  </svg>`;
}

function shareSvg({ id, hue, topicSlug, mood }) {
  const random = seeded(id);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="630" viewBox="0 0 520 630">
    ${background("s", hue, 520, 630)}
    ${decorations(random, 520, 630, 22, { x: 40, y: 120, width: 440, height: 440 })}
    <g transform="translate(70 70) scale(1.15)">${motif(topicSlug, hue)}</g>
    <g transform="translate(250 330) scale(2)">${mascot("sm", mood)}</g>
  </svg>`;
}

const pageCss = `@import url("${fontCss}");
  * { box-sizing: border-box; margin: 0; }
  html, body { background: transparent; }
  body { font-family: "ZCOOL KuaiLe", "Microsoft YaHei", sans-serif; }
  svg { display: block; }`;

function shareHtml({ title, label, hue, topicSlug, mood, id, footer }) {
  const size = title.length > 26 ? 54 : title.length > 16 ? 62 : 72;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${pageCss}
    .card { display: grid; grid-template-columns: 680px 520px; width: 1200px; height: 630px; background: #f3f6fc; }
    .text { display: flex; flex-direction: column; justify-content: space-between; padding: 64px 56px 56px 72px; }
    .badge { align-self: flex-start; border-radius: 999px; background: hsl(${hue} 90% 92%); padding: 10px 24px; color: hsl(${hue} 70% 32%); font-size: 30px; }
    h1 { color: ${ink}; font-size: ${size}px; font-weight: 400; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
    .brand { display: flex; align-items: center; gap: 18px; color: #5b6380; font-size: 30px; }
    .brand svg { width: 64px; height: 64px; }
  </style></head><body><div class="card">
    <div class="text">
      <span class="badge">${escapeXml(label)}</span>
      <h1>${escapeXml(title)}</h1>
      <div class="brand"><svg viewBox="0 0 120 120">${mascot("bm")}</svg><span>${escapeXml(footer)}</span></div>
    </div>
    ${shareSvg({ id, hue, topicSlug, mood })}
  </div></body></html>`;
}

function iconSvg(size, { padding, rounded }) {
  const inner = size - padding * 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs><linearGradient id="ib" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef2ff"/><stop offset="1" stop-color="#ffe3f1"/></linearGradient></defs>
    <rect width="${size}" height="${size}" rx="${rounded ? size * 0.22 : 0}" fill="url(#ib)"/>
    <g transform="translate(${padding} ${padding}) scale(${inner / 120})">${mascot("im")}</g>
  </svg>`;
}

// ---------------------------------------------------------------- rendering

// Pages are loaded from a file:// URL so the @fontsource stylesheet and its font files resolve.
const scratch = join(root, "node_modules/.cache/generate-art");

async function render(page, html, width, height, transparent = false) {
  await page.setViewportSize({ width, height });
  const file = join(scratch, "page.html");
  await writeFile(file, html);
  await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
  await page.evaluate(async () => {
    await Promise.all(
      [...document.querySelectorAll("h1, .brand span, .badge")].map((el) =>
        document.fonts.load(`40px "ZCOOL KuaiLe"`, el.textContent ?? ""),
      ),
    );
    await document.fonts.ready;
  });
  return page.screenshot({ type: "png", omitBackground: transparent });
}

const svgPage = (svg) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${pageCss}</style></head><body>${svg}</body></html>`;

async function main() {
  const articles = await readArticles();
  const only = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
  for (const dir of [...Object.values(out), scratch]) await mkdir(dir, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  try {
    for (const article of articles) {
      if (only.length && !only.includes(article.slug)) continue;
      const topic = topics.find((item) => item.slug === article.topic);
      if (!topic) throw new Error(`${article.slug}: unknown topic ${article.topic}`);

      const cover = await render(page, svgPage(coverSvg(article, topic)), 1600, 900);
      await sharp(cover)
        .webp({ quality: 80, effort: 6 })
        .toFile(join(out.covers, `${article.slug}.webp`));

      const share = await render(
        page,
        shareHtml({
          id: article.slug,
          title: article.title,
          label: topic.name,
          hue: topic.hue,
          topicSlug: topic.slug,
          mood: "happy",
          footer: site.name,
        }),
        1200,
        630,
      );
      await sharp(share)
        .png({ compressionLevel: 9, palette: true, quality: 90 })
        .toFile(join(out.og, `${article.slug}.png`));
      console.log(`art: ${article.slug}`);
    }

    if (!only.length) {
      const share = await render(
        page,
        shareHtml({
          id: "default",
          title: site.tagline,
          label: "实用科技教程",
          hue: 230,
          topicSlug: "server",
          mood: "wink",
          footer: `${site.name} · ${site.englishName}`,
        }),
        1200,
        630,
      );
      await sharp(share)
        .png({ compressionLevel: 9, palette: true, quality: 90 })
        .toFile(join(out.og, "default.png"));

      const icons = [
        ["apple-touch-icon.png", 180, { padding: 22, rounded: false }],
        ["icon-192.png", 192, { padding: 18, rounded: true }],
        ["icon-512.png", 512, { padding: 48, rounded: true }],
        ["icon-maskable-512.png", 512, { padding: 112, rounded: false }],
      ];
      for (const [name, size, options] of icons) {
        const png = await render(
          page,
          svgPage(iconSvg(size, options)),
          size,
          size,
          options.rounded,
        );
        await writeFile(
          join(out.icons, name),
          await sharp(png).png({ compressionLevel: 9 }).toBuffer(),
        );
      }
      console.log("art: default share card and icons");
    }
  } finally {
    await browser.close();
  }
}

await main();
