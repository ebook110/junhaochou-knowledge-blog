/**
 * 友链与推荐站点. Only public, well-known sites; descriptions are this site's own words.
 * No external images are loaded: each card draws a coloured initial instead of a favicon,
 * so visiting /links/ sends no requests to third parties.
 */

export interface SiteLink {
  name: string;
  url: string;
  description: string;
  /** One or two characters shown in the avatar bubble. */
  initial: string;
  hue: number;
}

export interface LinkGroup {
  id: string;
  title: string;
  emoji: string;
  description: string;
  links: readonly SiteLink[];
}

export const linkGroups = [
  {
    id: "blogs",
    title: "宝藏博客",
    emoji: "📝",
    description: "常年更新、值得订阅的个人与团队博客。",
    links: [
      {
        name: "阮一峰的网络日志",
        url: "https://www.ruanyifeng.com/blog/",
        description: "每周五的《科技爱好者周刊》，科技资讯与工具的长青来源。",
        initial: "阮",
        hue: 210,
      },
      {
        name: "廖雪峰的官方网站",
        url: "https://liaoxuefeng.com/",
        description: "Python、JavaScript、Git 等入门教程写得清楚耐读。",
        initial: "廖",
        hue: 160,
      },
      {
        name: "酷壳 CoolShell",
        url: "https://coolshell.cn/",
        description: "经典的中文技术博客，程序员的思考与工程实践。",
        initial: "酷",
        hue: 20,
      },
      {
        name: "美团技术团队",
        url: "https://tech.meituan.com/",
        description: "大厂一线的架构、运维与工程经验分享。",
        initial: "美",
        hue: 45,
      },
    ],
  },
  {
    id: "communities",
    title: "技术社区",
    emoji: "💬",
    description: "提问、交流和挖新东西的地方。",
    links: [
      {
        name: "V2EX",
        url: "https://www.v2ex.com/",
        description: "创意工作者社区，程序员、数码与生活话题都很活跃。",
        initial: "V2",
        hue: 230,
      },
      {
        name: "NodeSeek",
        url: "https://www.nodeseek.com/",
        description: "VPS、主机与建站爱好者的交流社区。",
        initial: "NS",
        hue: 190,
      },
      {
        name: "LINUX DO",
        url: "https://linux.do/",
        description: "新一代技术社区，开发、AI 与折腾话题集中。",
        initial: "LD",
        hue: 260,
      },
      {
        name: "Hacker News",
        url: "https://news.ycombinator.com/",
        description: "英文技术圈的头条，看全球开发者在讨论什么。",
        initial: "HN",
        hue: 25,
      },
    ],
  },
  {
    id: "opensource",
    title: "开源与软件",
    emoji: "🐙",
    description: "发现好用的开源项目和软件。",
    links: [
      {
        name: "HelloGitHub",
        url: "https://hellogithub.com/",
        description: "每月分享有趣、入门级的开源项目。",
        initial: "HG",
        hue: 280,
      },
      {
        name: "GitHub Trending",
        url: "https://github.com/trending",
        description: "GitHub 上正在变热的仓库，每天看一眼。",
        initial: "GH",
        hue: 220,
      },
      {
        name: "小众软件",
        url: "https://www.appinn.com/",
        description: "实用、小巧的软件与在线工具推荐。",
        initial: "小",
        hue: 140,
      },
      {
        name: "少数派",
        url: "https://sspai.com/",
        description: "数字生活与效率工具，手机电脑软件玩法丰富。",
        initial: "派",
        hue: 0,
      },
    ],
  },
  {
    id: "docs",
    title: "文档与学习",
    emoji: "📖",
    description: "折腾服务器和写代码时最常翻的官方资料。",
    links: [
      {
        name: "MDN Web Docs",
        url: "https://developer.mozilla.org/zh-CN/",
        description: "Web 开发的权威参考，HTML、CSS 与 JavaScript。",
        initial: "M",
        hue: 200,
      },
      {
        name: "Docker Docs",
        url: "https://docs.docker.com/",
        description: "容器、Compose 与镜像构建的官方文档。",
        initial: "D",
        hue: 205,
      },
      {
        name: "Cloudflare 学习中心",
        url: "https://www.cloudflare.com/zh-cn/learning/",
        description: "DNS、CDN、HTTPS 与网络安全概念讲解。",
        initial: "CF",
        hue: 30,
      },
      {
        name: "DigitalOcean 教程",
        url: "https://www.digitalocean.com/community/tutorials",
        description: "海量 Linux 与服务器配置教程，VPS 入门必备。",
        initial: "DO",
        hue: 215,
      },
    ],
  },
] as const satisfies readonly LinkGroup[];
