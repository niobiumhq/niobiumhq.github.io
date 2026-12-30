import { test } from "@playwright/test";

/** Draws the picture that chats and social sites show next to a link. Run with SITE_SHOTS=1, then build again. */
test.skip(!process.env.SITE_SHOTS, "only when drawing pictures");
test.use({ viewport: { width: 1200, height: 630 }, colorScheme: "dark" });

test("preview", async ({ page }) => {
  await page.goto("/");
  await page.addStyleTag({ content: ".nav, .hero .get, .facts, .works-with { display: none } .hero { padding-top: 56px } .demo { margin-top: 48px }" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "public/preview.png" });
});
