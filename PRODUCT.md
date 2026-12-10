# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary reader is a Chinese-speaking materials, mechanical, computational, or engineering practitioner who needs credible, reusable explanations rather than short-lived social posts. Secondary readers include research collaborators, graduate students, engineering peers, and recruiters evaluating a combined profile in materials research, computation, data analysis, and practical systems work. The author is also a core user: the site must remain straightforward to update through Git or the protected editorial interface.

## Product Purpose

JunhaoChou is the public notebook of a materials researcher who writes code. Since V4 (December 2026) it is writing-first: the homepage introduces the author in one first-person paragraph, states what is being worked on now, and leads straight into recent articles. Research directions and projects back that identity without dominating the first viewport. Success means a new visitor knows who the author is and what they are working on within thirty seconds, can reach any article in two clicks without learning a taxonomy, and reads comfortably on desktop or mobile. The author must be able to publish a new article with six frontmatter fields.

## Positioning

The site connects refractory high-entropy-alloy research, molecular dynamics, machine-learning interpretation, and engineering operations in one evidence-led knowledge system. It presents methods and reproducible reasoning rather than claiming unpublished results, and it treats research pages, project records, and technical articles as connected but distinct forms of knowledge.

## Operating Context

Public content is authored as Markdown or MDX, reviewed through Git, indexed at build time, and deployed as static files. Readers use navigation, Pagefind search, domains, tags, series, related links, and backlinks to move between research, projects, and articles. The author edits locally or through a Cloudflare Access-protected Decap CMS, then relies on GitHub Actions, Docker/Nginx, and health checks for release.

## Capabilities and Constraints

- Astro static output, strict TypeScript, Tailwind CSS, Content Collections, Pagefind, Shiki, Mermaid, KaTeX, RSS, sitemap, robots, and Git-managed content are durable platform constraints.
- Navigation has exactly three items: 文章, 研究 (research directions and projects), 关于 (profile, tools, contact and friend-link policy).
- Articles use one taxonomy, `topic`, with four values; tags and series stay optional. The V2 `category`/`domain` layers, `difficulty`, `featured` and `author` fields were removed.
- Every V2 public URL keeps working. `/projects/`, `/categories/*`, `/tools/` and `/friends/` are merged and answered with HTTP 301 by Nginx plus static meta-refresh fallbacks; detail routes for articles, research and projects are unchanged.
- Research and projects are first-class typed collections; articles retain their existing slugs and substantive body content.
- Search operates entirely on the generated static index and must not index listing-card duplicates.
- The editorial control plane remains Decap CMS plus Git and CI/CD. There is no database, public account system, runtime business API, payment flow, or commercial CMS.
- No real credentials, tokens, passwords, private addresses, unpublished experimental data, or confidential paper results may enter the repository.

## Brand Commitments

- Public identity: `JunhaoChou`.
- Primary navigation language: Chinese, with concise English technical terminology where it improves precision.
- Voice: calm, precise, practical, evidence-led, and appropriate for a materials researcher who writes code and builds engineering systems.
- The identity is a serif text wordmark and first-person copy. V4 removed the September 2026 avatar and opt-in 3D introduction at the owner's request; its sources are preserved locally on branch `backup/v3-profile` and in the git-ignored `assets/avatar/` folder, and no portrait, avatar or illustration is shown on the public site.
- The approved direction is “V4 Research Notebook”: warm paper, near-black ink, a single vermilion accent, marginal ledger labels and hairline rules, in light and dark themes, without neon, glass, terminal cosplay, card shadows or marketing-template composition. See `DESIGN.md`.

## Evidence on Hand

- Existing Git-managed articles, series, tags, categories, cover assets, RSS, search index, site metadata, deployment configuration, and operations documentation.
- Publicly safe research context: VNbTaTiZr refractory high-entropy alloys, LAMMPS tensile simulations, microscopic deformation mechanisms, and machine-learning prediction and interpretation of UTS.
- Publicly safe engineering context: Astro knowledge-site architecture, content workflow, static search, Docker/Nginx deployment, and Cloudflare access control.
- No publication metrics, benchmark claims, testimonials, employer endorsements, or unpublished numerical research results are approved for display; future work must not fabricate them.

## Product Principles

1. Make research identity unmistakable without overstating evidence.
2. Optimize long-form technical comprehension before visual novelty.
3. Connect knowledge through stable routes, useful taxonomy, related content, and backlinks.
4. Keep publishing inspectable, Git-native, static, secure, and reversible.
5. Earn trust through precise content, accessible interaction, fast delivery, and honest disclosure.

## Accessibility & Inclusion

The public site targets WCAG 2.2 AA, including keyboard-complete navigation and dialogs, visible focus, semantic landmarks and headings, useful alternative text, sufficient contrast in both themes, reduced-motion behavior, 44px touch targets, and layouts that remain usable at narrow widths and increased text sizes.
