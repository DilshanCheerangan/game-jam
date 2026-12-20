import { chromium, expect } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || "chrome",
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce",
});
const page = await context.newPage();
const errors = [],
  results = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const url = process.env.TEST_URL || "http://localhost:5173/";
async function test(name, fn) {
  try {
    await fn();
    results.push({ name, status: "passed" });
    console.log(`PASS ${name}`);
  } catch (e) {
    results.push({ name, status: "failed", error: e.message });
    console.error(`FAIL ${name}: ${e.message}`);
  }
}
const launch = () =>
  page.getByRole("button", { name: "PLAY THE ADVENTURE" }).click();
await page.goto(url, { waitUntil: "networkidle" });
await test("Game opens as a modal and Escape restores focus", async () => {
  await launch();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".game-canvas")).toBeFocused();
  expect(
    await page.evaluate(() => getComputedStyle(document.body).overflow),
  ).toBe("hidden");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "PLAY THE ADVENTURE" }),
  ).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
    "hidden",
  );
  await launch();
});
await test("Keyboard movement updates the game and stops at the island boundary", async () => {
  const c = page.locator(".game-canvas");
  const before = await c.evaluate((e) => e.toDataURL());
  await c.focus();
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(250);
  await page.keyboard.up("ArrowRight");
  await page.waitForTimeout(100);
  expect(await c.evaluate((e) => e.toDataURL())).not.toBe(before);
  await page.keyboard.down("ArrowLeft");
  await page.waitForTimeout(1600);
  const edge = await c.evaluate((e) => e.toDataURL());
  await page.waitForTimeout(250);
  await page.keyboard.up("ArrowLeft");
  expect(await c.evaluate((e) => e.toDataURL())).toBe(edge);
});
await test("Collision map blocks buildings and pond; paths avoid blocked cells", async () => {
  const result = await page.evaluate(async () => {
    const { canWalk, findRoute } = await import("/src/game/world.ts");
    const route = findRoute({ x: 150, y: 170 }, { x: 310, y: 170 });
    return {
      pond: canWalk(220, 170),
      house: canWalk(120, 80),
      open: canWalk(140, 130),
      route: route.length,
      safe: route.every((p) => canWalk(p.x, p.y)),
      goal: route.at(-1),
    };
  });
  expect(result.pond).toBe(false);
  expect(result.house).toBe(false);
  expect(result.open).toBe(true);
  expect(result.route).toBeGreaterThan(16);
  expect(result.safe).toBe(true);
  expect(result.goal.x).toBeGreaterThan(300);
});
await test("Portal explains its locked state and keeps registration optional", async () => {
  await page.getByRole("button", { name: /Visit the sleeping portal/ }).click();
  await expect(
    page.getByRole("region", { name: "Creation portal conversation" }),
  ).toContainText("You have 0");
  await expect(
    page.getByRole("button", { name: "CREATE YOUR CHARACTER" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Skip game · Demo registration" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "KEEP EXPLORING" }).click();
});
await test("All guides share accurate event details and award unique sparks", async () => {
  const visits = [
    ["Pip’s cottage", "CURIOSITY", "beginners aged 13–19"],
    ["Idea workshop", "IMAGINATION", "Tiny Worlds"],
    ["Team camp", "TEAMWORK", "2–3 participants"],
  ];
  for (let i = 0; i < visits.length; i++) {
    const [name, spark, copy] = visits[i];
    await page
      .getByRole("button", { name: new RegExp("Visit " + name) })
      .click();
    await expect(
      page.getByRole("region", { name: `${name} conversation` }),
    ).toContainText(copy);
    await page.getByRole("button", { name: `TAKE ${spark} SPARK` }).click();
    await expect(page.locator(".game-spark-counter")).toHaveAttribute(
      "aria-label",
      `${i + 1} of 3 sparks collected`,
    );
  }
  await page.getByRole("button", { name: /Visit Pip’s cottage/ }).click();
  await expect(
    page.getByRole("button", { name: /SPARK COLLECTED · CONTINUE/ }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /SPARK COLLECTED · CONTINUE/ })
    .click();
  await expect(page.locator(".game-spark-counter")).toHaveAttribute(
    "aria-label",
    "3 of 3 sparks collected",
  );
});
await test("Completed portal hands off to the existing registration wizard", async () => {
  await page.getByRole("button", { name: /Enter the creation portal/ }).click();
  await page.getByRole("button", { name: "CREATE YOUR CHARACTER" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#register");
  await expect(page.locator(".wizard h3")).toBeFocused();
  await expect(page.locator(".wizard h3")).toHaveText("Choose your character.");
});
await test("Restart resets progress and direct skip reaches registration", async () => {
  await launch();
  await page.getByRole("button", { name: /Visit Pip’s cottage/ }).click();
  await page.getByRole("button", { name: "TAKE CURIOSITY SPARK" }).click();
  await page.getByRole("button", { name: "Restart adventure" }).click();
  await expect(page.locator(".game-spark-counter")).toHaveAttribute(
    "aria-label",
    "0 of 3 sparks collected",
  );
  await expect(page.locator(".game-quest-log li.done")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Skip game · Demo registration" })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#register");
});
await test("Modal focus stays inside the game", async () => {
  await launch();
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() =>
        document
          .querySelector(".adventure-dialog")
          .contains(document.activeElement),
      ),
    ).toBe(true);
  }
  await page.getByRole("button", { name: "Close adventure" }).click();
});
await page.emulateMedia({ reducedMotion: "no-preference" });
await test("Normal-motion navigation walks around obstacles and opens a guide conversation", async () => {
  await launch();
  await page.getByRole("button", { name: /Visit Team camp/ }).click();
  await expect(
    page.getByRole("region", { name: "Team camp conversation" }),
  ).toBeVisible({ timeout: 10000 });
  await page.getByRole("button", { name: "TAKE TEAMWORK SPARK" }).click();
  await page.getByRole("button", { name: /Visit Pip’s cottage/ }).click();
  await expect(
    page.getByRole("region", { name: "Pip’s cottage conversation" }),
  ).toBeVisible({ timeout: 10000 });
  await page.getByRole("button", { name: "Close conversation" }).click();
  await page.getByRole("button", { name: "Restart adventure" }).click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: "screenshots/game-desktop.png" });
  await page.getByRole("button", { name: "Close adventure" }).click();
});
await page.emulateMedia({ reducedMotion: "reduce" });
for (const width of [360, 390, 768, 1024, 1440, 1920])
  await test(`Game fits ${width}px viewport without horizontal overflow`, async () => {
    await page.setViewportSize({ width, height: 844 });
    await launch();
    expect(
      await page
        .locator(".adventure-dialog")
        .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
    ).toBe(true);
    await page.getByRole("button", { name: /Visit Team camp/ }).click();
    const box = await page.locator(".game-dialogue").boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    await expect(
      page.getByRole("button", { name: "TAKE TEAMWORK SPARK" }),
    ).toBeInViewport();
    await page.getByRole("button", { name: "Close adventure" }).click();
  });
await test("Mobile touch controls move the player; mobile quest can be completed", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await launch();
  const c = page.locator(".game-canvas"),
    before = await c.evaluate((e) => e.toDataURL());
  const arrow = page.getByRole("button", { name: "Move right" });
  await arrow.hover();
  await page.mouse.down();
  await page.waitForTimeout(200);
  await page.mouse.up();
  expect(await c.evaluate((e) => e.toDataURL())).not.toBe(before);
  for (const [name, spark] of [
    ["Pip’s cottage", "CURIOSITY"],
    ["Idea workshop", "IMAGINATION"],
    ["Team camp", "TEAMWORK"],
  ]) {
    await page
      .getByRole("button", { name: new RegExp("Visit " + name) })
      .click();
    await page.getByRole("button", { name: `TAKE ${spark} SPARK` }).click();
  }
  await page.getByRole("button", { name: /Enter the creation portal/ }).click();
  await page.getByRole("button", { name: "CREATE YOUR CHARACTER" }).click();
  await expect(page.locator(".wizard h3")).toBeFocused();
  await launch();
  await page.screenshot({ path: "screenshots/game-mobile.png" });
  await page.getByRole("button", { name: "Close adventure" }).click();
});
await test("No game console errors or personal-data persistence", async () => {
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});
await browser.close();
await writeFile(
  "screenshots/game-test-results.json",
  JSON.stringify(
    { timestamp: new Date().toISOString(), results, errors },
    null,
    2,
  ),
);
console.log(
  `${results.filter((r) => r.status === "passed").length}/${results.length} game checks passed`,
);
if (results.some((r) => r.status === "failed")) process.exitCode = 1;
