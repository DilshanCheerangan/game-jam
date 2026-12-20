import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});
page.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
await page.goto("http://localhost:5173/", { waitUntil: "networkidle" });
await page.waitForTimeout(1400);
await page.screenshot({ path: "screenshots/desktop.png" });
for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  await page.setViewportSize({ width, height: 900 });
  console.log(
    JSON.stringify(
      await page.evaluate(() => ({
        width: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        overflow: [...document.querySelectorAll("body *")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.width > 0 &&
              (r.right > innerWidth + 1 || r.left < -1) &&
              getComputedStyle(el).position !== "absolute" &&
              el.tagName !== "CANVAS"
            );
          })
          .slice(0, 8)
          .map((el) => ({ tag: el.tagName, class: el.className })),
      })),
    ),
  );
}
await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://localhost:5173/");
await page.waitForTimeout(1200);
await page.screenshot({ path: "screenshots/mobile.png" });
await browser.close();
