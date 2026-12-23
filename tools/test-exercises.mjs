import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lessons = JSON.parse(readFileSync(join(root, "lessons.json")));
const blood = process.env.BLOOD_BIN || join(homedir(), ".blood/bin/blood");
const env = { ...process.env, BLOOD_NO_VERDICT_CACHE: "1" };
const build = join(root, "build/exercises");
const reports = [];
const fromAt = process.argv.indexOf("--from");
const start = fromAt < 0 ? 0 : lessons.findIndex(lesson => lesson.folder === process.argv[fromAt + 1]);
assert.ok(start >= 0, "No exercise matches --from");
mkdirSync(build, { recursive: true });

function run(command, args, cwd, expected = 0, input) {
  console.log(`$ ${command === blood ? "blood" : command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { cwd, env, encoding: "utf8", input, timeout: 180000, maxBuffer: 16 * 1024 * 1024 });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) throw result.error;
  assert.equal(result.status, expected, `${command} ${args.join(" ")} exited unexpectedly`);
  return result.stdout + result.stderr;
}

const expected = {
  "01-first-program": "18\n", "02-standard-library": "3\n", "03-language": "15\n",
  "05-effects": "24\n", "06-bytes": "0\n", "07-packages": "24\n", "08-concurrency": "165\n",
  "10-ui": "0\n", "11-performance": "5050\n", "12-ffi-wasm": "30\n", "13-style": "2\n",
  "14-naming": "0: [20,30,40] / [40,20,30]\n1: [10,30,40] / [10,40,30]\n2: [10,20,40] / [10,20,40]\n3: [10,20,30] / [10,20,30]\n"
};

for (const lesson of lessons.slice(start)) {
  const folder = lesson.folder;
  const cwd = join(build, folder);
  rmSync(cwd, { recursive: true, force: true });
  cpSync(join(root, "exercises", folder), cwd, { recursive: true, filter: p => !p.split(/[\\/]/).includes(".blood") });
  console.log(`\nEXERCISE ${folder}`);
  if (folder === "04-ownership") {
    const diagnostic = run(blood, ["check"], cwd, 1);
    assert.match(diagnostic, /rejected live_view/);
    assert.match(diagnostic, /cannot mutate or move `values`/);
    reports.push({ folder, result: "expected compiler refusal" });
    continue;
  }
  if (folder === "09-testing") {
    const diagnostic = run(blood, ["test", "-k", "page boundaries", "--engine", "native"], cwd, 1);
    assert.match(diagnostic, /executed=1 passed=0 failed=1 skipped=0 refused=0/);
    assert.match(diagnostic, /0 != 1/);
    reports.push({ folder, result: "expected boundary test failure" });
    continue;
  }
  if (folder !== "15-traps") run(blood, ["test", "--engine", "native"], cwd);
  run(blood, ["check"], cwd);
  run(blood, ["lint"], cwd);
  const binary = join(cwd, ".blood/exercise");
  run(blood, ["build", lesson.namespace + ".main", "-o", binary], cwd);
  if (folder === "15-traps") {
    const diagnostic = run(binary, [], cwd, 101);
    assert.match(diagnostic, /blood trap: bounds_check/);
    assert.match(diagnostic, /index 3 out of bounds for len 3/);
    reports.push({ folder, result: "expected indexing trap, exit 101" });
    continue;
  }
  if (lesson.topic === "terminal") {
    const output = run(binary, [], cwd, 0, "set 42\nset nope\nset 4294967296\n+\nquit\n");
    assert.equal(output, "Type +, reset, or quit, then press Enter.\nCount: 42\nCount: 42\nCount: 42\nCount: 43\n");
  } else {
    assert.equal(run(binary, [], cwd), expected[folder]);
  }
  if (lesson.topic === "ffi") {
    const suffix = process.platform === "darwin" ? "dylib" : "so";
    const lib = ".blood/liblesson." + suffix;
    run(blood, ["build", lesson.namespace, "--emit", "cdylib", "-o", lib], cwd);
    const origin = process.platform === "darwin" ? "@loader_path" : "$ORIGIN";
    run(process.env.BLOOD_CC || "clang", ["host.c", lib, "-Wl,-rpath," + origin, "-o", ".blood/c-host"], cwd);
    assert.equal(run(join(cwd, ".blood/c-host"), [], cwd), "30\n");
    // Reuse the exact compiler and linker chosen by the main Wasm build.
    const toolchain = JSON.parse(readFileSync(join(root, "build/toolchain.json")));
    const wasm = join(cwd, ".blood/exercise.wasm");
    const result = spawnSync(blood, ["build", lesson.namespace, "--target", "wasm32-unknown-unknown", "--emit", "cdylib", "-o", wasm], {
      cwd, env: { ...env, BLOOD_CC: toolchain.cc, BLOOD_WASM_LD: toolchain.linker }, encoding: "utf8"
    });
    assert.equal(result.status, 0, result.stderr);
    const { instance } = await WebAssembly.instantiate(readFileSync(wasm), {});
    instance.exports.__wasm_call_ctors?.();
    assert.equal(instance.exports.lesson(7), 30);
    assert.equal(instance.exports.lesson(0), 2);
  }
  if (lesson.topic === "perf") run(blood, ["bench", "-k", "sum", "--samples", "5"], cwd);
  reports.push({ folder, result: "Blood tests, check, lint, build and executable passed" });
}

// Exercise the remaining commands taught in the chapters on working originals.
for (const lesson of lessons) {
  const cwd = join(root, lesson.folder);
  run(blood, ["guide", lesson.topic === "terminal" ? "ui" : lesson.topic], cwd);
  if (lesson.topic !== "terminal") {
    const result = spawnSync(blood, ["run"], { cwd, env, encoding: "utf8", timeout: 180000 });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, readFileSync(join(cwd, "native-output.txt"), "utf8"));
  }
}
const testDir = join(root, "09-testing");
const terminal = join(root, "build/10-ui-terminal-app");
const prompt = "Type +, reset, or quit, then press Enter.\n";
for (const [input, expectedOutput] of [
  ["", prompt],
  ["quit\n+\n", prompt],
  ["unknown\n\n+\r\nquit\n", prompt + "Count: 0\nCount: 0\nCount: 1\n"],
  ["x".repeat(131072) + "\n+\nquit\n", prompt + "Count: 0\nCount: 1\n"]
]) {
  assert.equal(run(terminal, [], join(root, "10-ui/terminal-app"), 0, input), expectedOutput);
}
run(blood, ["test", "-k", "generated row counts", "--seeds", "32", "--engine", "native"], testDir);
run(blood, ["test", "-k", "generated row counts", "--seeds", "32", "--engine", "vm"], testDir);
run(blood, ["bench", "-k", "sum", "--samples", "5"], join(root, "11-performance"));
run(blood, ["profile", "speed.main", "--alloc"], join(root, "11-performance"));
run(blood, ["profile", "speed.main", "--static"], join(root, "11-performance"));
run(blood, ["show", "--docs", "std.num.parse_u64"], join(root, "02-standard-library"));
run(blood, ["map", "--sig", "std.text.*"], join(root, "02-standard-library"));
run(blood, ["--json", "check"], join(root, "15-traps"));
writeFileSync(join(root, "build/exercise-results.json"), JSON.stringify({ platform: process.platform, exercises: reports }, null, 2) + "\n");
console.log(`Passed all ${reports.length} exercises and the extra tutorial commands.`);
