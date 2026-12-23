import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(root, "_site");
const forbidden = new Set([".blood", ".git", ".venv", "node_modules", "build", "__pycache__"]);
let bytes = 0;
let files = 0;
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    assert.ok(!forbidden.has(entry.name), `Build files must not be published: ${path.slice(site.length + 1)}`);
    assert.ok(!entry.isSymbolicLink(), `Site contains a symbolic link: ${path}`);
    if (entry.isDirectory()) walk(path);
    else { bytes += statSync(path).size; files++; }
  }
}
walk(site);
assert.ok(bytes < 25 * 1024 * 1024, `Site is unexpectedly large: ${(bytes / 1024 / 1024).toFixed(2)} MiB`);
console.log(`Site is clean: ${files} files, ${(bytes / 1024 / 1024).toFixed(2)} MiB; no compiler caches or build folders.`);
