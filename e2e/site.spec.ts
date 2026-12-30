import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import de from "../src/text/de";
import en from "../src/text/en";
import es from "../src/text/es";
import pl from "../src/text/pl";
import release from "../src/release.json" with { type: "json" };

const TEXT = { en, pl, de, es };
const at = (lang: string) => (lang === "en" ? "/" : `/${lang}/`);
const LANGS = Object.keys(TEXT) as (keyof typeof TEXT)[];

test.describe("language", () => {
  for (const [locale, lang] of [["en-GB", "en"], ["pl-PL", "pl"], ["de-AT", "de"], ["es-MX", "es"], ["fr-FR", "en"]] as const)
    test.describe(() => {
      test.use({ locale });
      test(`a visitor with ${locale} reads ${lang}`, async ({ page }) => {
        await page.goto("/");
        await expect(page).toHaveURL(new RegExp(`${at(lang)}$`));
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.getByRole("heading", { level: 1 })).toContainText(
          TEXT[lang].hero.title[1].replace(/\u00a0/g, " "),
        );
      });
    });

  test.describe(() => {
    test.use({ locale: "pl-PL" });
    test("a chosen language wins over the browser's", async ({ page }) => {
      await page.goto("/");
      await expect(page).toHaveURL(/\/pl\/$/);
      await page.getByRole("button", { name: pl.nav.language }).click();
      await page.locator("#menu").getByRole("link", { name: "English" }).click();
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await page.goto("/");
      await expect(page).toHaveURL(/\/$/);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
    });
  });
});

test("the desk takes answers, supports keyboard tabs, and starts over", async ({ page }) => {
  await page.goto("/");
  const d = en.desk;
  const desk = page.getByRole("region", { name: d.label });
  const tab = (name: string) => desk.getByRole("tab", { name });
  await tab(d.check).focus();
  await page.keyboard.press("ArrowRight");
  await expect(tab(d.decide)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(tab(d.check)).toHaveAttribute("aria-selected", "true");
  await desk.getByRole("button", { name: d.works, exact: true }).click();
  await expect(desk.getByRole("heading", { name: d.checks[1].title })).toBeVisible();
  await expect(desk.getByRole("status")).toHaveText(d.saved);
  await expect(desk.locator(".track [data-new=works]")).toHaveCount(1);
  await expect(desk.getByRole("button", { name: d.fails })).toHaveCount(1);
  await desk.getByRole("button", { name: d.fails }).click();
  await expect(desk.getByRole("button", { name: d.send })).toBeDisabled();
  await desk.getByRole("button", { name: d.reasons[1] }).click();
  await desk.getByRole("button", { name: d.send }).click();
  await expect(desk.getByRole("heading", { name: d.caught })).toBeVisible();
  await tab(d.decide).click();
  await desk.getByRole("button", { name: `${d.decision.choose}: ${d.decision.options[0].name}` }).click();
  await expect(page.locator(".hero")).toHaveAttribute("data-done");
  await tab(d.next).click();
  await desk.getByRole("button", { name: d.task.copy }).click();
  await expect(desk.getByRole("button", { name: d.task.copied })).toBeVisible();
  expect((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, "")).toBe(d.task.prompt);
  await tab(d.check).click();
  // What was answered above is written down at the end of the page, and starting over takes it back.
  const notes = page.getByRole("complementary", { name: en.end.notes.name });
  await expect(notes.getByRole("listitem")).toHaveCount(3);
  await expect(notes).toContainText(`${en.end.notes.sent}: ${d.reasons[1]}`);
  await expect(page.locator(".way .sign").last()).toHaveAttribute("data-is", "failed");
  await desk.getByRole("button", { name: d.again }).click();
  await expect(desk.getByRole("heading", { name: d.checks[0].title })).toBeVisible();
  await expect(notes).toContainText(en.end.notes.empty);
});

test("another agent carries on, but not without the memory", async ({ page }) => {
  await page.goto("/");
  const c = en.console;
  const box = page.getByRole("group", { name: c.label });
  const heard = box.getByRole("status");
  // Nothing is said before somebody asks.
  await box.scrollIntoViewIfNeeded();
  await expect(heard).toBeEmpty();
  await box.getByRole("button", { name: "Grok Build" }).click();
  await expect(heard).toHaveText(`Grok Build: ${c.knows[0]}`);
  await expect(page.locator(".agent").last()).toHaveText("Grok Build");
  await box.getByRole("button", { name: c.out }).click();
  await expect(heard).toHaveText(`Grok Build: ${c.lost[0]}`);
  await box.getByRole("button", { name: "Antigravity" }).click();
  await expect(heard).toHaveText(`Antigravity: ${c.lost[2]}`);
  await box.getByRole("button", { name: c.in }).click();
  await expect(heard).toHaveText(`Antigravity: ${c.knows[2]}`);
  await expect(box.locator(".says .unsaid")).toHaveCount(0);
  await box.locator(".cart").scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const pos = (await box.locator(".cart").boundingBox())!;
  await page.mouse.move(pos.x + 40, pos.y + 20);
  await page.mouse.down();
  await page.mouse.move(pos.x + 40, pos.y - 20, { steps: 6 });
  await page.mouse.up();
  await expect(heard).toHaveText(`Antigravity: ${c.lost[2]}`);
});

test("scrolling walks back through the days, and every scene opens the real screen", async ({ page }) => {
  const eagerShots: string[] = [];
  page.on("request", (r) => r.url().includes("/shots/") && eagerShots.push(r.url()));
  await page.goto("/");
  expect(eagerShots).toEqual([]);
  const go = (part: number) =>
    page.evaluate((f) => {
      const e = document.querySelector<HTMLElement>(".past")!;
      scrollTo({ top: e.getBoundingClientRect().top + scrollY + (e.offsetHeight - innerHeight) * f, behavior: "instant" });
    }, part);
  await go(0);
  await expect(page.locator(".when > b")).toHaveText("26");
  await go(1);
  await expect(page.locator(".when > b")).toHaveText("16");
  await page.getByRole("group", { name: en.past.axis }).getByRole("button", { name: /^19 / }).click();
  await expect(page.locator(".when > b")).toHaveText("19");
  await page.getByRole("button", { name: en.ask.items.undo.title, exact: true }).click();
  await page.getByRole("button", { name: en.ask.take, exact: true }).click();
  await expect(page.getByText(en.ask.taken)).toBeVisible();
  for (const { title } of Object.values(en.ask.items)) {
    await page.getByRole("button", { name: title, exact: true }).click();
    await expect(page.getByRole("button", { name: title, exact: true })).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("button", { name: `${en.ask.open}: ${title}` }).click();
    const big = page.getByRole("dialog", { name: title });
    await expect.poll(() => big.locator("img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    await big.getByRole("button", { name: en.ask.close }).click();
    await expect(big).toBeHidden();
  }
  await page.getByRole("tab", { name: "attempts/" }).click();
  await expect(page.getByRole("tabpanel", { name: "attempts/" })).toContainText(en.ask.failed[0]);
  await page.getByText(en.faq.items[2].title).click();
  await expect(page.getByText(en.faq.items[2].text)).toBeVisible();
});

test("the warning can be practised, and only the published installer passes", async ({ page }) => {
  await page.goto("/");
  const { warn, check, pick } = en.install;
  const box = page.getByRole("group", { name: warn.title2 });
  await expect(box.getByRole("button", { name: warn.run })).toHaveCount(0);
  await box.getByRole("button", { name: warn.dont }).click();
  await expect(box.getByRole("button", { name: warn.more })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(box.getByRole("button", { name: warn.run })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText(warn.ran)).toBeVisible();
  await page.getByRole("checkbox", { name: "GEMINI.md" }).uncheck();
  await expect(page.getByText(pick.left)).toBeVisible();
  const input = page.locator("input[type=file]");
  await input.setInputFiles({ name: "x.exe", mimeType: "application/octet-stream", buffer: Buffer.from("not it") });
  await expect(page.getByText(check.other)).toBeVisible();
  // The same size, but not the same bytes.
  await input.setInputFiles({ name: "x.exe", mimeType: "application/octet-stream", buffer: Buffer.alloc(release.bytes) });
  await expect(page.getByText(check.other)).toBeVisible();
  // The real one isn't here, so the browser is told what it would have computed.
  await page.evaluate((hex) => {
    crypto.subtle.digest = async () => Uint8Array.from(hex.match(/../g)!, (b) => parseInt(b, 16)).buffer;
  }, release.sha256);
  await input.setInputFiles({ name: "x.exe", mimeType: "application/octet-stream", buffer: Buffer.alloc(release.bytes) });
  await expect(page.getByText(check.same)).toBeVisible();
});

for (const [on, userAgent] of [
  ["windows", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0.0.0"],
  ["phone", "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Mobile/15E148"],
  ["other", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/143.0.0.0"],
] as const)
  test.describe(() => {
    test.use({ userAgent });
    test(`the main button fits ${on}`, async ({ page }) => {
      await page.route("**/releases/download/**", (r) => r.fulfill({ status: 204 }));
      await page.goto("/");
      const get = page.locator(".hero .get");
      const h = en.hero;
      await expect(get.getByRole("link", { name: h.get })).toBeVisible();
      await expect(get.getByRole("button", { name: h.send })).toBeVisible({ visible: on === "phone" });
      await expect(get.getByText(h.other)).toBeVisible({ visible: on === "other" });
      if (on === "phone") {
        await page.evaluate(() => Object.defineProperty(navigator, "share", { value: undefined }));
        await get.getByRole("button", { name: h.send }).click();
        await expect(get.getByRole("button", { name: h.sent })).toBeVisible();
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("http://127.0.0.1:4330/");
      }
      await get.getByRole("link", { name: h.get }).click();
      await expect(page.getByText(h.started)).toBeVisible({ visible: on === "windows" });
      if (on !== "windows") return;
      await page.getByRole("link", { name: h.show }).click();
      await expect(page.getByText(h.started)).toBeHidden();
      await expect(page.getByRole("heading", { name: en.install.title.join(" ") })).toBeInViewport();
    });
  });

for (const colorScheme of ["dark", "light"] as const)
  test(`everything behind a click can be read too, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/");
    const press = (css: string, n = 0) => page.locator(css).nth(n).click();
    const read = async (what: string) => {
      await page.waitForTimeout(300);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`), what).toEqual([]);
    };
    for (const css of [".segment button:nth-child(2)", ".option .btn", ".more", ".eject", ".added label", "[data-tile=undo] h3 button", ".rows .btn", "summary"]) await press(css);
    await page.locator("input[type=file]").setInputFiles({ name: "x.exe", mimeType: "application/octet-stream", buffer: Buffer.from("not it") });
    await read("a decision, the warning, no memory, a wrong file");
    await press(".segment button", 0);
    await press(".acts .btn", 0);
    await press(".chips button");
    await read("what went wrong");
    await press(".opener");
    await read("the menu");
    await page.keyboard.press("Escape");
    await press("[data-tile=undo] .text-link");
    await read("the big picture");
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-tile=undo] .text-link")).toBeFocused();
  });

test("the menu works on a phone and with the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await page.getByRole("button", { name: en.nav.menu }).press("Enter");
  const menu = page.locator("#menu");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: en.nav.menu }).click();
  await menu.getByRole("link", { name: en.nav.faq }).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole("heading", { name: en.faq.title.join(" ") })).toBeInViewport();
});

test("asks no other server for anything, and says no errors", async ({ page }) => {
  const bad: string[] = [];
  page.on("request", (r) => !r.url().startsWith("http://127.0.0.1:4330/") && !r.url().startsWith("data:") && bad.push(r.url()));
  page.on("response", (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
  // The test browser draws WebGL without a graphics card and grumbles about its own speed. That isn't the page.
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && !m.text().includes("GPU stall due to ReadPixels") && bad.push(m.text()));
  page.on("pageerror", (e) => bad.push(e.message));
  for (const lang of LANGS) {
    await page.goto(at(lang));
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState("networkidle");
  }
  expect(bad).toEqual([]);
});

test("reads as a finished page without scripts, and ships SEO & AI discovery files", async ({ browser, request }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("http://127.0.0.1:4330/pl/");
  await expect(page.getByRole("heading", { name: pl.faq.title.join(" ") })).toBeVisible();
  await expect(page.getByRole("link", { name: pl.hero.get }).first()).toHaveAttribute("href", /releases\/download\/v0\.1\.0\/Niobium_0\.1\.0_x64-setup\.exe$/);
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld["@graph"].map((x: { "@type": string }) => x["@type"])).toEqual(["WebSite", "SoftwareApplication", "FAQPage"]);

  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("Sitemap: https://niobiumhq.github.io/sitemap.xml");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain("https://niobiumhq.github.io/pl/");

  const llms = await request.get("/llms.txt");
  expect(llms.ok()).toBe(true);
  expect(await llms.text()).toContain("Grok Build");

  const notFound = await request.get("/404.html");
  expect(notFound.ok()).toBe(true);
  expect(await notFound.text()).toContain("Page not found");
});

for (const lang of LANGS)
  test(`${lang}: nothing is cut off or pushed out, and everyone can read it`, async ({ page }) => {
    for (const colorScheme of ["dark", "light"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(at(lang));
      await page.waitForTimeout(300);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
    }
    for (const width of [320, 390, 768, 1024, 1440, 2560]) {
      await page.setViewportSize({ width, height: 800 });
      for (const pile of [1, 2, 0]) {
        await page.locator(".segment [role=tab]").nth(pile).click();
        await expect(page.locator(".stage-in")).toHaveCount(1);
        const out = await page.evaluate(() => {
          const wide = document.documentElement.scrollWidth - innerWidth;
          const cut = [...document.querySelectorAll<HTMLElement>("h1, h2, h3, p, .btn, summary, dt, dd, .key b, .segment span, .tree b, .says")]
            .filter((e) => e.offsetParent && !e.closest(".sr, .past-main, .page .caption") && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline")
            .map((e) => e.textContent!.slice(0, 40));
          return { wide, cut };
        });
        expect(out, `${width} wide, pile ${pile}`).toEqual({ wide: 0, cut: [] });
      }
    }
  });

test("every answer puts a layer on the metal", async ({ page }) => {
  await page.goto("/");
  const plate = page.locator(".hero .plate");
  await expect(plate).toHaveAttribute("data-drawn", "true");
  // One pixel from the middle of each of the last three bands, away from the window.
  const colours = () =>
    plate.locator("canvas").evaluate(async (c: HTMLCanvasElement) => {
      const small = document.createElement("canvas");
      [small.width, small.height] = [12, 1];
      const two = small.getContext("2d")!;
      await new Promise(requestAnimationFrame);
      dispatchEvent(new Event("scroll"));
      await new Promise(requestAnimationFrame);
      two.drawImage(c, 0, 0, c.width, 20, 0, 0, 12, 1);
      const d = two.getImageData(0, 0, 12, 1).data;
      return [9, 10, 11].map((i) => Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) - Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 60);
    });
  await expect.poll(colours).toEqual([false, false, false]);
  const { works } = en.desk;
  await page.getByRole("button", { name: works, exact: true }).click();
  await expect(page.getByRole("complementary", { name: en.end.notes.name }).getByRole("listitem")).toHaveCount(1);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(colours).toEqual([true, false, false]);
});
