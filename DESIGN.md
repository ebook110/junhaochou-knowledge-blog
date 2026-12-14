---
name: 比特小屋 Bit Cabin
version: V5 (December 2026)
status: approved direction, implemented
---

# Design — V5 比特小屋

## Direction

A cosy, anonymous tech blog that feels like a small cabin you want to revisit. Practical tutorials sit in rounded cards; the fun lives around them: an original illustrated hero, the robot mascot 小比特, a cartoon cursor, drifting particles, click sparkles and an 8-bit radio. Decoration never blocks reading: every effect is optional, starts after the page is idle and is off by default for visitors who prefer reduced motion.

The design contract is repeated as an HTML comment in `src/layouts/BaseLayout.astro` (`FORM: V5 比特小屋`), and `scripts/check-dist.mjs` fails the build if it disappears.

## Tokens (`src/styles/global.css`)

| Token                                      | Light     | Dark      | Use                                   |
| ------------------------------------------ | --------- | --------- | ------------------------------------- |
| `--paper`                                  | `#f3f6fc` | `#0e1222` | page background (plus two soft glows) |
| `--paper-raised`                           | `#ffffff` | `#161b30` | cards, header, footer                 |
| `--paper-sunk`                             | `#eaf0f9` | `#1c2340` | wells, meta strips, chips             |
| `--ink` / `--ink-soft`                     | `#1f2440` | `#e9ecf8` | text                                  |
| `--muted` / `--faint`                      | `#5b6380` | `#a4acca` | secondary text (≥ 4.5:1 on paper)     |
| `--accent`                                 | `#3d5afe` | `#8fa2ff` | links, primary buttons, particles     |
| `--pink`, `--mint`, `--amber`              | candy     | candy     | gradients, gains/losses, notices      |
| `--radius-lg` / `--radius` / `--radius-sm` | 18/12/8px |           | cards / tiles / inputs                |

Contrast was checked: accent on white 5.13:1, muted on white 5.93:1, dark accent on dark paper 7.78:1. Each topic has a `hue` in `src/data/site.ts`; badges and tiles derive their tint with `hsl(var(--hue) …)`, so a new topic needs no new CSS.

## Type

- Body and headings: system sans stack (PingFang SC / Microsoft YaHei / Noto Sans CJK).
- Display face: **ZCOOL KuaiLe 站酷快乐体** (SIL OFL 1.1, from `@fontsource/zcool-kuaile`), applied **only** to elements with the `font-display` class: the logo, hero title, page titles, section titles, card titles, article titles, radio track names.
- `scripts/build-display-font.mjs` runs after the build, collects the text of every `.font-display` element, subsets the font to those glyphs (≈ 370 glyphs, ≈ 27 KiB) and rewrites the `/fonts/display.woff2` placeholder to a hashed file that is preloaded. Budget: 200 KiB. The dev server does not generate it; the system fallback is shown there.

## Components

| Piece         | File                                                  | Notes                                                                                                                                                                                                                               |
| ------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mascot 小比特 | `src/components/Mascot.astro`                         | SVG robot, moods `happy` / `wink` / `sleepy`, blinking eyes and wiggling antenna. Also `public/favicon.svg`.                                                                                                                        |
| Hero scene    | `src/components/HeroScene.astro`                      | Original SVG: sky, sun/crescent moon (masked), stars, clouds, hills, trees, the BIT cabin with smoke, a mini bot and floating 0/1 bits. Colours swap via CSS variables per theme. On ≤ 640px the cabin moves to the visible centre. |
| Header        | `src/components/Header.astro`                         | Mascot + display wordmark, emoji navigation pills, search, theme toggle; ≤ 859px a menu button opens a 2-column panel. Transparent over the homepage hero until scroll.                                                             |
| Effects       | `src/components/SiteEffects.astro`                    | Canvas particle network (24–70 dots, links to the pointer), click sparkles, effects switch and back-to-top. Stored as `bitcabin-effects`.                                                                                           |
| Cursor        | `public/cursors/arrow.svg`, `paw.svg`                 | Cartoon arrow and cat-paw link cursor, fine pointers only, only while effects are on.                                                                                                                                               |
| 比特电台      | `MusicPlayer.astro`, `scripts/chiptune.ts`            | Floating disc bottom-left. Four original generative chiptune tracks (Web Audio square/triangle/noise). Never autoplays; the engine chunk loads on first play. State `bitcabin-radio`.                                               |
| Post card     | `src/components/PostCard.astro`                       | Generated cover (or frontmatter override, else topic-tinted emoji placeholder), alternating sides on wide screens, whole card clickable via the title link.                                                                         |
| Sidebar       | `src/components/Sidebar.astro`                        | Profile card, announcement, categories with counts, tag cloud, recent posts, site info. Sticky from 1024px.                                                                                                                         |
| Footer        | `src/components/Footer.astro`                         | Wave edge, brand, categories, site links, "小屋已亮灯 N 天" counted from the first article.                                                                                                                                         |
| Tools         | `ToolShell.astro`, `pages/tools/*`, `scripts/tools/*` | Banner, jump chips, cards with `.tool-form` / `.result-grid` / `.tool-output`; finance and crypto pages show the disclaimer notice.                                                                                                 |

## Layout

- `.layout`: main column + 18.5rem sidebar from 1024px; single column below.
- Home: full-height hero (header overlays it), then category tiles, latest article cards, tool teasers, sidebar.
- Archive: banner card with category chips (`?topic=` keeps working), year groups, empty-state message for categories without posts.
- Article: one raised card; kicker, title, deck and meta strip first, then the cover as a 21:9 rounded banner; prose with `#` section links (click copies the URL), licence note; sticky TOC card from 1100px, `<details>` TOC below.
- Simple pages (tags, series, search, 404) use `.page-head` banner + content card.

## Generated art (`npm run art`)

`scripts/generate-art.mjs` draws everything in SVG (topic motif + 小比特 + floating bits on the topic hue) and renders it with Playwright's Chromium, then encodes with sharp. Output is committed: `public/art/covers/<slug>.webp` (1600×900, motif and mascot kept inside the central 880px so card crops and the 21:9 banner keep both), `public/art/og/<slug>.png` and `default.png` (1200×630 share cards with the title in the display face), `public/icons/` (apple-touch-icon, 192/512, maskable) referenced by `public/manifest.webmanifest`. `src/utils/art.ts` resolves them and falls back to the default card. `scripts/check-dist.mjs` fails a page whose `og:image` is not a shipped `/art/og/` card.

## Reading and navigation

- CJK typesetting on `body`: `text-autospace`, `text-spacing-trim`, `line-break: strict`; balanced headings and `text-wrap: pretty` paragraphs in articles.
- Astro prefetch on hover/focus for every link, and cross-document view transitions (180 ms fade, header kept in place) when reduced motion is not requested.
- KaTeX styles are not global: `scripts/copy-katex.mjs` copies them to `public/vendor/katex/<version>/` (git-ignored) before dev and build, and an article links them only when its body contains math (`src/utils/math.ts`).
- RSS (`/rss.xml`) carries full article HTML with absolute links; `/uses/` lists what the site is built with (groups in `src/data/uses.ts`, empty groups hidden).

## Article tools

Small interactive blocks live inside the article they explain: `UfwGenerator.astro` (VPS hardening) and `CardCostCalculator.astro` (U card fees). Calculation stays in pure functions in `src/scripts/tools/math.ts`; the block uses the `.article-tool` shell with the shared `.tool-form` / `.result-grid` / `.tool-output` styles, pairs short fields on phones, shows an error instead of stale output, and needs no network. Wrap the markup in `<!--feed-skip-->` … `<!--/feed-skip-->` so RSS leaves it out.

## Content-Security-Policy

`scripts/apply-csp.mjs` runs last in `npm run build` and writes a per-page policy with SHA-256 hashes for every inline script; `check-dist` recomputes it. Anything that edits built HTML must run before it. Cloudflare Web Analytics is allowed explicitly because the edge injects its script after deployment. Inline styles remain allowed (Shiki, Mermaid, topic hues), inline event handlers do not. `/admin/` is excluded because Decap needs eval and GitHub.

## Motion

Hero title pop (transform only, so it does not delay LCP), typewriter subtitle, twinkling stars, drifting clouds, smoke, bobbing bot, rising bits, card lift, emoji wobble, spinning radio disc. Under `prefers-reduced-motion` the effects switch defaults to off, sparkles are not created, the typewriter stays on its first phrase and the radio disc stops spinning.

## Verification (2026-12-10, first improvement batch)

- `npm.cmd test`: astro check 0 errors, content contract 8 articles / 7 topics, secret scan, 77 HTML, no broken links, dist check (18 legacy redirects, 12 Pagefind bodies, 6.0 KiB initial JS gzip including prefetch, identity scan, generated share cards), Playwright 25 passed / 21 skipped (viewport-specific); same result with `CI=1` (bundled Chromium).
- Web vitals (throttled mobile lab): home LCP ≈ 1980 ms (was 2172–2348 ms before KaTeX left the global CSS), article LCP ≈ 1650 ms, CLS 0.
- Visual check in the preview at 1440px light and dark and at 375px with the mobile menu open.

## Rollback

V4.1 premium is on local branch `backup/v4.1-premium`, V4 on `v4-research-notebook` commit `3f7283f`, V3 (3D) on `backup/v3-profile`.
