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
const errors = [];
const requests = [];
const results = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("request", (request) =>
  requests.push({ url: request.url(), method: request.method() }),
);
async function test(name, fn) {
  try {
    await fn();
    results.push({ name, status: "passed" });
    console.log(`PASS ${name}`);
  } catch (error) {
    results.push({ name, status: "failed", error: error.message });
    console.error(`FAIL ${name}: ${error.message}`);
  }
}
const url = process.env.TEST_URL || "http://localhost:5173/";
await page.goto(url, { waitUntil: "networkidle" });
await test("Reduced motion skips boot and disables continuous CSS animation", async () => {
  await expect(page.locator(".boot")).toHaveCount(0);
  expect(
    await page
      .locator(".sprite")
      .first()
      .evaluate((e) => parseFloat(getComputedStyle(e).animationDuration)),
  ).toBeLessThan(0.01);
});
await test("Hidden sparks collect by keyboard, celebrate, and reset", async () => {
  for (let i = 1; i <= 3; i++) {
    const spark = page.getByRole("button", {
      name: `Collect hidden spark ${i}`,
    });
    await spark.focus();
    await page.keyboard.press("Enter");
    await expect(spark).toBeDisabled();
  }
  await expect(page.locator(".spark-status")).toContainText(
    "Little world, big discovery!",
  );
  await page.getByRole("button", { name: "Reset hidden sparks" }).click();
  await expect(page.locator(".spark-status")).toContainText("0/3");
  await expect(
    page.getByRole("button", { name: "Collect hidden spark 1" }),
  ).toBeEnabled();
});
await test("Surprise me changes worlds without moving keyboard focus", async () => {
  const before = await page
    .locator(".world-tabs [aria-selected=true]")
    .textContent();
  const button = page.getByRole("button", { name: "Surprise me" });
  await button.click();
  expect(
    await page.locator(".world-tabs [aria-selected=true]").textContent(),
  ).not.toBe(before);
  await expect(button).toBeFocused();
  await expect(page.locator(".world-outgoing")).toHaveCount(0);
  await page.getByRole("tab", { name: "Enchanted Forest" }).click();
});
await test("Quest adventurer moves to the selected checkpoint", async () => {
  await page.getByRole("button", { name: /Welcome & check-in/ }).click();
  const before = await page
    .locator(".quest-player")
    .evaluate((el) => getComputedStyle(el).transform);
  await page.getByRole("button", { name: /Showcase/ }).click();
  await expect
    .poll(() =>
      page
        .locator(".quest-player")
        .evaluate((el) => getComputedStyle(el).transform),
    )
    .not.toBe(before);
  await page.getByRole("button", { name: /Welcome & check-in/ }).click();
});
await test("All section anchors resolve to existing elements", async () => {
  const broken = await page.evaluate(() =>
    [...document.querySelectorAll('a[href^="#"]')]
      .filter((a) => !document.getElementById(a.getAttribute("href").slice(1)))
      .map((a) => a.textContent),
  );
  expect(broken).toEqual([]);
});
await test("All desktop HUD links navigate and active section updates", async () => {
  for (const id of ["about", "worlds", "programme", "register", "home"]) {
    await page.locator(`.nav a[href="#${id}"]`).click();
    await expect.poll(() => page.evaluate(() => location.hash)).toBe(`#${id}`);
    await expect(page.locator(`.nav a[href="#${id}"]`)).toHaveAttribute(
      "aria-current",
      "location",
    );
  }
});
await test("Both hero CTAs scroll to their intended sections", async () => {
  await page
    .getByRole("link", { name: "START YOUR QUEST", exact: true })
    .click();
  await expect
    .poll(() =>
      page.evaluate(
        () => document.getElementById("register").getBoundingClientRect().top,
      ),
    )
    .toBeLessThan(160);
  await page.locator('.nav a[href="#home"]').click();
  await page.getByRole("link", { name: "EXPLORE THE WORLD" }).click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#about");
});
await test("NPC dialogue continues, skips, and restarts", async () => {
  await expect(page.locator(".dialogue-box .sr-only")).toContainText(
    "Ready to build your own game",
  );
  await page
    .locator(".dialogue-box")
    .getByRole("button", { name: "Continue" })
    .click();
  await expect(page.locator(".dialogue-box .sr-only")).toContainText(
    "sprint",
  );
  await page.getByRole("button", { name: "Skip dialogue" }).click();
  await expect(page.locator(".dialogue-box .sr-only")).toContainText(
    "Keep the scope tiny",
  );
  await page.getByRole("button", { name: "Again" }).click();
  await expect(page.locator(".dialogue-box .sr-only")).toContainText(
    "Ready to build your own game",
  );
});
await test("All four worlds update artwork and descriptive panels", async () => {
  const snapshots = [];
  for (const name of [
    "Enchanted Forest",
    "Cosmic Frontier",
    "Ocean Kingdom",
    "Micro Metropolis",
  ]) {
    await page.getByRole("tab", { name }).click();
    await expect(page.getByRole("tabpanel")).toContainText(name);
    await expect(page.getByRole("tab", { name })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    snapshots.push(
      await page
        .locator(".world-art .landscape")
        .evaluate((canvas) => canvas.toDataURL()),
    );
  }
  expect(new Set(snapshots).size).toBe(4);
});
await test("World tabs support arrow, Home, and End keyboard navigation", async () => {
  await page.getByRole("tab", { name: "Micro Metropolis" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("tab", { name: "Enchanted Forest" }),
  ).toBeFocused();
  await page.keyboard.press("End");
  await expect(
    page.getByRole("tab", { name: "Micro Metropolis" }),
  ).toBeFocused();
  await page.keyboard.press("Home");
  await expect(
    page.getByRole("tab", { name: "Enchanted Forest" }),
  ).toBeFocused();
});
await test("Every quest checkpoint updates accessible details", async () => {
  for (const name of [
    "Welcome & check-in",
    "Team formation",
    "Theme briefing",
    "Game building",
    "Showcase",
  ]) {
    await page
      .getByRole("button", { name: new RegExp(name.replace("&", "&")) })
      .click();
    await expect(page.locator("#quest-detail h3")).toHaveText(name);
  }
  await page.getByRole("button", { name: "Next checkpoint" }).click();
  await expect(page.locator("#quest-detail h3")).toHaveText(
    "Welcome & check-in",
  );
});
const wizard = page.locator(".wizard");
const next = () =>
  wizard.getByRole("button", { name: "CONTINUE", exact: true }).click();
await test("Character selection and next stage keyboard focus", async () => {
  await page.getByRole("radio", { name: /The Artist/ }).check();
  await next();
  await expect(page.locator("#field-name")).toBeVisible();
  await expect(
    wizard.getByRole("heading", { name: "Tell us about your player." }),
  ).toBeFocused();
});
await test("Required fields validate inline and focus the first error", async () => {
  await next();
  await expect(page.locator("#error-name")).toBeVisible();
  await expect(page.locator("#error-age")).toBeVisible();
  await expect(page.locator("#error-experience")).toBeVisible();
  await expect(page.locator("#field-name")).toBeFocused();
});
await test("Age rejects values below 13, above 19, and fractional ages", async () => {
  await page.locator("#field-name").fill("Alex Pixel");
  await page.locator("#field-experience").selectOption("First adventure");
  for (const age of ["12", "20", "15.5"]) {
    await page.locator("#field-age").fill(age);
    await next();
    await expect(page.locator("#error-age")).toHaveText(
      "Players must be aged 13–19.",
    );
  }
  await page.locator("#field-age").fill("16");
});
await test("Optional email rejects malformed values", async () => {
  await page.locator("#field-email").fill("not-an-email");
  await next();
  await expect(page.locator("#error-email")).toBeVisible();
  await page.locator("#field-email").fill("alex@example.com");
  await next();
  await expect(
    wizard.getByRole("heading", { name: "Assemble your squad." }),
  ).toBeVisible();
});
await test("Back preserves profile and chosen character", async () => {
  await wizard.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.locator("#field-name")).toHaveValue("Alex Pixel");
  await expect(page.locator("#field-age")).toHaveValue("16");
  await wizard.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("radio", { name: /The Artist/ })).toBeChecked();
  await next();
  await next();
});
await test("Conditional team fields and required team-name validation", async () => {
  await expect(page.locator("#field-teamName")).toHaveCount(0);
  await page.getByRole("radio", { name: /Joining with a team/ }).check();
  await expect(page.locator("#field-teamName")).toBeVisible();
  await next();
  await expect(page.locator("#error-teamName")).toBeVisible();
  await page.locator("#field-teamName").fill("Pixel Pals");
  await page.locator("#field-teamSize").selectOption("3");
  await next();
  await expect(wizard.locator(".review-list")).toContainText(
    "Pixel Pals · 3 participants",
  );
  await expect(wizard.locator(".review-list")).toContainText("The Artist");
});
await test("Review, completion, and reset work without data transmission", async () => {
  const before = requests.length;
  await wizard.getByRole("button", { name: "COMPLETE DEMO" }).click();
  await expect(
    wizard.getByRole("heading", { name: "QUEST ACCEPTED" }),
  ).toBeVisible();
  await expect(wizard).toContainText("No real registration has been submitted");
  expect(requests.slice(before).filter((r) => r.method !== "GET")).toEqual([]);
  const storage = await page.evaluate(() => ({
    local: { ...localStorage },
    session: { ...sessionStorage },
  }));
  expect(JSON.stringify(storage)).not.toContain("Alex");
  expect(JSON.stringify(storage)).not.toContain("example.com");
  await wizard.getByRole("button", { name: "START AGAIN" }).click();
  await next();
  await expect(page.locator("#field-name")).toHaveValue("");
  await expect(page.locator("#field-email")).toHaveValue("");
});
await test("Solo path accepts minimum age and an omitted email or character", async () => {
  await page.locator("#field-name").fill("River Leaf");
  await page.locator("#field-age").fill("13");
  await page.locator("#field-experience").selectOption("Tried a little");
  await next();
  await expect(page.getByRole("radio", { name: /Joining solo/ })).toBeChecked();
  await next();
  await expect(wizard.locator(".review-list")).toContainText("Still exploring");
  await expect(wizard.locator(".review-list")).toContainText("Not provided");
  await expect(wizard.locator(".review-list")).toContainText("Joining solo");
  await wizard.getByRole("button", { name: "COMPLETE DEMO" }).click();
  await expect(
    wizard.getByRole("heading", { name: "QUEST ACCEPTED" }),
  ).toBeVisible();
  await wizard.getByRole("button", { name: "START AGAIN" }).click();
});
await test("FAQ accordions open and close with keyboard", async () => {
  const summary = page.locator(".faq-list summary").first();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".faq-list details").first()).toHaveAttribute(
    "open",
    "",
  );
  await page.keyboard.press("Enter");
  await expect(page.locator(".faq-list details").first()).not.toHaveAttribute(
    "open",
    "",
  );
  for (const item of await page.locator(".faq-list summary").all()) {
    await item.click();
    await expect(item.locator("..")).toHaveAttribute("open", "");
    await item.click();
  }
});
await test("Footer section links and return-to-spawn work", async () => {
  for (const link of await page.locator(".footer-legal nav a").all()) {
    const href = await link.getAttribute("href");
    await link.click();
    await expect.poll(() => page.evaluate(() => location.hash)).toBe(href);
  }
  await page.getByRole("link", { name: "RETURN TO SPAWN" }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(10);
});
await test("Mobile menu toggles, Escape returns focus, and links close the menu", async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.getByRole("button", { name: "Open navigation" });
  await toggle.click();
  await expect(
    page.getByRole("button", { name: "Close navigation" }),
  ).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page.locator('.nav a[href="#register"]').click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#register");
});
await test("Mobile registration accepts age 19 and keeps step headings in view", async () => {
  await next();
  await expect(
    wizard.getByRole("heading", { name: "Tell us about your player." }),
  ).toBeInViewport();
  await page.locator("#field-name").fill("Nova Fern");
  await page.locator("#field-age").fill("19");
  await page.locator("#field-experience").selectOption("Built a game before");
  await next();
  await page.getByRole("radio", { name: /Joining with a team/ }).check();
  await page.locator("#field-teamName").fill("Pocket Planet");
  await next();
  await expect(wizard.locator(".review-list")).toContainText(
    "Pocket Planet · 2 participants",
  );
  await wizard.getByRole("button", { name: "COMPLETE DEMO" }).click();
  await expect(
    wizard.getByRole("heading", { name: "QUEST ACCEPTED" }),
  ).toBeInViewport();
  await wizard.getByRole("button", { name: "START AGAIN" }).click();
});
await test("Mobile world selection and vertical quest map remain usable", async () => {
  await page.getByRole("tab", { name: "Ocean Kingdom" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("Ocean Kingdom");
  await page.getByRole("tab", { name: "Enchanted Forest" }).click();
  await page.getByRole("button", { name: /Game building/ }).click();
  await expect(page.locator("#quest-detail h3")).toHaveText("Game building");
  await expect(page.locator(".quest-path")).toBeHidden();
});
for (const width of [360, 390, 768, 1024, 1440, 1920])
  await test(`Responsive layout at ${width}px has no horizontal overflow`, async () => {
    await page.setViewportSize({ width, height: 900 });
    for (const id of [
      "home",
      "about",
      "worlds",
      "inventory",
      "programme",
      "register",
      "faq",
    ]) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
    const overflow = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          "h1,h2,h3,.button,.inventory-slot,.wizard input,.wizard select,.world-tabs button",
        ),
      ]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && (r.left < 0 || r.right > innerWidth);
        })
        .map((el) => el.textContent),
    );
    expect(overflow).toEqual([]);
  });
await test("No browser runtime or console errors", async () =>
  expect(errors).toEqual([]));
await test("All requests are local; profile never enters browser storage", async () => {
  expect(
    requests.filter(
      (r) =>
        !r.url.startsWith(url.replace(/\/$/, "")) && !r.url.startsWith("data:"),
    ),
  ).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});
await context.close();
const visual = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});
const shot = await visual.newPage();
await shot.goto(url, { waitUntil: "networkidle" });
await shot.waitForTimeout(1400);
await shot.screenshot({ path: "screenshots/desktop.png" });
await test("World switching crossfades and cleans up outgoing scenes", async () => {
  await shot.getByRole("tab", { name: "Cosmic Frontier" }).click();
  await expect(shot.locator(".world-outgoing")).toHaveCount(1);
  await expect(shot.locator(".world-outgoing")).toHaveCount(0, {
    timeout: 2000,
  });
  await shot.getByRole("tab", { name: "Ocean Kingdom" }).click();
  await shot.getByRole("tab", { name: "Micro Metropolis" }).click();
  await expect(shot.getByRole("tabpanel")).toContainText("Micro Metropolis");
  await expect(shot.locator(".world-outgoing")).toHaveCount(0, {
    timeout: 2000,
  });
  await shot.getByRole("tab", { name: "Enchanted Forest" }).click();
});
await test("Section bridges animate with natural scrolling", async () => {
  await shot.locator("#home").scrollIntoViewIfNeeded();
  await shot.waitForTimeout(1400);
  const before = await shot
    .locator(".scene-transition")
    .nth(2)
    .locator(".transition-horizon")
    .evaluate((el) => getComputedStyle(el).transform);
  await shot.locator("#inventory").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      shot
        .locator(".scene-transition")
        .nth(2)
        .locator(".transition-horizon")
        .evaluate((el) => getComputedStyle(el).transform),
    )
    .not.toBe(before);
  const y = await shot.evaluate(() => scrollY);
  await shot.mouse.wheel(0, 250);
  await expect.poll(() => shot.evaluate(() => scrollY)).toBeGreaterThan(y);
});

await test("Boot sequence stays skipped within the browsing session", async () => {
  await shot.reload({ waitUntil: "networkidle" });
  await expect(shot.locator(".boot")).toHaveCount(0);
});
for (const id of [
  "about",
  "worlds",
  "inventory",
  "programme",
  "register",
  "faq",
]) {
  await shot.locator(`#${id}`).scrollIntoViewIfNeeded();
  await shot.waitForTimeout(750);
}
await shot.evaluate(() => {
  document.activeElement?.blur();
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo({ top: 0, behavior: "instant" });
});
await expect.poll(() => shot.evaluate(() => scrollY)).toBe(0);
await shot.waitForTimeout(750);
await shot.screenshot({ path: "screenshots/desktop-full.png", fullPage: true });
await shot.setViewportSize({ width: 390, height: 844 });
await shot.goto(url, { waitUntil: "networkidle" });
await shot.waitForTimeout(1200);
await shot.screenshot({ path: "screenshots/mobile.png" });
for (const id of [
  "about",
  "worlds",
  "inventory",
  "programme",
  "register",
  "faq",
]) {
  await shot.locator(`#${id}`).scrollIntoViewIfNeeded();
  await shot.waitForTimeout(700);
}
await shot.evaluate(() => {
  document.activeElement?.blur();
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo({ top: 0, behavior: "instant" });
});
await expect.poll(() => shot.evaluate(() => scrollY)).toBe(0);
await shot.waitForTimeout(750);
await shot.screenshot({ path: "screenshots/mobile-full.png", fullPage: true });
await browser.close();
await writeFile(
  "screenshots/test-results.json",
  JSON.stringify(
    { timestamp: new Date().toISOString(), results, errors },
    null,
    2,
  ),
);
console.log(
  `\n${results.filter((r) => r.status === "passed").length}/${results.length} checks passed`,
);
if (results.some((r) => r.status === "failed")) process.exitCode = 1;
