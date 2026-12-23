import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(root, "_site");
const lessons = JSON.parse(readFileSync(join(root, "lessons.json")));
const remoteAt = process.argv.indexOf("--url");
let server;
let browser;
const failures = [];
let checks = 0;
try {
  let base;
  if (remoteAt >= 0) {
    base = process.argv[remoteAt + 1];
  } else {
    server = createServer((request, response) => {
      try {
        let path = resolve(site, "." + decodeURIComponent(new URL(request.url, "http://localhost").pathname));
        if (path !== site && !path.startsWith(site + sep)) throw new Error("Invalid path");
        if (statSync(path).isDirectory()) path = join(path, "index.html");
        const type = { ".html": "text/html", ".js": "text/javascript", ".wasm": "application/wasm", ".css": "text/css", ".woff2": "font/woff2" }[extname(path)];
        response.writeHead(200, { "Content-Type": type || "application/octet-stream" });
        response.end(readFileSync(path));
      } catch {
        response.writeHead(404);
        response.end("Not found");
      }
    });
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    base = `http://127.0.0.1:${server.address().port}/`;
  }
  const macChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  const executablePath = process.env.BROWSER_EXECUTABLE || (existsSync(macChrome) ? macChrome : undefined);
  browser = await chromium.launch({ executablePath, headless: true });
  const page = await browser.newPage();
  page.on("pageerror", error => failures.push(error.message));
  for (const lesson of lessons.filter(x => x.wasm !== false)) {
    const response = await page.goto(new URL(lesson.folder + "/", base).href);
    assert.equal(response.status(), 200);
    const panel = page.locator(".blood-demo");
    await panel.waitFor({ state: "visible" });
    await page.waitForFunction(() => document.querySelector(".blood-demo")?.dataset.state === "ready");
    const input = panel.locator("input");
    const output = panel.locator("output");
    for (let i = 0; i < lesson.cases.length; i++) {
      const [value, result] = lesson.cases[i];
      await input.fill(String(value));
      await panel.locator('button[type="submit"]').click();
      const expected = lesson.alternate
        ? `remove: ${result}; swap_remove: ${lesson.alternate[i][1]}`
        : String(result);
      assert.equal(await output.innerText(), expected, `${lesson.folder}: input ${value}`);
      assert.equal(await panel.locator("[data-status]").innerText(), "Ran compiled Blood.");
      checks++;
    }
    if (lesson.mode === "counter") {
      await panel.locator("[data-reset]").click();
      assert.equal(await output.innerText(), "0");
      await panel.locator("[data-increment]").click();
      assert.equal(await output.innerText(), "1");
      await panel.locator("[data-reset]").click();
      assert.equal(await output.innerText(), "0");
      checks += 3;
    }
    console.log(`PASS browser controls: ${lesson.folder}`);
  }
  for (const lesson of lessons.filter(x => x.wasm === false)) {
    const response = await page.goto(new URL(lesson.folder + "/", base).href);
    assert.equal(response.status(), 200);
    assert.equal(await page.locator(".blood-demo").count(), 0);
  }
  assert.deepEqual(failures, [], "Browser script errors");
  mkdirSync(join(root, "build"), { recursive: true });
  writeFileSync(join(root, "build/browser-results.json"), JSON.stringify({ browser: browser.version(), target: remoteAt >= 0 ? base : "rendered site", panels: 14, checks, errors: failures }, null, 2) + "\n");
  console.log(`Passed ${checks} browser interactions across all 14 embedded Wasm examples.`);
} finally {
  await browser?.close();
  if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}
