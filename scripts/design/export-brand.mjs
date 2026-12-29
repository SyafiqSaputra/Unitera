// Run with the local app running, after rendering the poster in Blender.
import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 }, reducedMotion: "reduce", javaScriptEnabled: false,
  });
  page.setDefaultTimeout(15000);
  await page.goto("http://127.0.0.1:3000/");
  await page.evaluate(() => document.fonts.ready);
  const mark = await page.locator(".campaign-nav .v4-brand-lockup svg").evaluate((svg) => {
    const styles = getComputedStyle(svg);
    const copy = svg.cloneNode(true);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.removeAttribute("aria-hidden");
    copy.setAttribute("fill", styles.getPropertyValue("--white").trim());
    const fill = styles.getPropertyValue("--violet").trim();
    copy.insertAdjacentHTML("afterbegin", '<title>UNITERA Union Mark</title><rect width="64" height="64" rx="12" fill="' + fill + '"/>');
    return copy.outerHTML;
  });
  await writeFile("public/brand/union-mark.svg", mark + "\n");
  await page.evaluate(css => {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
  }, `
    .campaign-nav, .campaign-intro-copy > :not(.campaign-intro-art), .campaign-hero-facts,
    main > :not(.campaign-intro), footer { display: none; }
    .campaign-intro-copy { min-height: 630px; }
    .campaign-intro-art { width: 57%; }
    .share-title { display: grid; position: absolute; left: 0; top: 135px; gap: 40px; }
    .share-title .v4-brand-lockup { font-size: 42px; }
    .share-title .v4-brand-lockup svg { color: var(--primary); }
    .share-title p { font: 800 98px/.96 var(--display-v4); letter-spacing: -.05em; }
  `);
  await page.evaluate(() => {
    const title = document.createElement("div");
    title.className = "share-title";
    title.append(document.querySelector(".campaign-nav .v4-brand-lockup").cloneNode(true));
    title.insertAdjacentHTML("beforeend", "<p>Beda divisi,<br>satu tim.</p>");
    document.querySelector(".campaign-poster").append(title);
  });
  await page.screenshot({ path: "public/brand/unitera-share.png" });
  await page.setViewportSize({ width: 180, height: 180 });
  await page.setContent('<body style="margin:0">' + mark.replace('rx="12"', 'rx="0"') + "</body>");
  await page.screenshot({ path: "public/brand/union-apple.png" });
} finally {
  await browser.close();
}
