export interface SiteConfig {
  name: string;
  title: string;
  description: string;
  url: string;
  github: string;
  email: string;
  tagline: string;
}

export const site = {
  name: "JunhaoChou",
  title: "JunhaoChou",
  description: "一个会写代码的材料研究者：难熔高熵合金、分子动力学、机器学习与工程系统的长期笔记。",
  url: "https://junhaochou.com",
  github: "https://github.com/ebook110",
  email: "junhaozhou163@gmail.com",
  tagline: "材料研究 · 计算方法 · 工程实践",
} as const satisfies SiteConfig;

/* ------------------------------------------------------------------ */
/* Topics: the single article taxonomy. Tags and series stay optional. */
/* ------------------------------------------------------------------ */

export const topicSlugs = ["computing", "engineering", "methods", "digital"] as const;

export type TopicSlug = (typeof topicSlugs)[number];

export interface TopicConfig {
  slug: TopicSlug;
  name: string;
  description: string;
}

export const topics = [
  {
    slug: "computing",
    name: "科研计算",
    description: "模拟、仿真与数据分析的流程和判断。",
  },
  {
    slug: "engineering",
    name: "工程运维",
    description: "服务器、容器、部署与故障排查。",
  },
  {
    slug: "methods",
    name: "方法与工具",
    description: "知识管理、资源核验与可复现的工作习惯。",
  },
  {
    slug: "digital",
    name: "网络与数字生活",
    description: "网络客户端与数字产品的原理、风险和合规边界。",
  },
] as const satisfies readonly TopicConfig[];

export function getTopic(slug: TopicSlug): TopicConfig {
  return topics.find((topic) => topic.slug === slug)!;
}

/** V2 article categories, kept only so old URLs can be redirected to their V4 topic. */
export const legacyCategoryTopics = {
  vps: "engineering",
  sub2api: "engineering",
  linux: "engineering",
  ansys: "computing",
  tools: "methods",
  learning: "methods",
  network: "digital",
  cards: "digital",
} as const satisfies Record<string, TopicSlug>;

/* ------------------------------------------------------------------ */
/* Navigation and personal page data                                   */
/* ------------------------------------------------------------------ */

export interface NavigationItem {
  href: string;
  label: string;
}

export const navigation = [
  { href: "/articles/", label: "文章" },
  { href: "/research/", label: "研究" },
  { href: "/about/", label: "关于" },
] as const satisfies readonly NavigationItem[];

export interface NowItem {
  label: string;
  text: string;
  href: string;
}

/** Homepage “现在” section. Update `nowUpdated` whenever the list changes. */
export const nowUpdated = "2026-12";

export const now = [
  {
    label: "研究",
    text: "在 VNbTaTiZr 难熔高熵合金上做 LAMMPS 拉伸模拟，关注位错与孪晶如何对应宏观力学响应。",
    href: "/research/vnbtatizr-molecular-dynamics/",
  },
  {
    label: "数据",
    text: "用机器学习预测极限抗拉强度，再用 RFECV 与 SHAP 检查特征作用是否符合材料机理。",
    href: "/research/uts-machine-learning-interpretation/",
  },
  {
    label: "工程",
    text: "维护这个网站：静态生成、本地搜索、Git 发文与可回滚部署。",
    href: "/projects/knowledge-blog/",
  },
] as const satisfies readonly NowItem[];

export interface ToolLink {
  name: string;
  description: string;
  href: string;
}

export const tools = [
  { name: "LAMMPS", description: "分子动力学模拟", href: "https://www.lammps.org/" },
  { name: "OVITO", description: "原子结构可视化与分析", href: "https://www.ovito.org/" },
  { name: "ANSYS", description: "工程仿真与参数化分析", href: "https://www.ansys.com/" },
  { name: "Docker", description: "可复现的容器化部署", href: "https://docs.docker.com/" },
  { name: "Cloudflare", description: "DNS、HTTPS 与访问控制", href: "https://www.cloudflare.com/" },
  { name: "Astro", description: "本站使用的静态站点框架", href: "https://astro.build/" },
] as const satisfies readonly ToolLink[];
