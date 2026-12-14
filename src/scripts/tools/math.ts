/**
 * Pure functions behind the /tools/ pages. They do arithmetic only: no network, no storage.
 * Kept free of DOM access so they can be reasoned about (and tested) in isolation.
 */

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

export function formatNumber(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("zh-CN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatPercent(ratio: number, digits = 2): string {
  if (!Number.isFinite(ratio)) return "—";
  return `${formatNumber(ratio * 100, digits)}%`;
}

/* ------------------------------------------------------------------ */
/* Developer                                                           */
/* ------------------------------------------------------------------ */

export function formatJson(text: string, indent: number | "min"): string {
  const parsed: unknown = JSON.parse(text);
  return indent === "min" ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent);
}

export function encodeBase64(text: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  const encoded = btoa(binary);
  return urlSafe ? encoded.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/u, "") : encoded;
}

export function decodeBase64(text: string): string {
  let normalized = text.trim().replaceAll(/\s/gu, "").replaceAll("-", "+").replaceAll("_", "/");
  while (normalized.length % 4 !== 0) normalized += "=";
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

/** Treats values below 1e11 as seconds, otherwise milliseconds. */
export function timestampToDate(value: number): { date: Date; unit: "秒" | "毫秒" } {
  const unit = Math.abs(value) < 1e11 ? "秒" : "毫秒";
  return { date: new Date(unit === "秒" ? value * 1000 : value), unit };
}

export interface PasswordOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  avoidAmbiguous: boolean;
}

const passwordSets = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/~",
} as const;
const ambiguous = /[O0oIl1|`'"]/gu;

/** Unbiased random index below `max` using rejection sampling on crypto random values. */
function randomIndex(max: number): number {
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buffer = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buffer);
    if (buffer[0]! < limit) return buffer[0]! % max;
  }
}

export function generatePassword(options: PasswordOptions): { password: string; bits: number } {
  const pools = (Object.keys(passwordSets) as (keyof typeof passwordSets)[])
    .filter((key) => options[key])
    .map((key) =>
      options.avoidAmbiguous ? passwordSets[key].replaceAll(ambiguous, "") : passwordSets[key],
    );
  if (!pools.length) throw new Error("至少选择一种字符类型。");
  const alphabet = pools.join("");
  const length = Math.min(128, Math.max(pools.length, Math.round(options.length)));
  // One character from every chosen pool, the rest from the whole alphabet, then shuffle.
  const characters = pools.map((pool) => pool[randomIndex(pool.length)]!);
  while (characters.length < length) characters.push(alphabet[randomIndex(alphabet.length)]!);
  for (let index = characters.length - 1; index > 0; index -= 1) {
    const swap = randomIndex(index + 1);
    [characters[index], characters[swap]] = [characters[swap]!, characters[index]!];
  }
  return { password: characters.join(""), bits: length * Math.log2(alphabet.length) };
}

/* ------------------------------------------------------------------ */
/* Network                                                             */
/* ------------------------------------------------------------------ */

const toIp = (value: number) => [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join(".");

export interface SubnetResult {
  address: string;
  prefix: number;
  mask: string;
  wildcard: string;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  hosts: number;
  total: number;
  scope: string;
}

export function parseSubnet(input: string): SubnetResult {
  const match = /^\s*(\d{1,3}(?:\.\d{1,3}){3})\s*(?:\/\s*(\d{1,2}))?\s*$/u.exec(input);
  if (!match) throw new Error("请输入形如 192.168.1.10/24 的 IPv4 地址与前缀。");
  const octets = match[1]!.split(".").map(Number);
  if (octets.some((octet) => octet > 255)) throw new Error("IPv4 每段必须在 0–255 之间。");
  const prefix = match[2] === undefined ? 24 : Number(match[2]);
  if (prefix > 32) throw new Error("前缀长度必须在 0–32 之间。");
  const address = octets.reduce((sum, octet) => sum * 256 + octet, 0) >>> 0;
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (address & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = 2 ** (32 - prefix);
  const hosts = prefix >= 31 ? total : Math.max(total - 2, 0);
  const first = prefix >= 31 ? network : network + 1;
  const last = prefix >= 31 ? broadcast : broadcast - 1;
  const [a, b] = octets as [number, number];
  const scope =
    a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
      ? "私有地址（RFC 1918）"
      : a === 127
        ? "本机回环地址"
        : a === 100 && b >= 64 && b <= 127
          ? "运营商级 NAT（CGNAT）"
          : a === 169 && b === 254
            ? "链路本地地址"
            : a >= 224 && a <= 239
              ? "组播地址"
              : "公网地址";
  return {
    address: toIp(address),
    prefix,
    mask: toIp(mask),
    wildcard: toIp(~mask >>> 0),
    network: toIp(network),
    broadcast: toIp(broadcast),
    firstHost: toIp(first),
    lastHost: toIp(last),
    hosts,
    total,
    scope,
  };
}

/** Megabits per second to megabytes per second (decimal units, as ISPs advertise). */
export const mbpsToMBps = (mbps: number) => mbps / 8;

/** Terabytes moved in a 30-day month at an average utilisation of the given bandwidth. */
export function monthlyTraffic(mbps: number, utilisation: number): number {
  const bytesPerSecond = (mbps * 1e6 * utilisation) / 8;
  return (bytesPerSecond * 30 * 24 * 3600) / 1e12;
}

/** Seconds to download `gigabytes` (decimal) at `mbps`. */
export const downloadSeconds = (gigabytes: number, mbps: number) => (gigabytes * 8000) / mbps;

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  if (seconds < 60) return `${formatNumber(seconds, 1)} 秒`;
  const minutes = seconds / 60;
  if (minutes < 60) return `${formatNumber(minutes, 1)} 分钟`;
  const hours = minutes / 60;
  if (hours < 48) return `${formatNumber(hours, 1)} 小时`;
  return `${formatNumber(hours / 24, 1)} 天`;
}

/* ------------------------------------------------------------------ */
/* Personal finance                                                    */
/* ------------------------------------------------------------------ */

export function compound(principal: number, annualRate: number, years: number, perYear: number) {
  const periods = Math.round(years * perYear);
  const final = principal * (1 + annualRate / perYear) ** periods;
  const yearly = Array.from({ length: Math.floor(years) }, (_, index) => ({
    year: index + 1,
    value: principal * (1 + annualRate / perYear) ** ((index + 1) * perYear),
  }));
  return { final, interest: final - principal, multiple: final / principal, yearly };
}

/** Monthly contributions invested at the start of each month. */
export function dollarCostAveraging(monthly: number, annualRate: number, years: number) {
  const months = Math.round(years * 12);
  const rate = annualRate / 12;
  const final =
    rate === 0 ? monthly * months : monthly * (((1 + rate) ** months - 1) / rate) * (1 + rate);
  const invested = monthly * months;
  return { final, invested, gain: final - invested, months };
}

export function mortgage(loan: number, annualRate: number, years: number) {
  const months = Math.round(years * 12);
  const rate = annualRate / 12;
  const annuityPayment =
    rate === 0 ? loan / months : (loan * rate * (1 + rate) ** months) / ((1 + rate) ** months - 1);
  const principalPart = loan / months;
  return {
    months,
    annuity: {
      monthly: annuityPayment,
      totalInterest: annuityPayment * months - loan,
      total: annuityPayment * months,
    },
    linear: {
      first: principalPart + loan * rate,
      last: principalPart + principalPart * rate,
      decrease: principalPart * rate,
      totalInterest: (loan * rate * (months + 1)) / 2,
      total: loan + (loan * rate * (months + 1)) / 2,
    },
  };
}

export function annualizedReturn(start: number, end: number, days: number) {
  const total = end / start - 1;
  return {
    total,
    compound: (end / start) ** (365 / days) - 1,
    simple: (total * 365) / days,
  };
}

/* ------------------------------------------------------------------ */
/* Crypto derivatives (approximate, exchange rules vary)              */
/* ------------------------------------------------------------------ */

export type Side = "long" | "short";

export function futuresPnl(input: {
  side: Side;
  entry: number;
  exit: number;
  margin: number;
  leverage: number;
  feeRate: number;
}) {
  const direction = input.side === "long" ? 1 : -1;
  const notional = input.margin * input.leverage;
  const quantity = notional / input.entry;
  const gross = quantity * (input.exit - input.entry) * direction;
  const fees = (notional + quantity * input.exit) * input.feeRate;
  const net = gross - fees;
  return {
    notional,
    quantity,
    gross,
    fees,
    net,
    roe: net / input.margin,
    priceMove: input.exit / input.entry - 1,
  };
}

/** Isolated-margin liquidation estimate with a flat maintenance margin rate. */
export function liquidationPrice(side: Side, entry: number, leverage: number, maintenance: number) {
  const price =
    side === "long"
      ? entry * (1 - 1 / leverage + maintenance)
      : entry * (1 + 1 / leverage - maintenance);
  return { price: Math.max(price, 0), distance: Math.abs(price / entry - 1) };
}

export function averageCost(buys: readonly { price: number; amount: number }[]) {
  const valid = buys.filter((buy) => buy.price > 0 && buy.amount > 0);
  const spent = valid.reduce((sum, buy) => sum + buy.amount, 0);
  const quantity = valid.reduce((sum, buy) => sum + buy.amount / buy.price, 0);
  return {
    spent,
    quantity,
    average: quantity ? spent / quantity : Number.NaN,
    count: valid.length,
  };
}

// ---------------------------------------------------------------- article tools

export interface UfwOptions {
  sshPort: number;
  web: boolean;
  /** Free text such as "8443/tcp, 51820/udp"; a bare port means TCP. */
  extra: string;
}

const isPort = (value: number) => Number.isInteger(value) && value >= 1 && value <= 65535;

/** Builds the UFW commands in a safe order: SSH is always allowed before `ufw enable`. */
export function ufwCommands({ sshPort, web, extra }: UfwOptions): string[] {
  if (!isPort(sshPort)) throw new Error("SSH 端口应为 1–65535 的整数。");
  const extraRules = extra
    .split(/[\s,，、]+/u)
    .filter(Boolean)
    .map((item) => {
      const match = item.toLowerCase().match(/^(\d{1,5})(?:\/(tcp|udp))?$/u);
      if (!match || !isPort(Number(match[1])))
        throw new Error(`看不懂“${item}”，请写成 8443/tcp 或 51820/udp。`);
      return `${Number(match[1])}/${match[2] ?? "tcp"}`;
    });
  const ports = new Set([...(web ? ["80/tcp", "443/tcp"] : []), ...extraRules]);
  ports.delete(`${sshPort}/tcp`);
  return [
    "sudo ufw default deny incoming",
    "sudo ufw default allow outgoing",
    sshPort === 22 ? "sudo ufw allow OpenSSH" : `sudo ufw allow ${sshPort}/tcp`,
    ...[...ports].map((port) => `sudo ufw allow ${port}`),
    "sudo ufw enable",
    "sudo ufw status numbered",
  ];
}

export interface CardCostInput {
  /** Amount paid in, before any fee. */
  deposit: number;
  openingFee: number;
  topUpRate: number;
  monthlyFee: number;
  months: number;
  /** Exchange margin plus foreign-transaction fee, charged on top of each purchase. */
  spendRate: number;
}

/** How much shopping one deposit really pays for once every fee has been taken. Rates in percent. */
export function cardCost(input: CardCostInput) {
  const fixed = input.openingFee + input.monthlyFee * input.months;
  const topUp = (input.deposit * input.topUpRate) / 100;
  const balance = Math.max(0, input.deposit - topUp - fixed);
  const purchases = balance / (1 + input.spendRate / 100);
  const cost = input.deposit - purchases;
  return { purchases, cost, rate: input.deposit > 0 ? cost / input.deposit : Number.NaN };
}
