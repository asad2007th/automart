import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] ?? "playwright-core");
const base = process.env.AUTOMART_TEST_URL ?? "http://127.0.0.1:3218";
assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname), "Use the isolated local test server.");
assert.ok(process.env.AUTOMART_TEST_ADMIN_PASSWORD && process.env.AUTOMART_TEST_USER_PASSWORD, "Set the two local seed passwords in the test process.");
const browserOptions = {
  executablePath: process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
};
(async () => {
  const browser = await chromium.launch(browserOptions);
  try {
    const errors = [];
    const account = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await account.newPage(); page.setDefaultTimeout(10000);
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(base + "/cars");
    await page.getByRole("navigation", { name: "Car pages" }).getByText("Page 1 of 3", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page.getByRole("navigation", { name: "Car pages" }).getByText("Page 2 of 3", { exact: true }).waitFor();
    await page.getByLabel("Search cars").fill("Toyota");
    await page.waitForFunction(() => [...document.querySelectorAll("article h3")].every((heading) => heading.textContent.includes("Toyota")) && document.querySelectorAll("article h3").length > 0);
    await page.getByLabel("Category").selectOption({ label: "SUV" });
    await page.waitForFunction(() => document.querySelectorAll("article").length === 1);
    await page.getByRole("link", { name: "View Details" }).first().click();
    await page.getByRole("heading", { name: "Toyota Fortuner", exact: true }).waitFor();
    const notFound = await page.goto(base + "/cars/not-a-car");
    assert.equal(notFound.status(), 404);
    console.log("Desktop search, category filter, pagination, details, and 404 passed");

    await page.goto(base + "/dashboard");
    await page.waitForURL(/\/login\?callbackUrl=/);
    await page.getByLabel("Email").fill("user@automart.com");
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.getByRole("alert").getByText("Incorrect email or password.").waitFor();
    await page.getByLabel("Email").fill("user@automart.com");
    await page.getByLabel("Password").fill(process.env.AUTOMART_TEST_USER_PASSWORD);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(base + "/dashboard");
    await page.getByRole("heading", { name: "Welcome, Demo User" }).waitFor();
    await page.goto(base + "/cars");
    const heart = page.getByRole("button", { name: "Toggle favourite" }).first();
    await heart.click();
    await page.waitForFunction(() => document.querySelector('[aria-label="Toggle favourite"]')?.getAttribute("aria-pressed") === "true");
    await page.goto(base + "/favourites");
    await page.getByText("You have saved 1 favourite car(s).").waitFor();
    await page.reload();
    await page.getByText("You have saved 1 favourite car(s).").waitFor();
    await page.getByRole("button", { name: "Toggle favourite" }).click();
    await page.getByRole("heading", { name: "No favourites yet" }).waitFor();
    await page.goto(base + "/dashboard");
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await page.waitForURL(base + "/");
    console.log("Login feedback, callback, favourite persistence, removal and logout passed");

    const admin = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    admin.on("pageerror", (error) => errors.push(error.message));
    await admin.goto(base + "/admin");
    await admin.getByLabel("Email").fill("admin@automart.com");
    await admin.getByLabel("Password").fill(process.env.AUTOMART_TEST_ADMIN_PASSWORD);
    await admin.getByRole("button", { name: "Sign in", exact: true }).click();
    await admin.getByRole("heading", { name: "Admin dashboard" }).waitFor();
    await admin.getByRole("link", { name: "Add car", exact: true }).click();
    const marker = "Browser test " + crypto.randomUUID();
    for (const [name, value] of Object.entries({ Title: marker, Make: "Test", Model: "Temporary", Year: "2024", "Price (PKR)": "1500000", "Mileage (km)": "0", Description: "Temporary browser integration test listing" })) {
      await admin.getByLabel(name, { exact: true }).fill(value);
    }
    await admin.getByRole("button", { name: "Save car" }).click();
    await admin.getByRole("heading", { name: "Admin dashboard" }).waitFor();
    await admin.locator("div").filter({ has: admin.getByText(marker + " · AVAILABLE", { exact: true }) }).getByRole("link", { name: "Edit car" }).last().click();
    await admin.getByLabel("Price (PKR)").fill("1600000");
    await admin.getByRole("button", { name: "Save car" }).click();
    await admin.getByRole("heading", { name: "Admin dashboard" }).waitFor();
    await admin.locator("div").filter({ has: admin.getByText(marker + " · AVAILABLE", { exact: true }) }).getByRole("link", { name: "Edit car" }).last().click();
    assert.equal(await admin.getByLabel("Price (PKR)").inputValue(), "1600000");
    admin.once("dialog", (dialog) => dialog.accept());
    await admin.getByRole("button", { name: "Delete car" }).click();
    await admin.getByRole("heading", { name: "Admin dashboard" }).waitFor();
    assert.equal(await admin.getByText(marker + " · AVAILABLE", { exact: true }).count(), 0);
    console.log("Admin car creation, update, and confirmed deletion passed");

    for (const width of [375, 768]) {
      const small = await browser.newPage({ viewport: { width, height: 900 } });
      small.on("pageerror", (error) => errors.push(error.message));
      await small.goto(base);
      assert.ok(await small.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      if (width === 375) {
        await small.getByRole("button", { name: "Toggle navigation menu" }).click();
        await small.getByRole("navigation").first().getByRole("button", { name: "Toggle navigation menu" }).waitFor();
        await small.locator(".mobile-menu").getByRole("link", { name: "Cars", exact: true }).click();
        await small.waitForURL(base + "/cars");
      } else {
        await small.getByRole("navigation").first().getByRole("link", { name: "Cars", exact: true }).click();
      }
      assert.ok(await small.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      console.log("Responsive layout and navigation passed at " + width + "px");
      await small.close();
    }
    assert.deepEqual(errors, []);
    console.log("No uncaught browser JavaScript errors");
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
