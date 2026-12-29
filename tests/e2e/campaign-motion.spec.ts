import { expect, test } from "@playwright/test";

test("reduced motion leaves the assembly artwork static", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("[data-union-stage]");
  await stage.scrollIntoViewIfNeeded();
  await expect(stage.locator("svg")).toBeVisible();
  await expect(stage).not.toHaveAttribute("data-progress", /.+/);
  await expect(stage.locator("canvas")).toHaveCSS("opacity", "0");
});

test("the vector assembly follows mobile scroll and reverts when motion is reduced", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    Object.defineProperty(window, "WebGL2RenderingContext", { value: undefined, configurable: true });
  });
  await page.goto("/");
  const stage = page.locator("[data-union-stage]");
  const scrollStory = async (fraction: number) => {
    await page.locator("[data-union-story]").evaluate((story, value) => {
      const rect = story.getBoundingClientRect();
      const start = rect.top + scrollY - innerHeight * .78;
      const end = rect.bottom + scrollY - innerHeight * .58;
      scrollTo(0, start + (end - start) * value);
    }, fraction);
  };
  const current = async () => Number(await stage.getAttribute("data-progress") ?? 0);
  await scrollStory(.45);
  await expect.poll(current).toBeGreaterThan(.3);
  expect(await current()).toBeLessThan(.7);
  await expect(stage.locator("canvas")).toHaveCSS("opacity", "0");
  await expect(stage.locator("[data-union-piece]").first()).toHaveAttribute("transform", /translate/);
  const middle = await current();
  await scrollStory(.12);
  await expect.poll(current).toBeLessThan(middle - .10);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(stage.locator("[data-union-piece]").first()).not.toHaveAttribute("transform", /.+/);
  await expect(stage).not.toHaveAttribute("data-progress", /.+/);
});

test("the festival poster follows native scroll and resets on reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const art = page.locator(".play-assembly");
  await expect(page.locator(".campaign-intro")).toHaveCSS("background-color", "rgb(247, 203, 231)");
  await expect(page.locator(".campaign-intro .campaign-cta")).toHaveCSS("color", "rgb(255, 255, 255)");
  await page.evaluate(() => window.scrollTo(0, 340));
  await expect.poll(() => art.evaluate(el => getComputedStyle(el).transform)).not.toBe("none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => art.evaluate(el => (el as HTMLElement).style.transform)).toBe("");
  await expect(page.locator('#misi-maze')).toHaveCSS("color", "rgb(255, 255, 255)");
  for (const key of ["build", "blitz", "strategy"]) {
    await expect(page.locator("#misi-" + key)).toHaveCSS("color", "rgb(36, 36, 58)");
  }
});

test("mission links, controls and keyboard keep the selected artwork and description together", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#misi");
  const links = page.locator(".deck-fan a");
  await expect(links).toHaveCount(4);
  for (const link of await links.all()) {
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "location");
    await expect.poll(() => new URL(page.url()).hash).toBe(await link.getAttribute("href"));
    await expect(page.locator(".campaign-mission[data-active] h3")).toHaveText(await link.innerText());
    await expect(page.locator(".deck-caption:visible")).toHaveCount(1);
    await expect(page.locator(".deck-caption:visible")).toContainText(await link.innerText());
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#misi");
  await page.goto("/#misi-strategy");
  await expect(links.last()).toHaveAttribute("aria-current", "location");
  await page.getByRole("button", { name: "Misi berikutnya" }).click();
  await expect(links.first()).toHaveAttribute("aria-current", "location");
  await links.first().focus();
  await page.keyboard.press("ArrowLeft");
  await expect(links.last()).toBeFocused();
  await expect(links.last()).toHaveAttribute("aria-current", "location");
  await page.getByRole("button", { name: "Misi sebelumnya" }).click();
  await expect(page.locator(".deck-caption:visible")).toContainText("Brain Blitz");
});

test("the festival entrance can be skipped and the moving poster paused", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const opening = page.locator(".festival-opening");
  await expect(opening).toHaveCSS("animation-name", "clear-stage");
  const piece = page.locator(".play-piece").first();
  await expect(piece).toHaveCSS("animation-play-state", "running");
  await page.keyboard.press("Tab");
  await expect(opening).toBeHidden();
  const pause = page.getByRole("button", { name: "Jeda animasi poster" });
  await pause.click();
  await expect(piece).toHaveCSS("animation-play-state", "paused");
  await pause.click();
  await expect(piece).toHaveCSS("animation-play-state", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(opening).toBeHidden();
  await expect(pause).toBeHidden();
  await expect(piece).toHaveCSS("animation-name", "none");
});

test("native scrolling highlights the four missions and reverses the sequence", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const track = page.locator(".festival-deck");
  const stage = track.locator(".deck-stage");
  await expect(stage).toHaveCSS("position", "sticky");
  await expect(page.locator("[data-intro-played]")).toHaveCount(1);
  for (const [position, name] of [[.07, "Mind Maze"], [.37, "Build Lab"], [.62, "Brain Blitz"], [.87, "Strategy Room"], [.39, "Build Lab"]] as const) {
    await track.evaluate((element, progress) => {
      const stage = element.querySelector<HTMLElement>(".deck-stage")!;
      const start = element.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top);
      window.scrollTo({ top: start + (element.clientHeight - stage.offsetHeight) * progress, behavior: "instant" });
    }, position);
    await expect(stage.locator(".deck-card[data-active] h3")).toHaveText(name);
    await expect(stage.locator(".deck-caption[data-active]")).toContainText(name);
    const bounds = await stage.locator(".deck-card[data-active]").boundingBox();
    expect(bounds!.y).toBeGreaterThan(50);
  }
});
