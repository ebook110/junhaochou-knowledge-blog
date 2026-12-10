/* ------------------------------------------------------------------ */
/* Site identity. The site is anonymous: no personal name, account or */
/* contact address appears on public pages.                           */
/* ------------------------------------------------------------------ */

export interface SiteConfig {
  name: string;
  englishName: string;
  title: string;
  description: string;
  url: string;
  author: string;
  tagline: string;
}

export const site = {
  name: "比特小屋",
  englishName: "Bit Cabin",
  title: "比特小屋",
  description:
    "一个匿名的科技博客：VPS 与服务器、软件工具、开源项目、eSIM 与数码、加密货币与理财的实用教程和踩坑记录。",
  url: "https://junhaochou.com",
  author: "小屋主人",
  tagline: "在比特的世界里，搭一间自己的小屋",
} as const satisfies SiteConfig;

/** Phrases the homepage subtitle types out in turn. */
export const heroPhrases = [
  "折腾 VPS，搭一台属于自己的服务器",
  "挖掘好用的软件与 GitHub 开源项目",
  "eSIM、数码硬件与装机的踩坑记录",
  "加密货币与理财：先算清风险，再谈收益",
] as const;

/** Sidebar announcement. Keep it short; it renders on every list page. */
export const announcement =
  "欢迎来到比特小屋！这里记录实用的技术教程和踩坑经验。理财与加密货币内容只做信息分享，不构成投资建议。";

/* ------------------------------------------------------------------ */
/* Topics: the single article taxonomy. Tags and series stay optional. */
/* ------------------------------------------------------------------ */

export const topicSlugs = [
  "software",
  "opensource",
  "server",
  "gadgets",
  "crypto",
  "invest",
  "life",
] as const;

export type TopicSlug = (typeof topicSlugs)[number];

export interface TopicConfig {
  slug: TopicSlug;
  name: string;
  emoji: string;
  description: string;
  /** Hue (0–360) for the topic badge and the generated cover. */
  hue: number;
}

export const topics = [
  {
    slug: "software",
    name: "软件工具",
    emoji: "🧰",
    description: "手机与电脑上好用的软件、客户端配置和效率技巧。",
    hue: 220,
  },
  {
    slug: "opensource",
    name: "开源项目",
    emoji: "🐙",
    description: "值得一试的 GitHub 开源项目：部署、玩法与避坑。",
    hue: 265,
  },
  {
    slug: "server",
    name: "VPS 与服务器",
    emoji: "🖥️",
    description: "VPS 选购、Linux、Docker、建站与运维排障。",
    hue: 195,
  },
  {
    slug: "gadgets",
    name: "eSIM 与数码",
    emoji: "📱",
    description: "eSIM、手机与电脑硬件、装机和数码产品体验。",
    hue: 160,
  },
  {
    slug: "crypto",
    name: "加密货币",
    emoji: "💱",
    description: "交易所、钱包、U 卡与链上操作的流程和风险提示。",
    hue: 38,
  },
  {
    slug: "invest",
    name: "投资理财",
    emoji: "📈",
    description: "开户、基金股票、记账与理财工具，只谈方法不荐股。",
    hue: 350,
  },
  {
    slug: "life",
    name: "生活随笔",
    emoji: "☕",
    description: "技术之外的小事、好物和偶尔的碎碎念。",
    hue: 25,
  },
] as const satisfies readonly TopicConfig[];

export function getTopic(slug: TopicSlug): TopicConfig {
  return topics.find((topic) => topic.slug === slug)!;
}

/** V2 category URLs (/categories/<name>/) and where they now redirect. */
export const legacyCategoryRedirects = {
  vps: "/articles/?topic=server",
  sub2api: "/articles/?topic=server",
  linux: "/articles/?topic=server",
  ansys: "/articles/",
  tools: "/articles/?topic=software",
  learning: "/articles/?topic=software",
  network: "/articles/?topic=software",
  cards: "/articles/?topic=crypto",
} as const satisfies Record<string, string>;

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

export interface NavigationItem {
  href: string;
  label: string;
  emoji: string;
}

export const navigation = [
  { href: "/", label: "首页", emoji: "🏠" },
  { href: "/articles/", label: "归档", emoji: "📚" },
  { href: "/tools/", label: "工具", emoji: "🛠️" },
  { href: "/links/", label: "友链", emoji: "🔗" },
  { href: "/about/", label: "关于", emoji: "🐾" },
] as const satisfies readonly NavigationItem[];
