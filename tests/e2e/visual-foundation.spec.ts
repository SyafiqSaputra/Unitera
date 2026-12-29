import { expect, test } from "@playwright/test";

test("V4 proof loads both local fonts and keeps controls usable at review widths", async ({ page }) => {
  await page.goto("/preview/v4");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Keluar dari rutinitas/);
  const faces = await page.evaluate(async () => {
    await document.fonts.ready;
    return Array.from(document.fonts)
      .filter((face) => face.status === "loaded")
      .map((face) => face.family.replaceAll('"', ""));
  });
  expect(faces).toEqual(expect.arrayContaining(["Bricolage Grotesque", "Source Sans 3"]));

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `page width at ${width}px`).toBeLessThanOrEqual(width);
    const action = page.getByRole("link", { name: "Kenali empat misi" });
    expect((await action.boundingBox())?.height).toBeGreaterThanOrEqual(48);
    await expect(page.getByRole("heading", { name: "Strategy Room" })).toBeVisible();
  }

  await page.setViewportSize({ width: 320, height: 568 });
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth), "page width at 200% root text size").toBeLessThanOrEqual(320);
});

test("V4 proof preserves native skip and disclosure controls and a linked form error", async ({ page }) => {
  await page.goto("/preview/v4");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Lewati ke konten" });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const field = page.getByRole("textbox", { name: "Nomor identitas karyawan" });
  await expect(field).toHaveAccessibleDescription("Isi nomor identitas sesuai data kepegawaian.");
  await expect(field).toHaveAttribute("aria-invalid", "true");
  const disclosure = page.getByText("Kenapa nomor ini diperlukan?", { exact: true });
  await disclosure.focus();
  await page.keyboard.press("Enter");
  const explanation = page.getByText("Panitia memeriksa kelayakan pendaftaran berdasarkan data karyawan.");
  await expect(explanation).toBeVisible();
  await page.keyboard.press("Space");
  await expect(explanation).toBeHidden();
});
