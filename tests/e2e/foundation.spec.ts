import { expect, test } from "@playwright/test";

test("private page metadata and missing-route recovery use the UNITERA shell", async ({ page }) => {
  await page.goto("/login");
  await expect(page).toHaveTitle("Masuk | UNITERA");
  const robots = page.locator('meta[name="robots"]');
  await expect(robots).toHaveCount(1);
  await expect(robots).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/brand/union-apple.png");

  const missing = await page.goto("/halaman-d6-tidak-ada");
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("main").getByRole("heading", { name: "Halaman tidak tersedia" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Lewati ke konten" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

test("visitor can navigate the campaign and the role previews by keyboard", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1, name: /Keluar dari rutinitas/ })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Lewati ke konten" })).toBeFocused();
  await page.getByRole("link", { name: "Kenali misinya" }).click();
  await expect(page).toHaveURL(/#misi$/);
  await expect(page.getByRole("heading", { name: "Brain Blitz" })).toBeVisible();

  await page.getByRole("link", { name: "Admin", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Operasional acara" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Admin", exact: true })).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Juri", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesi penilaian" })).toBeVisible();
  const response = await page.goto("/preview/unknown");
  expect(response?.status()).toBe(404);
});

test("mobile views fit the viewport and respect reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const campaign = page.getByRole("region", { name: /Keluar dari rutinitas/ });
  await expect(campaign).toHaveCSS("animation-name", "none");
  expect(await page.locator("body").evaluate((body) => body.scrollWidth)).toBeLessThanOrEqual(360);

  await page.getByRole("link", { name: "Petugas", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Check-in peserta" })).toBeVisible();
  expect(await page.locator("body").evaluate((body) => body.scrollWidth)).toBeLessThanOrEqual(360);
});

test("the public campaign is usable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 568 },
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Kenali misinya" })).toBeVisible();
    await expect(page.locator(".festival-opening")).toBeHidden();
    await expect(page.locator(".deck-caption:visible")).toHaveCount(4);
    const pieces = page.locator(".campaign-intro-art img");
    await expect(pieces).toHaveCount(4);
    await expect(pieces.first()).toBeVisible();
    const poster = await pieces.first().evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      return image.currentSrc;
    });
    expect(poster).toContain("/brand/union-assembly-mobile.webp");
    const action = await page.locator(".campaign-intro .campaign-cta").boundingBox();
    expect(action && action.y + action.height).toBeLessThanOrEqual(568);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    expect(await page.locator("body").evaluate((body) => body.scrollWidth)).toBeLessThanOrEqual(320);
    await page.getByText("Apakah perlu punya tim saat mendaftar?", { exact: true }).click();
    await expect(page.getByText("Tidak. Daftar secara individu.", { exact: false })).toBeVisible();
    expect((await page.goto("/event/event-tidak-dipublikasikan-d2/schedule"))?.status()).toBe(404);
  } finally {
    await context.close();
  }
});
