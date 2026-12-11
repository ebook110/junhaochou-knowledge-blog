import { expect, test, type Page } from "@playwright/test";

const canonicalOrigin = "https://junhaochou.com";
const canonicalNavigation = [
  { label: "首页", href: "/" },
  { label: "归档", href: "/articles/" },
  { label: "工具", href: "/tools/" },
  { label: "友链", href: "/links/" },
  { label: "关于", href: "/about/" },
] as const;

const publicRoutes: ReadonlyArray<{ path: string; heading: string | RegExp }> = [
  { path: "/", heading: "比特小屋" },
  { path: "/articles/", heading: "文章归档" },
  { path: "/tags/", heading: "标签" },
  { path: "/tags/Docker/", heading: "Docker" },
  { path: "/series/", heading: "系列" },
  { path: "/series/VPS%20%E5%BB%BA%E7%AB%99%E5%9F%BA%E7%A1%80/", heading: "VPS 建站基础" },
  { path: "/search/", heading: "搜索" },
  { path: "/tools/", heading: "小工具箱" },
  { path: "/tools/dev/", heading: /开发者工具/ },
  { path: "/tools/network/", heading: /VPS 与网络/ },
  { path: "/tools/finance/", heading: /理财计算器/ },
  { path: "/tools/crypto/", heading: /加密货币计算器/ },
  { path: "/links/", heading: "友情链接" },
  { path: "/about/", heading: "关于比特小屋" },
  { path: "/uses/", heading: "小屋的家当" },
  { path: "/healthz", heading: "ok" },
  { path: "/articles/vps-secure-ubuntu/", heading: /Ubuntu/ },
];

async function expectNavigationContract(page: Page, activeIndex: number) {
  const links = page.locator(".site-nav a");
  await expect(links).toHaveCount(canonicalNavigation.length);

  const labels = (await links.allTextContents()).map((label) =>
    label.replace(/\s+/gu, "").replace(/^\P{L}+/u, ""),
  );
  const hrefs = await links.evaluateAll((elements) =>
    elements.map((element) => element.getAttribute("href")),
  );

  expect(labels).toEqual(canonicalNavigation.map((item) => item.label));
  expect(hrefs).toEqual(canonicalNavigation.map((item) => item.href));
  for (let index = 0; index < canonicalNavigation.length; index += 1) {
    if (index === activeIndex)
      await expect(links.nth(index)).toHaveAttribute("aria-current", "page");
    else await expect(links.nth(index)).not.toHaveAttribute("aria-current", "page");
  }
}

async function inspectHorizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const documentWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
    const viewportWidth = document.documentElement.clientWidth;
    const offenders = Array.from(document.querySelectorAll<HTMLElement>("body *"))
      .filter((element) => {
        if (element.closest(".hero-scene, .site-nav, .particle-canvas")) return false;
        // Content inside a horizontal scroll container (code blocks, tables) is not page overflow.
        for (let parent = element.parentElement; parent; parent = parent.parentElement) {
          if (/auto|scroll|hidden|clip/u.test(window.getComputedStyle(parent).overflowX)) {
            if (parent !== document.body && parent !== document.documentElement) return false;
          }
        }
        const style = window.getComputedStyle(element);
        if (style.display === "none" || style.visibility === "hidden") return false;
        const rect = element.getBoundingClientRect();
        return rect.left < -1 || rect.right > viewportWidth + 1;
      })
      .slice(0, 8)
      .map((element) => ({
        tag: element.tagName.toLowerCase(),
        id: element.id,
        className: String(element.className),
        rect: element.getBoundingClientRect().toJSON(),
      }));

    return { documentWidth, viewportWidth, offenders };
  });
}

test("renders the public route inventory with its canonical heading", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop",
    "The mobile project audits representative routes.",
  );

  for (const route of publicRoutes) {
    const response = await page.goto(route.path);
    expect(response?.ok(), `${route.path} should return a successful response`).toBeTruthy();
    await expect(page.locator("h1").first()).toHaveText(route.heading);
    await expect(page).toHaveTitle(/比特小屋|健康检查/);
  }
});

test("keeps public pages anonymous", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Build output is viewport-independent.");
  for (const path of ["/", "/about/", "/links/", "/articles/vps-secure-ubuntu/"]) {
    await page.goto(path);
    const html = await page.content();
    expect(html, `${path} must not name the owner`).not.toMatch(
      /JunhaoChou|ebook110|junhaozhou163/u,
    );
    await expect(page.locator("a[href^='mailto:'], a[href*='github.com/ebook110']")).toHaveCount(0);
    await expect(page.locator(".giscus, [data-giscus-root]")).toHaveCount(0);
  }
});

test("exposes the five-item navigation and marks the archive section active", async ({
  page,
}, testInfo) => {
  await page.goto("/tags/Docker/");
  if (testInfo.project.name === "mobile") {
    const toggle = page.locator("[data-menu-toggle]");
    await expect(page.locator(".site-nav")).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  }
  await expect(page.locator(".site-nav")).toBeVisible();
  await expectNavigationContract(page, 1);

  await page.goto("/tools/crypto/");
  await expect(page.locator(".site-nav a[href='/tools/']")).toHaveAttribute("aria-current", "page");
});

test("places the sticky table of contents beside the reading column", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "This is the wide-screen article contract.");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/articles/vps-secure-ubuntu/");

  const article = page.locator(".article-main");
  const toc = page.locator(".article-toc");
  await expect(article).toBeVisible();
  await expect(toc).toBeVisible();
  await expect(page.locator(".toc-inline")).toBeHidden();

  const [articleBox, tocBox] = await Promise.all([article.boundingBox(), toc.boundingBox()]);
  expect(articleBox).not.toBeNull();
  expect(tocBox).not.toBeNull();
  expect(articleBox!.x + articleBox!.width).toBeLessThan(tocBox!.x);
  expect(articleBox!.width).toBeGreaterThanOrEqual(640);
  await expect(page.locator(".toc-sticky")).toHaveCSS("position", "sticky");

  const tocNavigation = page.getByRole("navigation", { name: "文章目录", exact: true });
  await expect(tocNavigation).toBeVisible();
  expect(await tocNavigation.getByRole("link").count()).toBeGreaterThan(0);
});

test("opens the collapsible article TOC on mobile without JavaScript dialogs", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "The desktop TOC is covered by the column test.");
  await page.goto("/articles/vps-secure-ubuntu/");

  const details = page.locator(".toc-inline");
  const links = page
    .getByRole("navigation", { name: "移动文章目录", exact: true })
    .getByRole("link");
  await expect(details).toBeVisible();
  await expect(page.locator(".article-toc")).toBeHidden();
  await expect(links.first()).toBeHidden();
  await details.locator("summary").click();
  await expect(links.first()).toBeVisible();
  expect(await links.count()).toBeGreaterThan(0);
});

test("builds series navigation and article backlinks", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Build-time relations are viewport-independent.");
  await page.goto("/articles/docker-sub2api/");

  await expect(page.locator(".article-pager a")).not.toHaveCount(0);
  await expect(page.locator("#series").getByRole("heading")).toContainText("VPS 建站基础");
  await expect(page.locator("#series [aria-current='page']")).toHaveText(
    "使用 Docker 部署 Sub2API：配置、日志与回滚",
  );
  const relations = page.locator(".article-relations");
  await expect(relations.getByRole("heading", { name: "相关文章" })).toBeVisible();
  await expect(relations.locator("a[href='/articles/vps-secure-ubuntu/']")).toBeVisible();
  await expect(relations.locator("a[href='/articles/linux-service-checklist/']")).toBeVisible();
});

test("honours toc:false even when the article contains section headings", async ({ page }) => {
  await page.goto("/articles/u-card-risk-basics/");

  expect(await page.locator(".prose-article h2").count()).toBeGreaterThan(0);
  await expect(page.getByRole("navigation", { name: "文章目录", exact: true })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "移动文章目录", exact: true })).toHaveCount(0);
  await expect(page.locator(".toc-inline")).toHaveCount(0);
});

test("keeps representative public pages within a 390px viewport", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "This contract targets the 390px project.");
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of [
    "/",
    "/articles/",
    "/about/",
    "/links/",
    "/uses/",
    "/tools/",
    "/tools/dev/",
    "/tools/network/",
    "/tools/finance/",
    "/tools/crypto/",
    "/articles/vps-secure-ubuntu/",
    "/articles/u-card-risk-basics/",
    "/search/",
  ]) {
    await page.goto(path);
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const audit = await inspectHorizontalOverflow(page);
    expect(
      audit.documentWidth,
      `${path} overflows at 390px: ${JSON.stringify(audit.offenders)}`,
    ).toBeLessThanOrEqual(audit.viewportWidth + 1);
    expect(audit.offenders, `${path} has elements outside 390px`).toEqual([]);
    expect(audit.viewportWidth).toBe(390);
  }
});

test("deduplicates Ubuntu search results and prioritizes the canonical detail page", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One browser is sufficient for the static index.");
  await page.goto("/search/");

  await page.locator("#search-page-input").fill("Ubuntu");
  await expect(page.locator("#search-page-status")).toContainText(/找到 \d+ 条结果/, {
    timeout: 15_000,
  });

  const results = page.locator("#search-page-results a.pagefind-result");
  expect(await results.count()).toBeGreaterThan(0);
  const hrefs = await results.evaluateAll((links) =>
    links.map((link) => new URL((link as HTMLAnchorElement).href).pathname),
  );

  expect(hrefs[0]).toBe("/articles/vps-secure-ubuntu/");
  expect(new Set(hrefs).size).toBe(hrefs.length);
  expect(hrefs.filter((href) => href === "/articles/vps-secure-ubuntu/")).toHaveLength(1);
  for (const href of hrefs) {
    expect(href).toMatch(/^\/(articles|tools)\/[^/]+\/$/);
  }
});

test("supports keyboard search and restores focus after Escape", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "This is the hardware-keyboard interaction.");
  await page.goto("/");

  const trigger = page.getByRole("button", { name: "搜索站点内容" });
  await trigger.focus();
  await page.keyboard.press("Control+k");

  const modal = page.locator("#search-modal");
  const input = page.locator("#search-modal-control-input");
  await expect(modal).toBeVisible();
  await expect(input).toBeFocused();
  await input.fill("Ubuntu");
  await expect(page.locator("#search-modal-control-status")).toContainText(/找到 \d+ 条结果/, {
    timeout: 15_000,
  });
  await input.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-activedescendant", /-option-0$/);
  await expect(page.locator("#search-modal-control-results a[aria-selected='true']")).toHaveCount(
    1,
  );
  await input.press("Escape");
  await expect(modal).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("persists a keyboard-selected theme across reloads", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "This is the hardware-keyboard interaction.");
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("bitcabin-theme"));
  await page.reload();

  const html = page.locator("html");
  const toggle = page.locator("#theme-toggle");
  await expect(html).toHaveAttribute("data-theme", "light");
  await toggle.focus();
  await toggle.press("Space");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => localStorage.getItem("bitcabin-theme"))).toBe("dark");

  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await toggle.focus();
  await toggle.press("Enter");
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => localStorage.getItem("bitcabin-theme"))).toBe("light");
});

test("lets visitors switch off the decorative effects and remembers it", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One browser is sufficient for this switch.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("bitcabin-effects"));
  await page.reload();

  const html = page.locator("html");
  const toggle = page.locator("[data-effects-toggle]");
  await expect(html).toHaveAttribute("data-effects", "on");
  await expect(html).toHaveClass(/cute-cursor/);
  await expect(page.locator(".particle-canvas")).toBeVisible();
  await toggle.click();
  await expect(html).toHaveAttribute("data-effects", "off");
  await expect(page.locator(".particle-canvas")).toBeHidden();
  await page.reload();
  await expect(html).toHaveAttribute("data-effects", "off");
  await expect(html).not.toHaveClass(/cute-cursor/);
});

test("defaults effects off for visitors who prefer reduced motion", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One browser is sufficient for this default.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("bitcabin-effects"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-effects", "off");
});

test("never autoplays the 8-bit radio and loads its engine only on play", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One browser is sufficient for this audit.");
  const scripts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") scripts.push(request.url());
  });
  await page.goto("/");
  const radio = page.locator("[data-radio]");
  await expect(radio).not.toHaveClass(/is-playing/);
  const loadedBeforePlay = scripts.length;

  await page.getByRole("button", { name: "打开比特电台" }).click();
  await expect(page.locator("#radio-panel")).toBeVisible();
  await expect(page.locator("#radio-panel [data-radio-select]")).toHaveCount(4);
  await page.locator("[data-radio-play]").click();
  await expect(radio).toHaveClass(/is-playing/);
  expect(scripts.length).toBeGreaterThan(loadedBeforePlay);
  await page.locator("[data-radio-next]").click();
  await expect(page.locator("[data-radio-select='1']")).toHaveAttribute("aria-current", "true");
  await page.locator("[data-radio-play]").click();
  await expect(radio).not.toHaveClass(/is-playing/);
});

test("computes the network and crypto tools in the browser", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Tool logic is viewport-independent.");
  const external: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith("http://127.0.0.1")) external.push(request.url());
  });

  await page.goto("/tools/network/");
  await page.locator("[data-subnet-input]").fill("10.20.30.40/22");
  await expect(page.locator('[data-sn="network"]')).toHaveText("10.20.28.0");
  await expect(page.locator('[data-sn="broadcast"]')).toHaveText("10.20.31.255");
  await expect(page.locator('[data-sn="hosts"]')).toHaveText("1,022");
  await expect(page.locator('[data-sn="scope"]')).toContainText("私有地址");
  await page.locator("[data-bw-mbps]").fill("800");
  await expect(page.locator("[data-bw-speed]")).toHaveText("100 MB/s");

  await page.goto("/tools/crypto/");
  await expect(page.locator(".tool-disclaimer")).toContainText("不构成投资建议");
  await page.locator("[data-p-entry]").fill("100");
  await page.locator("[data-p-exit]").fill("110");
  await page.locator("[data-p-margin]").fill("100");
  await page.locator("[data-p-leverage]").fill("10");
  await page.locator("[data-p-fee]").fill("0");
  await expect(page.locator("[data-p-net]")).toHaveText("100");
  await expect(page.locator("[data-p-roe]")).toHaveText("100%");
  await page.locator("[data-l-entry]").fill("100");
  await page.locator("[data-l-leverage]").fill("10");
  await page.locator("[data-l-mmr]").fill("0");
  await expect(page.locator("[data-l-price]")).toHaveText("90");

  await page.goto("/tools/finance/");
  await page.locator("[data-m-loan]").fill("120");
  await page.locator("[data-m-rate]").fill("0");
  await page.locator("[data-m-years]").fill("10");
  await expect(page.locator("[data-m-annuity]")).toHaveText("¥10,000");

  await page.goto("/tools/dev/");
  await expect(page.locator("[data-json-error]")).toContainText("JSON 语法正确");
  await page.locator("[data-b64-input]").fill("比特");
  await page.locator("[data-b64='encode']").click();
  await expect(page.locator("[data-b64-output]")).toHaveText("5q+U54m5");
  expect(external).toEqual([]);
});

test("keeps the admin noindex and loads Decap from the local build", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One browser is sufficient for the admin shell.");
  const scriptRequests = new Set<string>();
  page.on("request", (request) => {
    if (request.resourceType() === "script") scriptRequests.add(request.url());
  });

  const response = await page.goto("/admin/");
  expect(response?.ok()).toBeTruthy();
  await expect(page).toHaveTitle("比特小屋 Admin");
  await expect(page.locator("meta[name='robots']")).toHaveAttribute(
    "content",
    "noindex, nofollow, noarchive",
  );
  await expect(page.locator("[data-admin-status]")).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator("body")).not.toContainText("后台加载失败");
  await expect(page.getByRole("button", { name: "Login with GitHub" })).toBeVisible();

  const scriptSources = await page
    .locator("script[src]")
    .evaluateAll((scripts) => scripts.map((script) => (script as HTMLScriptElement).src));
  const adminOrigin = new URL(page.url()).origin;
  expect(scriptSources.length).toBeGreaterThan(0);
  expect(scriptSources.every((source) => new URL(source).origin === adminOrigin)).toBeTruthy();
  expect(
    Array.from(scriptRequests).some((source) => new URL(source).pathname.startsWith("/_astro/")),
  ).toBeTruthy();
  expect(
    Array.from(scriptRequests).every((source) => new URL(source).origin === adminOrigin),
  ).toBeTruthy();
  expect(
    Array.from(scriptRequests).every(
      (source) => !/unpkg|jsdelivr|cdnjs|decap-cms\.netlify\.app/i.test(source),
    ),
  ).toBeTruthy();
});

test("publishes canonical, Open Graph, and JSON-LD metadata on article pages", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop",
    "Metadata is build output, independent of viewport.",
  );
  for (const path of ["/articles/vps-secure-ubuntu/", "/articles/u-card-risk-basics/"]) {
    await page.goto(path);
    const canonicalUrl = `${canonicalOrigin}${path}`;
    await expect(page.locator("link[rel='canonical']")).toHaveAttribute("href", canonicalUrl);
    await expect(page.locator("meta[property='og:url']")).toHaveAttribute("content", canonicalUrl);
    await expect(page.locator("meta[property='og:type']")).toHaveAttribute("content", "article");
    const slug = path.split("/").at(-2);
    await expect(page.locator("meta[property='og:image']")).toHaveAttribute(
      "content",
      `${canonicalOrigin}/art/og/${slug}.png`,
    );
    await expect(page.locator("meta[property='og:image:width']")).toHaveAttribute(
      "content",
      "1200",
    );
    const imageAlt = await page.locator("meta[property='og:image:alt']").getAttribute("content");
    expect(imageAlt?.trim()).toBeTruthy();
    await expect(page.locator("[data-pagefind-body]")).toHaveCount(1);
    expect(await page.locator("html").getAttribute("data-pagefind-ignore")).toBeNull();

    const schemaTypes = await page
      .locator("script[type='application/ld+json']")
      .evaluateAll((scripts) =>
        scripts.flatMap((script) => {
          const schema = JSON.parse(script.textContent ?? "{}") as {
            "@type"?: string | string[];
          };
          return Array.isArray(schema["@type"]) ? schema["@type"] : [schema["@type"]];
        }),
      );
    for (const schemaType of ["Article", "BreadcrumbList"])
      expect(schemaTypes).toContain(schemaType);
  }
});

test("leads articles with the title, then the generated cover, and links every section", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Layout order is viewport-independent.");
  await page.goto("/articles/vps-secure-ubuntu/");
  const title = await page.locator(".article-header h1").boundingBox();
  const cover = page.locator(".article-cover");
  await expect(cover).toHaveAttribute("src", "/art/covers/vps-secure-ubuntu.webp");
  expect((await cover.boundingBox())!.y).toBeGreaterThan(title!.y);

  const sections = page.locator(".prose-article h2");
  await expect(page.locator(".prose-article h2 .heading-anchor")).toHaveCount(
    await sections.count(),
  );
  const first = page.locator(".prose-article h2 .heading-anchor").first();
  const id = await sections.first().getAttribute("id");
  await expect(first).toHaveAttribute("href", `#${id}`);
  await expect(first).toHaveAccessibleName(/本节链接/);
});

test("ships share cards, app icons and a full-text feed", async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Static assets are viewport-independent.");
  await page.goto("/");
  await expect(page.locator("meta[property='og:image']")).toHaveAttribute(
    "content",
    `${canonicalOrigin}/art/og/default.png`,
  );
  const manifestHref = await page.locator("link[rel='manifest']").getAttribute("href");
  const manifest = (await (await request.get(manifestHref!)).json()) as {
    icons: { src: string }[];
  };
  const touchIcon = await page.locator("link[rel='apple-touch-icon']").getAttribute("href");
  for (const src of [
    touchIcon!,
    ...manifest.icons.map((icon) => icon.src),
    "/art/og/default.png",
  ]) {
    const response = await request.get(src);
    expect(response.ok(), src).toBeTruthy();
    expect(response.headers()["content-type"]).toContain("image/png");
  }

  const feed = await (await request.get("/rss.xml")).text();
  expect(feed.match(/<content:encoded>/gu)?.length).toBeGreaterThanOrEqual(8);
  expect(feed).not.toMatch(/\s(?:href|src)="\/(?!\/)/u);
  expect(feed).not.toContain("<script");
});

test("loads KaTeX styles only on pages that contain math", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Stylesheets are viewport-independent.");
  for (const path of ["/", "/articles/vps-secure-ubuntu/", "/tools/"]) {
    await page.goto(path);
    await expect(page.locator("link[href*='/vendor/katex/']")).toHaveCount(0);
    const katexRules = await page.evaluate(() =>
      [...document.styleSheets].some((sheet) => {
        try {
          return [...sheet.cssRules].some((rule) => rule.cssText.includes("KaTeX_Main"));
        } catch {
          return false;
        }
      }),
    );
    expect(katexRules, path).toBe(false);
  }
});

test("filters the article archive by topic and keeps the URL shareable", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Filtering logic is viewport-independent.");
  await page.goto("/articles/?topic=server");

  const visible = page.locator(".post-item[data-topic]:visible");
  await expect(page.locator("[data-topic-link='server']")).toHaveAttribute("aria-current", "true");
  expect(await visible.count()).toBeGreaterThan(0);
  for (const topic of await visible.evaluateAll((items) =>
    items.map((item) => (item as HTMLElement).dataset.topic),
  )) {
    expect(topic).toBe("server");
  }

  await page.locator("[data-topic-link='']").click();
  await expect(page).toHaveURL(/\/articles\/$/);
  const allPosts = await page.locator(".post-item[data-topic]").count();
  expect(allPosts).toBeGreaterThan(8);
  await expect(page.locator(".post-item[data-topic]:visible")).toHaveCount(allPosts);

  await page.locator("[data-topic-link='crypto']").click();
  await expect(page).toHaveURL(/\?topic=crypto$/);
  await expect(page.locator("[data-topic-status]")).toContainText("加密货币");

  await page.locator("[data-topic-link='life']").click();
  await expect(page.locator("[data-archive-empty]")).toBeVisible();
});

test("redirects every retired or merged route", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "Redirect pages are static build output.");
  const legacy = [
    { from: "/research/", to: "/" },
    { from: "/research/vnbtatizr-molecular-dynamics/", to: "/" },
    { from: "/projects/knowledge-blog/", to: "/" },
    { from: "/articles/ansys-codex-workflow/", to: "/articles/" },
    { from: "/categories/", to: "/articles/" },
    { from: "/categories/vps/", to: "/articles/?topic=server" },
    { from: "/categories/learning/", to: "/articles/?topic=software" },
    { from: "/categories/cards/", to: "/articles/?topic=crypto" },
    { from: "/friends/", to: "/links/" },
  ];
  for (const route of legacy) {
    await page.goto(route.from);
    await page.waitForURL((url) => `${url.pathname}${url.search}` === route.to);
  }
});

test("ships no 3D runtime", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "One browser is sufficient for this audit.");
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/about/");
  await expect(page.locator("[data-profile-open], #profile-dialog")).toHaveCount(0);
  expect(requests.filter((url) => /\.glb$|three/iu.test(url))).toEqual([]);
});
