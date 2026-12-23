import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lessons = JSON.parse(readFileSync(join(root, "lessons.json"), "utf8"));
const manifest = JSON.parse(readFileSync(join(root, "wasm-build.json"), "utf8"));
const artifacts = process.argv.includes("--site") ? join(root, "_site") : root;
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
let checks = 0;
for (const lesson of lessons.filter(x => x.wasm !== false)) {
  const path = lesson.folder + "/demo.wasm";
  const bytes = readFileSync(join(artifacts, path));
  const recorded = manifest.modules.find(x => x.path === path);
  assert.ok(recorded, `Missing build record for ${path}`);
  assert.equal(hash(bytes), recorded.sha256, `Changed Wasm bytes: ${path}`);
  for (const source of recorded.sources) {
    assert.equal(hash(readFileSync(join(root, source.path))), source.sha256, `Rebuild after editing ${source.path}`);
  }
  const module = await WebAssembly.compile(bytes);
  assert.deepEqual(WebAssembly.Module.imports(module), [], `Unexpected host imports: ${path}`);
  const instance = await WebAssembly.instantiate(module, {});
  instance.exports.__wasm_call_ctors?.();
  for (const [input, expected] of lesson.cases) {
    assert.equal(instance.exports.lesson(input) >>> 0, expected, `${path}: lesson(${input})`);
    checks++;
  }
  for (const [input, expected] of lesson.alternate || []) {
    assert.equal(instance.exports.alternate(input) >>> 0, expected, `${path}: alternate(${input})`);
    checks++;
  }
  console.log(`PASS ${path}: ${lesson.cases.length + (lesson.alternate?.length || 0)} cases`);
}
assert.equal(manifest.modules.length, lessons.filter(x => x.wasm !== false).length);
console.log(`Passed ${checks} calls across ${manifest.modules.length} compiled Wasm modules.`);
