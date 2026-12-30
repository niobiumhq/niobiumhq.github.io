import { test } from "@playwright/test";

/** Draws the picture that chats and social sites show next to a link. Run with SITE_SHOTS=1, then build again. */
test.skip(!process.env.SITE_SHOTS, "only when drawing pictures");
test.use({ viewport: { width: 1200, height: 630 }, colorScheme: "dark" });

test("preview", async ({ page }) => {
  await page.goto("/");
  await page.addStyleTag({ content: ".nav, .opening .lead, .offer-it { display: none } .opening { padding-top: 56px } .bench { margin-top: 48px; padding-top: 120px }" });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: "public/preview.png" });
});
