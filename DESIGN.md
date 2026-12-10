---
name: JunhaoChou
description: 一个会写代码的材料研究者的公开笔记本。
version: V4 Research Notebook (2026-12)
colors:
  paper: "var(--paper)"
  paper-raised: "var(--paper-raised)"
  paper-sunk: "var(--paper-sunk)"
  ink: "var(--ink)"
  ink-soft: "var(--ink-soft)"
  muted: "var(--muted)"
  faint: "var(--faint)"
  rule: "var(--rule)"
  rule-strong: "var(--rule-strong)"
  accent: "var(--accent)"
  accent-strong: "var(--accent-strong)"
  accent-soft: "var(--accent-soft)"
  mark: "var(--mark)"
  code-bg: "var(--code-bg)"
typography:
  sans: "ui-sans-serif, -apple-system, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif"
  serif: "'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif"
  mono: "'SFMono-Regular', 'Cascadia Mono', Consolas, 'Liberation Mono', Menlo, monospace"
  intro: { size: "clamp(1.875rem, 5.2vw, 3rem)", weight: 700, lineHeight: 1.3 }
  page-title: { size: "clamp(2rem, 5vw, 2.75rem)", weight: 700, lineHeight: 1.2 }
  detail-title: { size: "clamp(1.75rem, 4.2vw, 2.25rem)", weight: 700, lineHeight: 1.3 }
  body: { size: "1.0625rem", weight: 400, lineHeight: 1.95 }
  label: { size: "0.8125rem", weight: 600, letterSpacing: "0.04em" }
layout:
  page: "70rem"
  measure: "42rem"
  gutter: "clamp(1rem, 4vw, 2rem)"
  header: "60px"
  ledger-label-column: "10rem (≥860px)"
rounded:
  sm: "4px"
  base: "6px"
  pill: "999px"
---

# Design System: JunhaoChou V4

## North Star: 研究笔记本

这个站是一个材料研究者公开的笔记本，不是作品集模板，也不是数据看板。读者三十秒内应当知道“这是谁、现在在做什么”，然后开始读文章。

**判断标准**：新增的任何元素，如果不能帮助读者认识作者或读完一篇文章，就不加。

**关键特征**

- 暖纸色底面配近黑墨，全站只有一个强调色：朱红。
- 区块标签写在左侧边注栏（`.ledger`），像笔记本页边的批注。窄屏时标签回到正文上方。
- 衬线体只用于字标、日期和序号，中文全部使用系统无衬线。
- 列表优先于卡片，发丝线优先于阴影。
- 没有头像、插画、3D 模型或装饰图；个性来自第一人称的文字。

## 色彩

所有颜色都是 `src/styles/global.css` 中的令牌，组件内不得写死颜色值。浅色和深色两套值共用同一组名称，组件只引用名称。

| 令牌             | 浅色      | 深色      | 用途                         |
| ---------------- | --------- | --------- | ---------------------------- |
| `--paper`        | `#f7f4ee` | `#161412` | 页面底面                     |
| `--paper-raised` | `#fdfbf7` | `#1d1a17` | 输入框、卡片、弹窗内的浮起面 |
| `--paper-sunk`   | `#efeae1` | `#24201c` | 引用块、行内代码、悬停底色   |
| `--ink`          | `#1d1b18` | `#eee8de` | 标题与最高对比文字           |
| `--ink-soft`     | `#3b3732` | `#d8d1c5` | 长文正文                     |
| `--muted`        | `#5a544b` | `#aaa294` | 摘要、导航、次要说明         |
| `--faint`        | `#6c665b` | `#908878` | 日期、边注标签、元数据       |
| `--rule`         | `#e2dbcf` | `#2f2a25` | 发丝分隔线                   |
| `--rule-strong`  | `#c8bfb0` | `#4a433b` | 输入框边线、点状引导线       |
| `--accent`       | `#b13d1b` | `#ec8762` | 链接、当前导航、焦点、序号   |
| `--accent-soft`  | `#f5e4da` | `#3b231a` | 选中的搜索结果               |
| `--mark`         | `#f3dccb` | `#4a2b1e` | 搜索高亮、文字选区           |

对比度（WCAG 2.2 AA，正文字号）：`--faint` 在 `--paper` 上浅色 5.2:1、深色 5.2:1；`--accent` 在 `--paper` 上浅色 5.4:1、深色 7.1:1。新增颜色前先算对比度，不达 4.5:1 的颜色只用于非文字装饰。

**朱红规则**：朱红只标记“可以去的地方”和“你在这里”，即链接、当前导航、焦点环、序号、阅读进度。不做大面积底色，不和第二个强调色并用。

## 字体

- 中文与界面文字使用系统无衬线栈，不加载网络字体，首屏零字体请求。
- 衬线栈（`--font-serif`）只用于：字标 `JunhaoChou`、文章日期列、年份标签、序号。数字使用 `oldstyle-nums`。
- 等宽体只用于代码，不用来营造终端风格。
- 长文正文 `1.0625rem / 1.95`，行宽上限 `42rem`（约 40 个汉字）。

## 版式

- **容器**：最大 `70rem`，两侧沟槽 `clamp(1rem, 4vw, 2rem)`。
- **边注区块 `.ledger`**：上边一条发丝线；≥860px 时为 `10rem` 标签栏加正文栏，以下则堆叠。首页、文章索引、研究、关于都使用它。
- **文章页**：≥1100px 时为正文 `42rem` 加右侧 `14rem` 粘性目录；以下目录变为正文前可折叠的 `<details>`，不需要脚本。
- **列表 `.post-list`**：日期列（衬线）、标题、摘要、元数据，行间用发丝线分隔。首页、文章、标签、系列共用。
- **断点**：480px（页眉收紧）、640px、860px（边注栏）、1000px（研究详情侧栏）、1100px（文章目录栏）。
- 所有交互目标至少 44px；390px 宽度下无横向滚动（有测试覆盖）。

## 组件

- **页眉**：字标加三项导航（文章 / 研究 / 关于）、搜索、主题切换，任何宽度都不折叠成汉堡菜单。当前栏目使用 2px 朱红下划线；项目页点亮“研究”，标签和系列页点亮“文章”。页眉使用 88% 纸色加模糊，是全站唯一的半透明表面。
- **Chip**：胶囊形，只用于主题筛选和标签。选中时使用墨色底、纸色字。
- **Notice**：左侧 2px 朱红线加下沉纸色，用于“使用边界”和“公开说明”。
- **搜索**：弹窗和 `/search/` 共用 `PagefindSearch`，提供类型、主题、标签三种筛选；结果为发丝线卡片，选中时显示朱红边线和淡朱红底。
- **代码块**：在两种主题下都使用深色底 `--code-bg`，带复制按钮和标题。

## 阴影与动效

- 只有搜索弹窗有阴影（`--shadow-pop`）。卡片、列表、导航都没有阴影。
- 动效只用于颜色和边线过渡（140–160ms）和顶部阅读进度条；`prefers-reduced-motion` 下全部关闭。

## 应该做

- 新页面先用 `.page`、`.page-head`、`.ledger`、`.post-list` 组合，不新造容器。
- 用第一人称写首页和关于页的文字，说清楚正在做的事。
- 新颜色先加令牌，并同时给出浅色和深色值。

## 不要做

- 不要加头像、插画、3D、背景图案或装饰性图标。
- 不要加卡片阴影、渐变、玻璃拟态或第二个强调色。
- 不要把标签、主题和系列再拆成更多层级；文章只保留一个主题字段。
- 不要用等宽体排标题或营造终端风格。

## 设计契约检查

`src/layouts/BaseLayout.astro` 中的注释块记录本版方向（`FORM: V4 Research Notebook`），`scripts/check-dist.mjs` 会确认它存在于构建产物中。改版时先更新本文件与该注释，再改实现。
