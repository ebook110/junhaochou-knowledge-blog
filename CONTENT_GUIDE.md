# 内容维护指南

## 发一篇文章（最短路径）

在 `src/content/articles/` 新建 `<slug>.mdx`，文件名必须与 `slug` 一致。只有六个字段必填：

```markdown
---
title: Linux 服务故障排查清单：从现象到根因
description: 用分层检查法定位 Linux 服务不可用问题，先收集证据，再做最小、可回滚的改动。
slug: linux-service-checklist
pubDate: 2026-07-26
topic: server
tags: [Linux, systemd, 故障排查]
---

正文从这里开始。
```

- `slug` 使用稳定的小写 ASCII，发布后不要改，否则外部链接会失效。
- `topic` 只能是七个分类之一：`software`（软件工具）、`opensource`（开源项目）、`server`（VPS 与服务器）、`gadgets`（eSIM 与数码）、`crypto`（加密货币）、`invest`（投资理财）、`life`（生活随笔）。新增分类需要同时改 `src/data/site.ts` 和 `public/admin/config.yml`，内容校验会拦截二者不一致。
- `tags` 写具体的工具、对象或方法，1–12 个，不要写成长句。

## 按需填写的字段

| 字段                      | 用途                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------- |
| `updatedDate`             | 正文有实质修改的日期                                                                                    |
| `lastVerified`            | 命令、界面或环境最近一次实际复核的日期                                                                  |
| `series` + `seriesOrder`  | 需要按顺序阅读的成组文章；同一系列的序号从 1 连续编号                                                   |
| `prerequisites`           | 读者开始前需要具备的条件，显示在文章开头                                                                |
| `environment`             | 适用的系统、软件和版本                                                                                  |
| `related`                 | 延伸阅读的文章 slug；正文里的 `/articles/<slug>/` 链接也会自动建立关联                                  |
| `disclaimer`              | 使用边界或风险说明，显示在正文末尾                                                                      |
| `cover.src` + `cover.alt` | 可选的自定义封面，16:9 WebP，放在 `public/images/covers/`，alt 写中文。一般不用填，见下方“封面与分享卡” |
| `toc`                     | 默认 `true`；短文可设为 `false` 隐藏目录                                                                |
| `draft`                   | `true` 时不进入页面、RSS 和搜索                                                                         |
| `canonical`               | 转载自其他站点时填写原文地址                                                                            |

## 封面与分享卡

新文章写好后在项目目录运行一次 `npm.cmd run art`，再把 `public/art/` 下新生成的文件一起提交：

- `public/art/covers/<slug>.webp`：按分类配色、带小比特的原创封面，用于文章卡片和文章页横幅。
- `public/art/og/<slug>.png`：1200×630 分享卡，带文章标题，在微信、X、Telegram 等处分享时显示。

`npm.cmd run art -- <slug>` 只重画一篇。没有生成时页面也能正常发布：卡片显示分类图标，分享图使用全站默认卡片。改了标题后记得重新生成分享卡。

`pubDate` 是首次发布，`updatedDate` 是正文修改，`lastVerified` 是实际复核。三者不要混用。

## 站点其他数据

- 站名、标语、首页打字机短语、侧栏公告、七个分类和导航：`src/data/site.ts`。
- 小工具清单与免责声明：`src/data/tools.ts`；计算逻辑在 `src/scripts/tools/math.ts`，只做本地数学运算。
- 友链与推荐站点：`src/data/links.ts`。只收录公开、长期可访问的网站，不加载对方图片。
- 比特电台曲目：`src/scripts/chiptune.ts` 中的 `tracks`，每首是一份原创生成配方（速度、调式、和弦与种子）。

## 匿名约定

公开页面不出现站长的姓名、GitHub 账号和邮箱，作者统一写作“小屋主人”。正文里需要举例时使用占位符，不要贴自己的仓库、订单、账户或截图中的个人信息。`npm.cmd test` 会检查构建产物中是否出现已知身份字符串。

## 在文章里放小工具

现成的有两个：`<UfwGenerator />`（UFW 规则生成器）和 `<CardCostCalculator />`（U 卡费用试算）。在正文开头 `import` 对应组件，再写标签即可，用法参考 `vps-secure-ubuntu.mdx`。做新工具时，计算写进 `src/scripts/tools/math.ts`，只在浏览器里运算，示例数字要说明“只是示例”。页面有内容安全策略，正文里不能用 `onclick` 这类内联事件，也不能引用外站脚本。

## 写作与安全

先写适用场景、前置条件、环境和验证方法。命令必须可解释、可回滚，并标明版本假设。涉及加密货币、理财、网络服务、隐私或服务器的文章要提供风险说明（`disclaimer`），理财与加密货币内容写明“不构成投资建议”，且不得引导规避身份核验、攻击、欺诈或未授权访问。

翻墙与代理类教程可以写原理、协议对比、客户端配置和服务选择，现有文章见「代理与翻墙入门」系列。这类文章须在 `disclaimer` 中提示所在地的法律风险，正文链接到 [VPN、机场还是自建 VPS](/articles/vpn-airport-vps-compared/) 的法律风险一节；不写出售、转售节点或经营代理服务的做法。

## 提交前检查

Windows PowerShell 中运行 `npm.cmd run check`（类型、schema 与内容契约），发布前运行完整的 `npm.cmd test`。
