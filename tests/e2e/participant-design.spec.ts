import { expect, test } from "@playwright/test";

test("login stays compact and the password toggle works by keyboard on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/login");

  const password = page.getByLabel("Kata sandi", { exact: true });
  const toggle = page.getByRole("button", { name: "Lihat kata sandi" });
  await expect(password).toHaveAttribute("type", "password");
  await password.focus();
  await page.keyboard.press("Tab");
  await expect(toggle).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Sembunyikan kata sandi" })).toBeFocused();
  await expect(password).toHaveAttribute("type", "text");
  await page.keyboard.press("Space");
  await expect(password).toHaveAttribute("type", "password");

  const submit = await page.getByRole("button", { name: "Masuk", exact: true }).boundingBox();
  expect(submit).not.toBeNull();
  expect(submit!.y + submit!.height).toBeLessThanOrEqual(568);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("the public participant preview contains no private ticket QR", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/participant/ticket");
  await expect(page).toHaveURL(/\/login(?:\?.*)?$/);

  await page.goto("/preview/peserta");
  await expect(page.getByText("Pratinjau desain dengan data sintetis")).toBeVisible();
  const pass = page.getByRole("article", { name: "UNITERA Simulasi" });
  await expect(pass.getByText("Contoh area QR")).toBeVisible();
  await expect(pass.getByRole("img")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
