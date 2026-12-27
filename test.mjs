import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
const pages = readdirSync("dist", { recursive: true }).filter((f) =>
  f.endsWith(".html"),
);
for (const file of pages) {
  const html = readFileSync("dist/" + file, "utf8");
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (url.includes(":") || url.startsWith("#")) continue;
    const path = resolve(
      file.startsWith("reader/") ? "dist/reader" : "dist",
      url.split(/[?#]/)[0],
    );
    assert(existsSync(path), file + " " + url);
  }
}
console.log(pages.length, "HTML files checked");
const server = spawn("python3", [
  "-u",
  "-m",
  "http.server",
  "8173",
  "-b",
  "127.0.0.1",
  "-d",
  "dist",
]);
let browser;
try {
  await once(server.stdout, "data");
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  });
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const root = "http://127.0.0.1:8173/";
  await p.goto(root);
  for (const width of [1440, 1100, 1024, 800, 390, 320]) {
    await p.setViewportSize({ width, height: 850 });
    await p.evaluate(() => document.fonts.ready);
    assert(
      await p.evaluate(
        () =>
          document.fonts.check("700 20px Display", "साहित्य") &&
          document.body.scrollWidth <= innerWidth,
      ),
      String(width),
    );
  }
  await p.click("#menu");
  await p.click('nav a[href="./#services"]');
  await p.click("#more");
  assert.equal(await p.locator(".service:visible").count(), 15);
  await p.locator(".service").last().click();
  assert.match(await p.inputValue("select[name=service]"), /PDF/);
  await p.click("#whatsapp");
  assert.equal(await p.locator(".floating .chat:visible").count(), 2);
  await p.keyboard.press("Escape");
  let requests = 0;
  await p.route("https://formsubmit.co/**", (route) =>
    route.fulfill({ json: { success: ++requests === 1 ? "false" : "true" } }),
  );
  async function fill(phone) {
    await p.fill("[name=author]", "चाचणी");
    await p.fill("[name=phone]", phone);
    await p.check("[name=consent]");
    await p.click("form button");
  }
  await fill("123");
  assert.equal(requests, 0);
  await fill("९८७६५४३२१०");
  await p.waitForSelector('output:has-text("पुष्टी")');
  await p.click("form button");
  await p.waitForSelector('output:has-text("यशस्वीरीत्या")');
  await p.locator(".service").last().click();
  await fill("9876543210");
  assert.equal(requests, 2);
  await p.goto(root + "contact/");
  assert(await p.isVisible("form"));
  await p.goto(root + "kapildhara/");
  await p.click("article .btn");
  await p.goto(root + "reader/contents.html");
  await p.locator('a[href="p22.html"]:visible').first().click();
  await p.click("#mark");
  await p.reload();
  assert.match(await p.textContent("#mark"), /जतन केले/);
  assert.deepEqual(errors, []);
  console.log(
    "Responsive layout, navigation, services, WhatsApp, simulated form responses and reader bookmarks passed",
  );
} finally {
  server.kill();
  await browser?.close();
}
