# JunhaoChou 个人网站维护入口

@AGENTS.md

Claude Code 接手整个网站的开发和维护。用中文与站长沟通，在当前任务范围内直接完成本地实现、测试和交付。

## 首次接手

在 Claude 桌面版的 Code 中选择本地环境“我的个人网站”。在发送新会话的第一条任务前取消勾选“工作树”，未提交的改动只在原目录中。已有独立工作树的会话可用 `git worktree list --porcelain` 定位 `main` 的原目录，在那里核对资产、编辑和测试。

1. 在用户指定的原工作目录执行 `git status --short --branch`。根目录 `.codex/PROJECT_MEMORY.md` 顶部是交接状态。`task_plan.md` 和 `notes.md` 保存实施过程，旧发布清单按其日期理解。
2. 当前为 V5「比特小屋」匿名科技博客（2026-12）：五项导航（首页/归档/工具/友链/关于）、七个 `topic` 分类、原创插画与吉祥物、粒子特效、比特电台和本地小工具；研究与项目集合已移除。V4.1 快照在本地分支 `backup/v4.1-premium`，V3 的 3D 介绍在 `backup/v3-profile`，Blender 源文件留在被 Git 忽略的 `assets/avatar/`。
3. 按任务选择入口。页面和交互见 `src/pages/`、`src/components/`、`src/scripts/`，内容与数据约束见 `src/content/`、`src/content.config.ts`，产品与视觉约定见 `PRODUCT.md`、`DESIGN.md`，发文字段见 `CONTENT_GUIDE.md`。站点信息、分类与导航在 `src/data/site.ts`，小工具在 `src/data/tools.ts`，友链在 `src/data/links.ts`。

## 本地运行和验收

在 Windows 项目终端使用 Node.js 24 和 `npm.cmd`。已有依赖可直接运行 `npm.cmd run dev` 预览。

有源码变更时运行 `npm.cmd run format:check`、`npm.cmd run lint` 和 `npm.cmd test`。`test` 会执行 Astro 检查、内容和密钥校验、静态构建、链接与产物检查，并自行启动临时服务器运行 Playwright。性能可在构建后用 `node scripts/serve-dist.mjs --port 4329` 起服务，再运行 `node scripts/check-web-vitals.mjs http://127.0.0.1:4329`。

## 运维与协作

网站的 CMS、OAuth、CI 与部署操作见 `docs/website-operations-guide.md`、`DEPLOYMENT.md` 和 `.github/workflows/ci.yml`。推送到 `main` 会触发部署流程，按站长对具体发布的授权执行。本机 Docker 预览有用户主动停机记录，恢复条件见项目记忆。

项目记忆是持续维护的状态摘要。按实际工作更新验证结果和下一步，保留用户已有改动。本次交接使用本网站目录，原始照片、凭据和站外个人资料维持原有访问范围。
