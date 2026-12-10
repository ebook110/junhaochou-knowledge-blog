# Project Memory

## 当前状态 · V5「比特小屋」已本地提交，待推送授权 · 2026-12-10

- 当前活跃任务：无。Claude 的文件认领已解除。
- 站长决定：完全匿名，站名“比特小屋”；暂用旧域名 junhaochou.com，页面去掉身份；定位为实用教程型科技博客，不含个人研究；素材全部原创。
- 站长验收预览后授权本地提交：V4.1 + V5 已合并为一次提交 `1247b4a`，在原目录分支 `v4-research-notebook`（V4 的 `3f7283f`、`31e4fc3` 之后），**未推送、未部署**，`main` 未动。`AGENTS.md`、`notes.md`、`task_plan.md` 刻意未纳入。
- 内容与信息架构：
  - 导航 5 项：首页 / 归档 / 工具 / 友链 / 关于；7 个 `topic`：software、opensource、server、gadgets、crypto、invest、life。
  - 删除研究、项目集合及页面，删除 ANSYS 文章与封面；其余 8 篇文章改到新分类，`knowledge-base-method` 去掉“仿真工作流”系列。
  - 旧地址 `/research/*`、`/projects/*` → `/`，ANSYS 文章 → `/articles/`，`/friends/` → `/links/`，`/categories/*` → 对应分类；Nginx 301 与静态跳转页双保险。
  - 不再渲染 Giscus 评论（会暴露 GitHub 身份）；`Giscus.astro` 文件保留但未被引用。
  - 仍含身份的位置：`public/admin/config.yml` 的仓库名（Decap 后台必需，位于 noindex 的 `/admin/`）与域名本身。
- 视觉与功能：
  - 原创 SVG 首屏插画（小屋、日/月、星星、0/1 比特）、吉祥物“小比特”、卡通箭头与猫爪光标、画布粒子与点击星星（可关闭，默认跟随减少动态偏好）。
  - 标题字体换成站酷快乐体，只用于 `.font-display`，构建时子集化约 27 KB；已卸载思源宋体依赖，新增 `@fontsource/zcool-kuaile`。
  - 比特电台：4 首 Web Audio 原创生成 8-bit 曲目，不自动播放，首次播放才加载引擎。
  - `/tools/` 四组本地小工具（开发者、VPS 与网络、理财、加密货币），理财与加密货币页显示“不构成投资建议”。`/links/` 友链页不加载第三方图片。
- 验证（2026-12-10，原目录）：
  - `format:check` 仅剩 `AGENTS.md` 既有警告；`lint` 通过。
  - `npm.cmd test` 全绿：astro check 0 错误；内容契约 8 篇 / 7 分类；密钥扫描通过；76 HTML 无断链；dist 检查通过（18 个跳转页、12 个 Pagefind 正文、首屏 JS gzip 4.9 KiB、身份字符串扫描）；Playwright 22 通过、18 按项目跳过。
  - Web Vitals（限速移动端）：首页 LCP 2172–2348ms，文章页 1596–1804ms，CLS 0，均在 2500ms 预算内，首页余量较小。
  - 内置浏览器目检：1440px 浅色与深色、375px 首页与移动菜单、加密货币工具页，控制台无错误。

## 历史状态 · V4.1 高级感改版 · 2026-12-09（已被 V5 取代，保留备查）

- 当前活跃任务：无。文件认领已解除。
- V4 已本地提交到分支 `v4-research-notebook`（`3f7283f`，基于 `main` 的 `3eb6f74`），**未推送、未部署**；`main` 未动。发布时由站长授权：`main` 快进合并该分支后推送。
- 站长看过 V4 后反馈“太简约，要有高级感”。V4.1 在不增加栏目的前提下做了以下改动，均在 `v4-research-notebook` 分支的工作区中，**尚未提交**：
  - 宋体标题：思源宋体 600，构建时按实际用字子集化，431 字、67 KB，哈希命名并预加载，脚本为 `scripts/build-display-font.mjs`。
  - 首页晶格图版（`src/components/LatticePlate.astro`）、数据条、精选文章卡、深墨研究色带、四宫格主题。
  - 朱红 `JC` 印章、纸面颗粒质感、边注自动编号、新页脚。
  - 新增开发依赖：`@fontsource/noto-serif-sc`、`subset-font`、`harfbuzzjs`。
- 工作区仍有三处非 V4 的未提交改动，刻意未纳入提交：`AGENTS.md`（Codex 跨任务协作协议）、`notes.md`、`task_plan.md`（V3 建模过程记录）。
- 回退点：本地分支 `backup/v3-profile`（`7b89c9c`）保存 V3 全部未提交改动与资产，未推送。Blender 源文件在被 Git 忽略的 `assets/avatar/`。
- 设计与信息架构：
  - 暖纸色、单一朱红强调色、左侧边注栏。
  - 导航 3 项：文章 / 研究（含项目）/ 关于（含工具、联系、友链）。
  - 8 分类 + 4 领域合并为单一 `topic`：computing / engineering / methods / digital。
  - 去掉 3D 人物、difficulty、featured、author、必填封面；发文必填只剩 6 项。
  - 旧地址 `/projects/`、`/categories/*`、`/tools/`、`/friends/` 由 Nginx 301 和静态跳转页兜底。
  - 详见 `DESIGN.md`、`PRODUCT.md`、`CONTENT_GUIDE.md`。
- 验证（2026-12-09，原目录）：
  - `format:check` 仅剩 `AGENTS.md` 既有警告，未改动该文件；`lint` 通过。
  - `npm.cmd test` 全绿：astro check 0/0/0，内容与密钥校验通过，76 HTML（含 12 个跳转页），无断链，dist 检查通过（首屏 JS gzip 3.9 KiB，14 个 Pagefind 正文），Playwright 17 通过、13 按项目跳过。
  - Web Vitals（390px 限速）：V4 首页 LCP 1016ms，文章页 1184ms；V4.1 预加载标题字体后分别为 1800ms 和 1548ms，仍在 2500ms 预算内，CLS 0。
  - V4.1：`npm.cmd test` 全绿（Playwright 17 通过、13 按项目跳过），dist 检查新增标题字体存在、哈希、预加载与 200 KB 预算；1440px 与 390px、浅色与深色目检通过，无横向溢出。
  - 内置浏览器目检：1440px 与 390px，浅色与深色，Ctrl K 搜索，控制台无错误。

### 接力交接日志

- 2026-12-09 · Claude
  - 完成 V4 全面重做。
  - 改动范围：
    - `src/` 全部页面、组件、样式、`site.ts`、`content.config.ts`；14 个内容 frontmatter。
    - `public/admin/config.yml`、`astro.config.mjs`（redirects）、`nginx/default.conf`、`.gitignore`。
    - `scripts/check-dist.mjs`、`scripts/validate-content.mjs`、`tests/site.spec.ts`。
    - 文档：`PRODUCT.md`、`DESIGN.md`、`CONTENT_GUIDE.md`、`README.md`、`CLAUDE.md`、`docs/website-operations-guide.md`。
  - 删除：V2 旧组件与页面、V3 人物相关源码、脚本、模型和图片。删除前已逐个核对它们已存进 `backup/v3-profile`。
  - 验证：见上文，全部通过。
- 2026-12-09 · Claude
  - V4.1 高级感改版。
  - 改动范围：
    - 新增 `LatticePlate.astro` 与 `scripts/build-display-font.mjs`。
    - 修改首页、页眉、页脚、`PostList`、文章页与 `WorkDetail` 标题、`global.css`、`BaseLayout`（字体预加载与设计契约）。
    - 修改 `check-dist.mjs`，`package.json` 的 build 脚本与开发依赖，`DESIGN.md`。
  - 验证：见上文。
- 2026-12-10 · Claude
  - V5「比特小屋」匿名科技博客改版。
  - 新增：`Mascot`、`HeroScene`、`SiteEffects`、`MusicPlayer`、`PostCard`、`Sidebar`、`ToolShell` 组件；`src/data/tools.ts`、`src/data/links.ts`；`src/scripts/chiptune.ts`、`src/scripts/tools/{math,ui}.ts`；`/tools/` 五个页面、`/links/`；`public/favicon.svg`、`public/cursors/*.svg`。
  - 修改：`site.ts`、`content.config.ts`、全部页面与 `global.css`、`BaseLayout`、`Header`、`Footer`、8 篇文章 frontmatter、`astro.config.mjs` 与 `nginx/default.conf` 跳转、CMS 配置、`build-display-font.mjs`、`check-dist.mjs`、`validate-content.mjs`、`check-web-vitals.mjs`、`tests/site.spec.ts`、各说明文档。
  - 删除：研究与项目内容、页面、`WorkDetail`、`LatticePlate`、`utils/content.ts`、ANSYS 文章与封面（删除前确认已在 `backup/v4.1-premium`）。
  - 验证：见上文 V5 状态，全部通过。
- 2026-12-10 · Claude
  - 站长验收后授权本地提交：`1247b4a feat(site): rebuild as V5 比特小屋 anonymous tech blog`（83 个文件）。未推送。

### 下一步待办

- 发布需站长另行授权：
  1. `main` 快进合并 `v4-research-notebook`（含 `3f7283f`、`31e4fc3`、`1247b4a` 及本条记忆提交）后推送，触发 CI 与部署；
  2. 线上确认旧地址 301、`/tools/` 与 `/links/` 可访问、`/admin/` 的七个分类下拉。
- 可选后续：换成不含姓名的新域名；为新分类（开源项目、eSIM 与数码、投资理财、生活随笔）写首批文章；如需真实音乐，可在 `chiptune.ts` 旁加入站长自有授权的 mp3 播放列表。
- 回退：V4.1 在 `backup/v4.1-premium`，V3 在 `backup/v3-profile`。

## Claude Code 维护交接 · 2026-11-26

- 站长指定 Claude Code 接手整个个人网站。原工作目录包含 V3 本地改动，交接开始时处于 `main`，本地 `HEAD` 为 `4ef1242`。头像功能的多份源文件和模型尚未纳入该提交。
- 维护入口为仓库根 `CLAUDE.md`，复用 `AGENTS.md`。接手时核对 `src/data/profile.ts`、`public/models/junhao-studio-v3.glb`、`assets/avatar/junhao-studio-v3.blend`。V3 模型相似度待站长评审。
- Claude Desktop 的 Code 会话“JunhaoChou 个人网站交接验收”已在原目录核对 V3 资产。网页 GLB 为 1,777,268 字节，Blender 源文件为 1,008,391 字节，`test:dist` 的最后一项是 `scripts/check-profile-detail.mjs`。首次会话自带的独立工作树缺少未提交文件，Claude 已确认后续使用原目录。
- 根维护入口以本地提交 `ab9ae13` 和 `3eb6f74` 保存。本轮 `npm.cmd test`、lint、链接和密钥检查通过，Playwright 为 28 通过、10 按设备条件跳过。`format:check` 仅报告已有的 `AGENTS.md`；交接文档格式通过。
- 桌面端另一个工作区的信任提示暂时占用窗口，第二个原目录会话尚未确认。已接手的会话保留在侧栏 `junhaochou-knowledge-blog` 项目下。
- 下一步由站长在“JunhaoChou 个人网站交接验收”会话下达网站维护任务。

## 本机运行提示 — 2026-10-14

- 用户在总中控要求将已检查的三个本机 Docker 项目全部停止，释放资源。本项目 `junhaochou-knowledge-blog-junhaochou-blog-1` 已通过 Compose stop 停止，核验 exited、退出码 0。本机 8080 Docker 预览暂不可用。
- 未删除容器、镜像或源文件，未操作远程 VPS、网站部署或其他本机预览进程；原有未提交修改保留。
- 后续聊天请先告知用户当前是主动停机状态，不因日常检查自动拉起。需要恢复时由用户明确要求，先启动 Docker Desktop，再在本项目运行 `docker compose -p junhaochou-knowledge-blog start`；恢复后另行检查本地预览。此提示不代表新版本已发布。

## Current task — 2026-09-07: sculpted character and complete detail V3

- Status: local V3 implementation and verification complete; visual likeness remains subject to user review. Not committed, pushed, or deployed. The user's pre-existing AGENTS.md modification is preserved untouched.
- Scope: user requests sculpting and all character details. V3 replaces generic face and body parts with a continuous facial surface, shaped eyes/lids/brows/nose/lips/ears/scalp, complete articulated hands, corrected tailoring, trouser cuffs and shoes. The full V2 method-only studio and public strengths remain; surrounding editorial design/static architecture are unchanged.
- Assets: `assets/avatar/junhao-studio-v3.blend`, `scripts/build-profile-detail.py`, helper `scripts/profile_geometry.py`, `public/models/junhao-studio-v3.glb`, and versioned V3 face/poster/thumbnail renders. V3 derives from preserved V2; V1/V2 files remain. No source photograph or external texture/service dependency is included. Keep personal source material out of project memory.
- Authoring: `Face.Sculpt` retains four local shape keys for jaw/cheek/chin/nasal bridge, all saved neutral and relative to Basis. Explicitly set new keys to value zero and from_mix=False: Blender 5.2 initially enabled and compounded new keys. `scripts/check-profile-blender.py` checks neutral keys and all ten modeled digits. Public GLB excludes morph controls; this is not a website face editor or animation rig. Single-view likeness is provisional, not scan accuracy.
- Implementation: existing trigger/dialog and split controllers, with studio/portrait/face/desk presets sharing one lazy model request. Face preset adds soft front fill; narrow phones use a 2×2 preset group. Rendering/shadows remain event-driven/cached with cleanup, keyboard/focus, fallback and retry.
- Verification: Astro and lint clean; build 76 pages / 14 Pagefind bodies; no broken links. V3 model 1,735.6 KiB / 88,081 drawn triangles including instances, under its 2 MB opt-in budget; V2 retains its unchanged 1.5 MB contract. Initial JS 5.7 KiB gzip. Full browser regression 28 passed / 10 pre-existing device-role skips; Blender-source, model and secret checks pass.
- Visual evidence: `artifacts/profile-v3/` holds front/three-quarter/profile, full-body, hands/tailoring/shoes and desktop/mobile light/dark browser captures. Older evidence stays in profile/profile-v2. Local throttled home/article LCP 1.800s/1.580s, CLS 0, INP 40ms/32ms; lab values, not production field metrics.
- Caveat: full-repository format check flags only the pre-existing AGENTS.md formatting. All feature-owned files are formatted; do not alter the user's authority file merely to hide this baseline warning.
- Local preview: foreground static server on port 4323; restart with `node scripts/serve-dist.mjs --port 4323` after a build if needed. Do not assume it remains running in another session.
- Next step: review V3 likeness with the user and use clearer reference views if supplied, before any separately authorized release.

## Historical context (superseded by current verified project files)

- Goal: implement the JunhaoChou Knowledge Blog as a static Chinese Astro site deployable to Ubuntu VPS.
- Baseline: empty Git repository on 2026-08-06; Node 24 and Docker Compose are available. Use `npm.cmd` on this Windows host because PowerShell blocks `npm.ps1`.
- Decisions: public identity is JunhaoChou, GitHub `https://github.com/ebook110`, email `junhaozhou163@gmail.com`; external integrations remain optional environment variables.
- Constraint: no built-in image generation tool is exposed in this session. Do not use API fallback without explicit authorization and a locally configured key.
- Implemented: Astro 7 static site with Tailwind, MDX Content Collections, Pagefind, Shiki, Mermaid, KaTeX, eight Chinese sample articles, category/tag/series routes, SEO/RSS/sitemap/robots, search modal, responsive sidebars, optional Giscus/analytics, Docker/Nginx, CI, documentation and Playwright tests.
- User-level Skills: six `junhao-*` Skills were initialized under `C:\Users\Tom bill\.codex\skills` and validated with `quick_validate.py` after installing local-user PyYAML.
- Verification: `npm.cmd run test` passed on 2026-08-06 (Astro build, 62-file internal link scan, 24 Playwright desktop/mobile tests). Docker Compose config passed; image `junhaochou-knowledge-blog:latest` built and the running loopback container returned HTTP 200 from `/healthz/` with Docker health `healthy`.
- Remaining limitation: generated raster hero and article cover images could not be created because the built-in image tool is unavailable; the site uses a local CSS technical visual treatment that can be replaced with generated assets later. Astro reports non-fatal migration hints for Markdown plugins and a Shiki APDL plaintext fallback; Pagefind reports expected lack of Chinese stemming.
- Frontend refresh (2026-08-07): redesigned the site as a compact engineering-document system. The local `scripts/generate-cover-art.py` uses bundled Pillow to regenerate nine text-free 1600x900 WebP assets under `public/images/covers/`; this removed the previous shared CSS cover placeholder without relying on external image services.
- Frontend interfaces: every article now requires `cover.src`, Chinese `cover.alt`, and optional `cover.focal` in Content Collections. `CoverImage.astro` is the shared image renderer; article pages pass the cover into Open Graph/Twitter metadata and expose a mobile table-of-contents dialog plus reading progress.
- Final verification after refresh: `npm.cmd run format:check`, `lint`, `build`, `test:links`, and `test:e2e` passed (28 Playwright tests); Docker image rebuilt, compose container healthy, and `http://127.0.0.1:8080/healthz/` returned 200. Tailwind dark variants were explicitly bound to `.dark` to prevent mixed light/dark surfaces.
- V1.1 CMS/deployment extension (2026-08-07): added Decap CMS static shell and schema-compatible editorial workflow at `public/admin/`, using the GitHub backend on `main` with explicit repository/Worker placeholders. Added independent Cloudflare Worker OAuth template under `deploy/cloudflare-oauth/`; it uses signed short-lived state, restricted callback `postMessage`, escaped error output and a restrictive callback CSP.
- V1.1 automation/docs: the existing CI workflow now has a serialized deploy job for verified pushes to `main`, using only GitHub Actions secret names, strict SSH host-key verification, a clean VPS worktree, fast-forward-only Git update, Compose rebuild and local health check. Admin/CMS, Cloudflare Access, OAuth, Actions secrets, VPS Deploy Key and troubleshooting docs were added or extended.
- V1.1 verification: `npm.cmd run format:check`, `lint`, targeted Worker `tsc --skipLibCheck`, `check`, `test` (static build, Pagefind, 63-file internal link scan and 32 Playwright tests), `docker compose config`, and `docker compose up --build -d` passed. The rebuilt loopback container is healthy, `/healthz/` and `/admin/` return 200, `robots.txt` disallows `/admin/`, sitemap excludes it, and final image checks confirmed no `/app`, `node_modules` or `package.json`.
- V1.1 external setup (2026-08-07): public GitHub repository `ebook110/junhaochou-knowledge-blog` was initialized and pushed on `main` (initial commit `133af1f`). The Decap OAuth App, workers.dev subdomain and Worker `junhaochou-decap-oauth` exist; Client ID/Secret are Cloudflare Worker secrets and the repository Worker was deployed through Wrangler (latest verified deployment ID `e3b494d8-c075-4573-ac01-04f2517d25ef`). CMS configuration and the Worker correction were published on `main` as commits `9deec7b` and `4965a1b`; `e79f370` records the external setup status. GitHub Actions/VPS secrets await concrete VPS details. Astro check still has baseline deprecation/inline-script hints; they are non-fatal and unrelated to V1.1.
- Production Access update (2026-08-08): Cloudflare Zero Trust application `JunhaoChou CMS Admin` now protects `junhaochou.com/admin/*`. Its Allow policy is limited to `junhaozhou163@gmail.com` and the available identity provider is One-time PIN. The outstanding production prerequisites are the VPS host/initial SSH administrator access, Origin CA installation, proxied DNS records, and GitHub Actions VPS secrets; no deployment credentials are stored in Git.
- Production VPS preparation (2026-08-08): the shared Ubuntu host has an isolated `junhao-deploy` account, public repository worktree at `/opt/junhaochou-blog/app`, a loopback-only blog port `8081`, and an Origin CA certificate held only under a root-owned Nginx certificate directory. Existing AI, network and host-Nginx services remain isolated. Pending: publish the port-aware deployment configuration, add the Actions secret values through GitHub, then build the blog, enable its dedicated Nginx virtual host, validate the Cloudflare proxy chain and exercise Decap OAuth without publishing test content.
- Production launch (2026-08-08): `main` revision `b0dac9a` is deployed successfully by GitHub Actions. The isolated container is healthy on its loopback-only port; host Nginx passed syntax and origin TLS checks. Public HTTPS checks for the canonical and `www` health endpoints, homepage, search page and RSS passed. Unauthenticated `/admin/` returns the expected Cloudflare Access login redirect. The static Nginx configuration serves the Decap `config.yml` as `text/yaml`; the OAuth Worker uses Decap's required opener handshake before GitHub authorization and has been deployed separately. Access, GitHub OAuth callback and the CMS article listing were verified without creating or modifying content. No deployment credentials are tracked in Git.
- CMS and cache lifecycle enhancement (2026-08-08): prepared an incremental Decap CRUD metadata update (`delete: true`, sortable fields, filters, groups, summaries and squash merges) without changing the Astro schema or content paths. Docker Nginx now owns cache headers: static Astro/images/fonts use 30 days, Pagefind uses 10 minutes, HTML revalidates and `/admin/` is private/no-store. Cloudflare rules remain documented as manual dashboard steps; Docker builder cache cleanup is manual by default and only targets cache older than 30 days. Local format, lint, Astro check, build, link, Playwright and Docker header checks passed; production CI deployment is pending.
- CMS and cache lifecycle production verification (2026-08-08): GitHub Actions deployed `ca17c2f`; the VPS runs that healthy revision and source headers match the cache matrix. `docker system df` was inspected only; no cleanup was run. Cloudflare currently overrides the public Pagefind browser TTL to four hours, so the documented manual 10-minute Pagefind rule remains required. The Chrome control skill runtime was unavailable for a second CMS UI inspection; no content was changed.
- Website operations guide (2026-08-08): added `docs/website-operations-guide.md` and linked it from `README.md`. It documents visitor usage, Cloudflare Access + GitHub OAuth CMS login, Decap Editorial Workflow, local Markdown/MDX editing, GitHub Actions deployment, post-release checks, maintenance schedules, troubleshooting and safe rollback. Online checks returned 200 for the homepage, `/healthz/` and RSS; unauthorized `/admin/` returned the expected Access 302. Pagefind still exposes `Cache-Control: max-age=14400`, so the documented manual Cloudflare 10-minute Pagefind rule remains outstanding. `npm.cmd run format`, `lint`, `check` and `test` passed (63-file link scan and 32 Playwright tests); only the known non-fatal Astro/Shiki/Pagefind hints remain.
- Subscription client guide (2026-08-08): added `client-subscription-guide.mdx` for authorized subscription imports in Clash Verge, v2rayN, v2rayNG and sing-box. It covers the subscription/configuration/node distinction, import-update-enable-stop workflow, redacted screenshot placement and troubleshooting, without storing or publishing subscription URLs. Added a local `client-subscription-guide.webp` cover, the generator entry and a direct desktop/mobile route test. `npm.cmd run format`, `lint`, `check` and `test` passed; Astro keeps the pre-existing non-fatal deprecation/inline-script hints, and Pagefind retains its expected Chinese stemming notice.
- V2 research knowledge-base rebuild (2026-08-30): preserved baseline commit `6109763`, implemented `PRODUCT.md`/`DESIGN.md`, strict research and projects collections, five-route app shell, three-column articles, 14-detail Pagefind search, backlinks, pinned local Decap, deterministic covers, SEO/schema, and reversible Actions/Docker/Nginx release checks. Local release gates pass: 76 pages, 0 broken links, 14/10 Playwright pass/intentional-skip, 4.3 KiB initial JS gzip, conservative no-store throttled LCP 1.65s homepage and 1.42s article with zero CLS, clean production audit, Nginx smoke, and independent review `ship` with no blocking code findings. Next step in this task is the single fast-forward main push, Actions monitoring, and public smoke; local Docker Hub IPv6 resolution prevented only a redundant image rebuild, while CI retains the clean Linux image gate.
