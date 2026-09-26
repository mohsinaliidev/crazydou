import { expect, test } from "@playwright/test";

test("homepage is dark, honest, and every image and link on it works", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("actually automated");
  expect(await page.evaluate(() => document.documentElement.classList.contains("dark"))).toBe(true);

  for (const heading of [/private ChatGPT-style assistant/i, /Audit a real site/i, /Draft, voice and review/i, /server you control/i]) {
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }

  // Product screenshots are real files, not broken images.
  // (Below-the-fold images are lazy-loaded, so fetch each one rather than inspecting the DOM.)
  const sources = await page.$$eval("img", (imgs) => imgs.map((i) => i.currentSrc || i.src));
  expect(sources.length).toBeGreaterThanOrEqual(4);
  for (const src of sources) {
    const res = await page.request.get(src);
    expect(res.status(), src).toBe(200);
    expect(res.headers()["content-type"], src).toContain("image/");
  }

  // No link on the page leads to a 404.
  const hrefs = await page.$$eval("a[href^='/']", (as) => [...new Set(as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!))]);
  for (const href of hrefs) {
    const res = await page.request.get(href, { maxRedirects: 5 });
    expect(res.status(), `${href} should not 404`).toBeLessThan(400);
  }
  await page.screenshot({ path: "test-results/shots/homepage.png", fullPage: true });
});

test("removed products stay removed", async ({ request }) => {
  for (const route of ["/dashboard", "/automations", "/agents", "/admin"]) {
    expect((await request.get(route)).status(), route).toBe(404);
  }
});

test("app pages require a login and the auth pages are dark", async ({ page }) => {
  await page.goto("/chat");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.classList.contains("dark"))).toBe(true);
  await page.goto("/register");
  await expect(page.getByRole("button", { name: /Create account/ })).toBeVisible();
});
