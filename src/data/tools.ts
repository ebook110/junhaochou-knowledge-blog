/**
 * 小工具 registry. Every tool runs entirely in the browser: no network requests, no storage of
 * what visitors type. Finance and crypto calculators only do arithmetic on the numbers entered.
 */

export interface ToolItem {
  id: string;
  name: string;
  description: string;
}

export interface ToolGroup {
  slug: "dev" | "network" | "finance" | "crypto";
  name: string;
  emoji: string;
  hue: number;
  description: string;
  items: readonly ToolItem[];
  disclaimer?: string;
}

const financeDisclaimer =
  "计算结果只是按你输入的数字做的数学推演，未计入税费、滑点与极端行情，不构成任何投资建议。";

export const toolGroups = [
  {
    slug: "dev",
    name: "开发者工具",
    emoji: "💻",
    hue: 220,
    description: "JSON 格式化、Base64、时间戳、UUID 与密码生成。",
    items: [
      { id: "json", name: "JSON 格式化", description: "格式化、压缩并校验 JSON。" },
      { id: "base64", name: "Base64 编解码", description: "支持中文的 UTF-8 Base64 互转。" },
      { id: "timestamp", name: "时间戳转换", description: "Unix 秒/毫秒与日期时间互转。" },
      { id: "uuid", name: "UUID 生成", description: "批量生成随机 UUID v4。" },
      { id: "password", name: "随机密码", description: "用浏览器安全随机数生成强密码。" },
    ],
  },
  {
    slug: "network",
    name: "VPS 与网络",
    emoji: "🌐",
    hue: 195,
    description: "子网计算、带宽与流量换算、常用端口速查。",
    items: [
      {
        id: "subnet",
        name: "IPv4 子网计算",
        description: "由 CIDR 算出网络地址、广播地址与可用范围。",
      },
      {
        id: "bandwidth",
        name: "带宽与流量换算",
        description: "Mbps 与 MB/s 互换，估算月流量与下载耗时。",
      },
      { id: "ports", name: "常用端口速查", description: "建站与运维中最常见的端口和用途。" },
    ],
  },
  {
    slug: "finance",
    name: "理财计算器",
    emoji: "💰",
    hue: 350,
    description: "复利、定投、房贷与年化收益率。",
    items: [
      { id: "compound", name: "复利计算", description: "本金按年化收益率复利增长后的终值。" },
      { id: "dca", name: "定投计算", description: "每月固定投入，按预期年化估算期末金额。" },
      { id: "mortgage", name: "房贷计算", description: "等额本息与等额本金的月供和总利息。" },
      { id: "annualized", name: "年化收益率", description: "由起止金额与持有天数换算年化收益。" },
    ],
    disclaimer: financeDisclaimer,
  },
  {
    slug: "crypto",
    name: "加密货币计算器",
    emoji: "💱",
    hue: 38,
    description: "合约盈亏、强平价估算与分批买入均价。",
    items: [
      { id: "pnl", name: "合约盈亏", description: "按开平仓价、杠杆与保证金计算盈亏与收益率。" },
      { id: "liquidation", name: "强平价估算", description: "逐仓模式下的近似强平价格。" },
      { id: "average", name: "分批买入均价", description: "多次买入后的持仓均价与数量。" },
    ],
    disclaimer: `${financeDisclaimer}强平价因交易所规则、维持保证金档位与手续费而不同，请以交易所显示为准。`,
  },
] as const satisfies readonly ToolGroup[];

export type ToolGroupSlug = (typeof toolGroups)[number]["slug"];

export const toolHref = (slug: ToolGroupSlug, id?: string) =>
  `/tools/${slug}/${id ? `#${id}` : ""}`;
