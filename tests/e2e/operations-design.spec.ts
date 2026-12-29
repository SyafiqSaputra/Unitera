import { expect, test } from "@playwright/test";

test("admin preview keeps the registration table readable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/preview/admin");
  const table = page.getByRole("table");
  await expect(table.getByRole("columnheader", { name: "Status" })).toBeVisible();
  await expect(table.getByText("Daftar tunggu")).toBeVisible();
  const region = page.getByRole("region", { name: "Tabel pendaftaran" });
  await region.focus();
  await expect(region).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("check-in simulation requires confirmation and handles duplicate and revoked tickets", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/preview/petugas");
  const status = page.getByRole("status");
  const confirm = page.getByRole("button", { name: "Konfirmasi kehadiran simulasi" });

  await page.getByRole("button", { name: "Simulasikan pindai" }).click();
  await expect(status).toContainText("Kehadiran belum dikonfirmasi");
  await confirm.click();
  await expect(status).toContainText("Kehadiran simulasi dikonfirmasi");
  await page.getByRole("button", { name: "Periksa tiket berikutnya" }).click();
  await page.getByRole("button", { name: "Simulasikan pindai" }).click();
  await expect(status).toContainText("Sudah hadir");
  await expect(confirm).toHaveCount(0);
  await page.getByRole("button", { name: "Cari manual" }).click();
  await page.getByRole("textbox", { name: "Nomor tiket" }).fill("SIM-1043");
  await page.getByRole("button", { name: "Cari tiket contoh" }).click();
  await expect(status).toContainText("Tiket dicabut");
  await expect(confirm).toHaveCount(0);
});

test("judge score preview distinguishes zero, missing values, and invalid range", async ({ page }) => {
  await page.goto("/preview/juri");
  const answers = page.getByRole("spinbutton", { name: "Jawaban benar" });
  const preview = page.locator("output");
  await expect(preview).toHaveText("Pratinjau nilai belum tersedia");
  await answers.fill("0");
  await expect(preview).toHaveText("Pratinjau nilai 0 dari 100");
  await answers.fill("17");
  await expect(preview).toHaveText("Pratinjau nilai 85 dari 100");
  await answers.fill("21");
  await expect(answers).toHaveAttribute("aria-invalid", "true");
  await expect(preview).toHaveText("Pratinjau nilai belum tersedia");
});

test("anonymous visitors are redirected from live admin and judge routes", async ({ page }) => {
  for (const url of ["/admin", "/judge"]) {
    await page.goto(url);
    await expect(page).toHaveURL(/\/login(?:\?.*)?$/);
  }
});
