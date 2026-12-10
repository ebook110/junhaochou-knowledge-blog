# 内容维护指南

## 发一篇文章（最短路径）

在 `src/content/articles/` 新建 `<slug>.mdx`，文件名必须与 `slug` 一致。只有六个字段必填：

```markdown
---
title: Linux 服务故障排查清单：从现象到根因
description: 用分层检查法定位 Linux 服务不可用问题，先收集证据，再做最小、可回滚的改动。
slug: linux-service-checklist
pubDate: 2026-07-26
topic: engineering
tags: [Linux, systemd, 故障排查]
---

正文从这里开始。
```

- `slug` 使用稳定的小写 ASCII，发布后不要改，否则外部链接会失效。
- `topic` 只能是四个主题之一：`computing`（科研计算）、`engineering`（工程运维）、`methods`（方法与工具）、`digital`（网络与数字生活）。新增主题需要同时改 `src/data/site.ts` 和 `public/admin/config.yml`，内容校验会拦截二者不一致。
- `tags` 写具体的工具、对象或方法，1–12 个，不要写成长句。

## 按需填写的字段

| 字段                      | 用途                                                                   |
| ------------------------- | ---------------------------------------------------------------------- |
| `updatedDate`             | 正文有实质修改的日期                                                   |
| `lastVerified`            | 命令、界面或环境最近一次实际复核的日期                                 |
| `series` + `seriesOrder`  | 需要按顺序阅读的成组文章；同一系列的序号从 1 连续编号                  |
| `prerequisites`           | 读者开始前需要具备的条件，显示在文章开头                               |
| `environment`             | 适用的系统、软件和版本                                                 |
| `related`                 | 延伸阅读的文章 slug；正文里的 `/articles/<slug>/` 链接也会自动建立关联 |
| `disclaimer`              | 使用边界或风险说明，显示在正文末尾                                     |
| `cover.src` + `cover.alt` | 可选的社交分享图，WebP，放在 `public/images/covers/`，alt 写中文       |
| `toc`                     | 默认 `true`；短文可设为 `false` 隐藏目录                               |
| `draft`                   | `true` 时不进入页面、RSS 和搜索                                        |
| `canonical`               | 转载自其他站点时填写原文地址                                           |

`pubDate` 是首次发布，`updatedDate` 是正文修改，`lastVerified` 是实际复核。三者不要混用。

## 研究与项目

研究方向位于 `src/content/research/`，项目位于 `src/content/projects/`。两者都必须填写 `title`、`slug`、`summary`、`status`、`methods`、`tools`、`tags`、`order`、`disclosure` 和 `updatedDate`：

- 研究还必须填写 `questions`，`status` 只能使用 `active` 或 `documented`。
- 项目还必须填写 `role`，`status` 只能使用 `active`、`maintained` 或 `completed`。
- `disclosure` 只说明公开范围，不写入未公开实验结果、原始数据、凭据或敏感地址。
- 研究可通过 `relatedProjects`、`relatedArticles` 关联项目和文章；项目可通过 `relatedResearch`、`relatedArticles` 建立反向关系。所有值都必须是现有目标的稳定 slug。
- `links`、`repository`、`demo` 可选，只填写已公开、可长期访问的地址。

首页“现在”一栏写在 `src/data/site.ts` 的 `now` 中，改动时同步更新 `nowUpdated`。

## 写作与安全

先写适用场景、前置条件、环境和验证方法。命令必须可解释、可回滚，并标明版本假设。涉及金融、网络服务、隐私或服务器的文章要提供风险说明（`disclaimer`），且不得引导规避身份核验、攻击、欺诈、未授权访问或绕过平台限制。

## 提交前检查

Windows PowerShell 中运行 `npm.cmd run check`（类型、schema 与内容契约），发布前运行完整的 `npm.cmd test`。
