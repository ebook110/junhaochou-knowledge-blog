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
| Post card     | `src/components/PostCard.astro`                       | Cover (16:9 WebP) or topic-tinted emoji placeholder, alternating sides on wide screens, whole card clickable via the title link.                                                                                                    |
| Sidebar       | `src/components/Sidebar.astro`                        | Profile card, announcement, categories with counts, tag cloud, recent posts, site info. Sticky from 1024px.                                                                                                                         |
| Footer        | `src/components/Footer.astro`                         | Wave edge, brand, categories, site links, "小屋已亮灯 N 天" counted from the first article.                                                                                                                                         |
| Tools         | `ToolShell.astro`, `pages/tools/*`, `scripts/tools/*` | Banner, jump chips, cards with `.tool-form` / `.result-grid` / `.tool-output`; finance and crypto pages show the disclaimer notice.                                                                                                 |

## Layout

- `.layout`: main column + 18.5rem sidebar from 1024px; single column below.
- Home: full-height hero (header overlays it), then category tiles, latest article cards, tool teasers, sidebar.
- Archive: banner card with category chips (`?topic=` keeps working), year groups, empty-state message for categories without posts.
- Article: one raised card with the cover bleeding to the card edges, meta strip, prose, licence note; sticky TOC card from 1100px, `<details>` TOC below.
- Simple pages (tags, series, search, 404) use `.page-head` banner + content card.

## Motion

Hero title pop (transform only, so it does not delay LCP), typewriter subtitle, twinkling stars, drifting clouds, smoke, bobbing bot, rising bits, card lift, emoji wobble, spinning radio disc. Under `prefers-reduced-motion` the effects switch defaults to off, sparkles are not created, the typewriter stays on its first phrase and the radio disc stops spinning.

## Verification (2026-12-10)

- `npm.cmd test`: astro check 0 errors, content contract 8 articles / 7 topics, secret scan, 76 HTML, no broken links, dist check (18 legacy redirects, 12 Pagefind bodies, 4.9 KiB initial JS gzip, identity scan), Playwright 22 passed / 18 skipped (viewport-specific).
- Web vitals (throttled mobile lab): home LCP 2172–2348 ms, article LCP 1596–1804 ms, CLS 0.
- Visual check in the preview at 1440px light and dark and at 375px with the mobile menu open.

## Rollback

V4.1 premium is on local branch `backup/v4.1-premium`, V4 on `v4-research-notebook` commit `3f7283f`, V3 (3D) on `backup/v3-profile`.
