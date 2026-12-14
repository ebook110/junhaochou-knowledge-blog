/**
 * The /uses page: what the cabin is built and run with. Groups with no items are not shown,
 * so the owner's hardware and everyday software can be added here later without layout work.
 */
export interface UsesItem {
  name: string;
  text: string;
  href?: string;
}

export interface UsesGroup {
  id: string;
  title: string;
  emoji: string;
  lead: string;
  items: UsesItem[];
}

export const usesGroups: UsesGroup[] = [
  {
    id: "build",
    title: "建站",
    emoji: "🧱",
    lead: "整站是静态文件：没有数据库，也没有后台服务。",
    items: [
      { name: "Astro", text: "静态生成，每个页面构建成一份 HTML。", href: "https://astro.build/" },
      { name: "MDX + Content Collections", text: "文章就是仓库里的文件，字段由 schema 校验。" },
      { name: "Tailwind CSS", text: "设计令牌与样式工具。", href: "https://tailwindcss.com/" },
      {
        name: "Pagefind",
        text: "构建时生成索引，搜索在浏览器里完成。",
        href: "https://pagefind.app/",
      },
      { name: "Shiki / KaTeX / Mermaid", text: "代码高亮、数学公式与图表。" },
    ],
  },
  {
    id: "run",
    title: "部署与运维",
    emoji: "🚀",
    lead: "推送到主分支后自动检查、构建并上线。",
    items: [
      { name: "GitHub Actions", text: "格式、类型、链接、浏览器与性能检查全部通过才部署。" },
      { name: "Docker + Nginx", text: "镜像里只有 Nginx 和构建好的静态文件。" },
      { name: "Cloudflare", text: "CDN、HTTPS 与后台访问控制。" },
      {
        name: "Ubuntu VPS",
        text: "网站就跑在一台 VPS 上；怎么给新机器打好安全基线，看这篇教程。",
        href: "/articles/vps-secure-ubuntu/",
      },
    ],
  },
  {
    id: "write",
    title: "写作与校验",
    emoji: "✍️",
    lead: "写文章和改代码走同一条 Git 流程。",
    items: [
      { name: "Git", text: "每次修改都有记录，可以随时回滚。" },
      { name: "Decap CMS", text: "需要时在浏览器里写稿，提交为 Pull Request。" },
      { name: "Playwright", text: "浏览器自动化测试，也用来渲染封面和分享卡片。" },
      { name: "Prettier + ESLint", text: "统一格式，提前发现问题。" },
    ],
  },
  {
    id: "craft",
    title: "原创素材",
    emoji: "🎨",
    lead: "插画、图标和音乐都是代码画出来、算出来的。",
    items: [
      { name: "手写 SVG", text: "首页小屋、吉祥物小比特、光标和文章封面。" },
      { name: "Web Audio", text: "比特电台的 8-bit 曲子在浏览器里实时合成。" },
      { name: "Canvas", text: "背景粒子与点击星星。" },
      { name: "站酷快乐体", text: "标题字体，按页面实际用字裁剪到约 27 KB。" },
    ],
  },
  { id: "hardware", title: "硬件", emoji: "💻", lead: "", items: [] },
  { id: "software", title: "日常软件", emoji: "🧰", lead: "", items: [] },
];
