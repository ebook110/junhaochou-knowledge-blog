import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { cardCost, ufwCommands } from "../src/scripts/tools/math";
import { hasMath } from "../src/utils/math";

const articles = readdirSync("src/content/articles").map((file) => file.replace(/\.mdx?$/u, ""));

test.describe("pure helpers", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "Pure functions do not depend on a viewport.");
  });

  test("ufwCommands allows SSH before enabling the firewall", () => {
    const commands = ufwCommands({ sshPort: 2222, web: true, extra: "8443, 51820/UDP，443/tcp" });
    expect(commands).toEqual([
      "sudo ufw default deny incoming",
      "sudo ufw default allow outgoing",
      "sudo ufw allow 2222/tcp",
      "sudo ufw allow 80/tcp",
      "sudo ufw allow 443/tcp",
      "sudo ufw allow 8443/tcp",
      "sudo ufw allow 51820/udp",
      "sudo ufw enable",
      "sudo ufw status numbered",
    ]);
    expect(ufwCommands({ sshPort: 22, web: false, extra: "" })).toContain("sudo ufw allow OpenSSH");
    expect(() => ufwCommands({ sshPort: 70000, web: true, extra: "" })).toThrow(/SSH 端口/u);
    for (const extra of ["99999", "80/icmp", "443; rm -rf /"])
      expect(() => ufwCommands({ sshPort: 22, web: true, extra })).toThrow(/看不懂/u);
  });

  test("cardCost takes every fee out of the deposit once", () => {
    const fees = { openingFee: 10, topUpRate: 1, monthlyFee: 1, months: 6, spendRate: 2 };
    const result = cardCost({ deposit: 500, ...fees });
    // 500 − 5 top-up − 10 opening − 6 monthly = 479 of balance; each purchase costs 2% extra.
    expect(result.purchases).toBeCloseTo(479 / 1.02, 8);
    expect(result.cost).toBeCloseTo(500 - 479 / 1.02, 8);
    // Fees larger than the deposit leave nothing to spend, never a negative amount.
    expect(cardCost({ deposit: 5, ...fees })).toMatchObject({ purchases: 0, cost: 5, rate: 1 });
  });

  test("hasMath recognises remark-math syntax but not prices or shell variables", () => {
    for (const body of ["质能方程 $E = mc^2$ 很有名", "$$\n\\int_0^1 x\\,dx\n$$"])
      expect(hasMath(body), body).toBe(true);
    for (const body of [
      "每月 $5 到 $10",
      "运行 `echo $HOME $PATH`",
      "```bash\necho $$\nA=$B$C\n```",
    ])
      expect(hasMath(body), body).toBe(false);
  });
});

test("generates UFW rules inside the VPS article", async ({ page }) => {
  await page.goto("/articles/vps-secure-ubuntu/");
  const tool = page.getByRole("region", { name: "UFW 规则生成器" });
  const output = tool.locator("[data-ufw-output]");
  await expect(output).toContainText("sudo ufw allow OpenSSH");
  await tool.getByLabel("SSH 端口").fill("2222");
  await tool.getByLabel("其他端口").fill("51820/udp");
  await tool.getByLabel("要跑网站").uncheck();
  await expect(output).toContainText("sudo ufw allow 2222/tcp\nsudo ufw allow 51820/udp");
  await expect(output).not.toContainText("80/tcp");

  // An invalid port must not leave the previous commands on screen to be copied.
  await tool.getByLabel("其他端口").fill("abc");
  await expect(tool.getByRole("alert")).toContainText("看不懂");
  await expect(output).toBeHidden();
  await tool.getByLabel("其他端口").fill("");
  await expect(output).toBeVisible();
});

test("adds up card fees inside the U card article", async ({ page }) => {
  await page.goto("/articles/u-card-risk-basics/");
  const tool = page.getByRole("region", { name: "U 卡费用试算" });
  await expect(tool.locator("[data-cost-out='purchases']")).toHaveText("469.61");
  await tool.getByLabel("充值金额").fill("1000");
  await expect(tool.locator("[data-cost-out='purchases']")).toHaveText("954.9");
  await tool.getByLabel("充值金额").fill("");
  await expect(tool.locator("[data-cost-out='purchases']")).toHaveText("—");
  await expect(tool).toContainText("不构成投资或支付建议");
});

test("runs every page under its Content-Security-Policy without violations", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "The policy is viewport-independent.");
  test.setTimeout(120_000);
  const problems: string[] = [];
  page.on("console", (message) => {
    if (/Content.Security.Policy/iu.test(message.text()))
      problems.push(`${page.url()}: ${message.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`${page.url()}: ${error.message}`));

  const routes = ["/", "/articles/", "/tags/", "/series/", "/links/", "/about/", "/uses/"];
  routes.push(...["dev", "network", "finance", "crypto"].map((slug) => `/tools/${slug}/`));
  routes.push(...articles.map((slug) => `/articles/${slug}/`), "/search/");
  for (const route of routes) {
    await page.goto(route, { waitUntil: "networkidle" });
    await expect(page.locator("meta[http-equiv='Content-Security-Policy']")).toHaveCount(1);
    // Diagrams render through Mermaid, which is the heaviest user of inline styles.
    for (const diagram of await page.locator("[data-mermaid-chart]").all())
      await expect(diagram.locator("svg").first()).toBeAttached();
  }
  expect(problems).toEqual([]);

  // Cloudflare injects its analytics script at the edge, so it never shows up in the build.
  const beacon = "https://static.cloudflareinsights.com/beacon.min.js/test";
  await page.route(beacon, (route) =>
    route.fulfill({
      contentType: "text/javascript",
      headers: { "access-control-allow-origin": "*" },
      body: "window.__beacon = true",
    }),
  );
  await page.goto("/");
  await page.addScriptTag({ url: beacon, type: "module" });
  await page.waitForFunction(() => "__beacon" in window);
  expect(problems).toEqual([]);

  // The policy must actually bite: markup injected at runtime cannot execute.
  await page.goto("/");
  const executed = await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = "window.__injected = true";
    document.body.append(script);
    return "__injected" in window;
  });
  expect(executed).toBe(false);
  // And the listener above must be able to see a violation, or the empty list proves nothing.
  await expect.poll(() => problems.length).toBeGreaterThan(0);
});
