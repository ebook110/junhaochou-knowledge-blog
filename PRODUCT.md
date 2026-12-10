# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary reader is a Chinese-speaking tech enthusiast who wants practical, verified tutorials: setting up a VPS, choosing and configuring software, trying GitHub open-source projects, using eSIM and digital gadgets, and understanding crypto and personal-finance tools without hype. The owner is also a core user: the site must stay easy to update through Git or the protected editorial interface.

## Product Purpose

比特小屋 (Bit Cabin), since V5 (December 2026), is an anonymous tech blog in the "technology blogger" tradition, with occasional life posts. Success means a visitor feels at home within seconds (illustrated hero, mascot, playful details), finds a tutorial by category or search in two clicks, uses a small tool without leaving the site, and trusts the content because every post states its dates, environment and limits. Publishing a new article still needs only six frontmatter fields.

## Positioning

A cosy, original-art personal tech blog: practical tutorials first, decoration second. It does not present the owner's research or identity, and finance or crypto content is information sharing only, never investment advice.

## Operating Context

Public content is authored as Markdown or MDX, reviewed through Git, indexed at build time and deployed as static files. Readers move through the five-item navigation, category filters, tags, series, related links, Pagefind search and the sidebar. The owner edits locally or through a Cloudflare Access-protected Decap CMS, then relies on GitHub Actions, Docker/Nginx and health checks for release.

## Capabilities and Constraints

- Astro static output, strict TypeScript, Tailwind CSS, Content Collections, Pagefind, Shiki, Mermaid, KaTeX, RSS, sitemap, robots and Git-managed content are durable platform constraints.
- Navigation has exactly five items: 首页, 归档, 工具, 友链, 关于.
- Articles use one taxonomy, `topic`, with seven values (`software`, `opensource`, `server`, `gadgets`, `crypto`, `invest`, `life`); tags and series stay optional.
- Tools under `/tools/` run entirely in the browser: no network requests, no storage of input, no market data, no wallets, no accounts. Finance and crypto calculators always show a "不构成投资建议" disclaimer.
- The research and project collections were removed in V5. Their URLs, the ANSYS article and every V2 category URL redirect (Nginx 301 plus static meta-refresh fallbacks).
- No comments system: Giscus is not rendered because it would tie the site to a GitHub identity.
- The editorial control plane remains Decap CMS plus Git and CI/CD. No database, public account system, runtime business API, payment flow or commercial CMS.
- No real credentials, tokens, passwords or private addresses may enter the repository.

## Brand Commitments

- Public identity: 比特小屋 / Bit Cabin, written by "小屋主人". The owner's name, GitHub account and e-mail address do not appear on public pages (checked by `scripts/check-dist.mjs`). The domain stays junhaochou.com for now; the CMS config under `/admin/` still names the GitHub repository because Decap needs it.
- Mascot: 小比特, an original CRT-screen robot drawn in SVG (`src/components/Mascot.astro`).
- All illustration, cursors and music are original: the hero scene is hand-written SVG, the cursors are SVG, the 比特电台 tracks are generated in the browser from seeded recipes. No anime images, copyrighted songs or third-party artwork.
- Voice: friendly, practical, honest about limits; Chinese first with plain technical terms.
- The approved direction is "V5 比特小屋". See `DESIGN.md`.

## Product Principles

1. Practical and verified before decorative.
2. Playful details must never block reading: effects are optional, start after idle and respect reduced motion.
3. Anonymous by default.
4. Keep publishing inspectable, Git-native, static, secure and reversible.
5. Finance and crypto content explains risk and arithmetic; it never recommends trades.

## Accessibility & Inclusion

WCAG 2.2 AA: keyboard-complete navigation, menu and dialogs, visible focus, semantic landmarks and headings, useful alternative text, sufficient contrast in both themes, reduced-motion behaviour (effects default off), 44px touch targets, and layouts that work at 390px and with larger text.
