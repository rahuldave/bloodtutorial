import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { accessSync, constants, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const lessons = JSON.parse(readFileSync(join(root, "lessons.json"), "utf8"));
const flags = new Set(process.argv.slice(2));
const native = flags.has("--native");
const sourcesOnly = flags.has("--sources-only");
const oneAt = process.argv.indexOf("--only");
const selected = oneAt < 0 ? lessons : lessons.filter(x => x.folder === process.argv[oneAt + 1]);
if (!selected.length) throw new Error("No lesson matches --only.");

function executable(path) {
  if (!path) return false;
  try { accessSync(path, constants.X_OK); return true; } catch { return false; }
}
function which(name) {
  return (process.env.PATH || "").split(":").map(p => join(p, name)).find(executable);
}
function output(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : "";
}
function run(command, args, cwd, env = process.env) {
  const result = spawnSync(command, args, { cwd, env, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} exited ${result.status}`);
  return result.stdout;
}
function writeChanged(path, value) {
  try { if (readFileSync(path, "utf8") === value) return; } catch {}
  writeFileSync(path, value);
}
function snippet(folder, name, language = "blood") {
  const source = readFileSync(join(root, folder, name), "utf8").trimEnd();
  writeChanged(join(root, folder, `_${name.replaceAll("/", "_").replaceAll(".", "_")}.md`), `\`\`\`${language}\n${source}\n\`\`\`\n`);
}
function syncPage(lesson) {
  const cwd = join(root, lesson.folder);
  const path = join(cwd, "index.md");
  let page = readFileSync(path, "utf8");
  const names = ["main.blood", "main_tests.blood", "package.blood", "native-output.txt"];
  if (lesson.wasm !== false) names.push("browser.blood");
  if (lesson.topic === "packages") names.push("workspace.blood", "fare/fare.blood");
  if (lesson.topic === "ffi") names.push("host.c");
  function region(name) {
    const language = name.endsWith(".blood") ? "blood" : name.endsWith(".c") ? "c" : "text";
    const code = readFileSync(join(cwd, name), "utf8").trimEnd();
    return `<!-- BEGIN SOURCE: ${name} -->\n\`\`\`${language}\n${code}\n\`\`\`\n<!-- END SOURCE: ${name} -->`;
  }
  for (const name of names) {
    const include = name === "native-output.txt" ? "_native_output.md" : "_" + name.replaceAll("/", "_").replaceAll(".", "_") + ".md";
    page = page.replaceAll("{{< include " + include + " >}}", region(name));
  }
  page = page.replace(/<!-- BEGIN SOURCE: ([^\n]+) -->[\s\S]*?<!-- END SOURCE: \1 -->/g, (_match, name) => region(name));
  writeChanged(path, page);
}
function sources(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (entry.name.startsWith(".") || entry.name === "build") return [];
    const file = join(dir, entry.name);
    return entry.isDirectory() ? sources(file) : entry.name.endsWith(".blood") ? [file] : [];
  }).sort();
}
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const blood = process.env.BLOOD_BIN || which("blood") || join(homedir(), ".blood/bin/blood");
if (!executable(blood)) throw new Error("Install Blood 0.0.19 or set BLOOD_BIN to its executable.");
const compiler = output(blood, ["--version"]);
if (!compiler.startsWith("blood 0.0.19 ")) throw new Error(`This tutorial requires Blood 0.0.19; found ${compiler}.`);

let wasmEnv;
if (!sourcesOnly) {
  const clangs = [process.env.BLOOD_CC, which("clang"), "/opt/homebrew/opt/llvm/bin/clang", "/usr/local/opt/llvm/bin/clang", ...[23, 22, 21, 20].map(v => which(`clang-${v}`))];
  const resolveExecutable = p => p && (p.includes("/") ? p : which(p));
  const cc = clangs.map(resolveExecutable).find(p => executable(p)
    && Number(output(p, ["--version"]).match(/clang version (\d+)/)?.[1]) >= 20
    && /wasm32/.test(output(p, ["--print-targets"])));
  const rustc = which("rustc");
  const sysroot = rustc ? output(rustc, ["--print", "sysroot"]) : "";
  const host = rustc ? output(rustc, ["-vV"]).match(/^host: (.+)$/m)?.[1] : "";
  const rustLinker = sysroot && host ? join(sysroot, "lib/rustlib", host, "bin/gcc-ld/wasm-ld") : "";
  const linker = [process.env.BLOOD_WASM_LD, which("wasm-ld"), "/opt/homebrew/opt/lld/bin/wasm-ld", rustLinker].map(resolveExecutable).find(executable);
  if (!cc || !linker) throw new Error("These Wasm examples need LLVM Clang 20+ with the wasm32 target and wasm-ld. See index.md for installation and BLOOD_CC/BLOOD_WASM_LD.");
  wasmEnv = { ...process.env, BLOOD_CC: cc, BLOOD_WASM_LD: linker };
  mkdirSync(join(root, "build"), { recursive: true });
  writeFileSync(join(root, "build/toolchain.json"), JSON.stringify({ cc, linker,
    clangVersion: output(cc, ["--version"]).split("\n")[0],
    linkerVersion: output(linker, ["--version"]).split("\n")[0]
  }, null, 2) + "\n");
}

mkdirSync(join(root, "build"), { recursive: true });
const modules = [];
for (const lesson of selected) {
  const cwd = join(root, lesson.folder);
  console.log(`\n${lesson.folder}`);
  for (const name of ["main.blood", "main_tests.blood", "package.blood"]) snippet(lesson.folder, name);
  if (lesson.wasm !== false) snippet(lesson.folder, "browser.blood");
  if (lesson.topic === "packages") {
    snippet(lesson.folder, "workspace.blood");
    snippet(lesson.folder, "fare/fare.blood");
  }
  if (lesson.topic === "ffi") snippet(lesson.folder, "host.c", "c");
  if (native) {
    run(blood, ["test", "--engine", "native"], cwd, { ...process.env, BLOOD_NO_VERDICT_CACHE: "1" });
    run(blood, ["check"], cwd);
    run(blood, ["lint"], cwd);
    const binary = join(root, "build", lesson.folder.replaceAll("/", "-"));
    run(blood, ["build", lesson.namespace + ".main", "-o", binary], cwd);
    let stdout;
    if (lesson.topic === "terminal") {
      const result = spawnSync(binary, [], { cwd, encoding: "utf8", input: "+\n+\nreset\n+\nquit\n" });
      if (result.status !== 0) throw new Error("Terminal app failed: " + result.stderr);
      stdout = result.stdout;
      const expected = "Type +, reset, or quit, then press Enter.\nCount: 1\nCount: 2\nCount: 0\nCount: 1\n";
      if (stdout !== expected) throw new Error("Terminal app output differs from the scripted session.");
      process.stdout.write(stdout);
    } else {
      stdout = run(binary, [], cwd);
    }
    if (lesson.topic !== "terminal") {
      const example = lesson.cases.find(([input]) => input === lesson.initial);
      if (!example || stdout !== `${example[1]}\n`) throw new Error(`Native output differs from the documented case: ${lesson.folder}`);
    }
    writeChanged(join(cwd, "native-output.txt"), stdout);
    writeChanged(join(cwd, "_native_output.md"), `\`\`\`text\n${stdout.trimEnd()}\n\`\`\`\n`);
    if (lesson.topic === "ffi") {
      const suffix = process.platform === "darwin" ? "dylib" : "so";
      const library = ".blood/liblesson." + suffix;
      run(blood, ["build", lesson.namespace, "--emit", "cdylib", "-o", library], cwd);
      const origin = process.platform === "darwin" ? "@loader_path" : "$ORIGIN";
      run(process.env.BLOOD_CC || which("clang"), ["host.c", library, "-Wl,-rpath," + origin, "-o", ".blood/c-host"], cwd);
      const cOutput = run(join(cwd, ".blood/c-host"), [], cwd);
      if (cOutput !== stdout) throw new Error("C caller differs from the tested native answer.");
    }
  }
  if (!sourcesOnly && lesson.wasm !== false) {
    const temp = join(root, "build", lesson.folder + ".wasm");
    run(blood, ["build", lesson.namespace, "--target", "wasm32-unknown-unknown", "--emit", "cdylib", "-o", temp], cwd, wasmEnv);
    const bytes = readFileSync(temp);
    if (!WebAssembly.validate(bytes)) throw new Error(`Invalid Wasm: ${lesson.folder}`);
    writeFileSync(join(cwd, "demo.wasm"), bytes);
    modules.push({
      path: lesson.folder + "/demo.wasm", bytes: bytes.length, sha256: sha256(bytes),
      sources: sources(cwd).map(p => ({ path: p.slice(root.length + 1), sha256: sha256(readFileSync(p)) }))
    });
  }
  syncPage(lesson);
}
if (!sourcesOnly) {
  let combined = modules;
  if (oneAt >= 0) {
    let previous = [];
    try { previous = JSON.parse(readFileSync(join(root, "wasm-build.json"), "utf8")).modules; } catch {}
    const replaced = new Set(modules.map(x => x.path));
    combined = [...previous.filter(x => !replaced.has(x.path)), ...modules].sort((a, b) => a.path.localeCompare(b.path));
  }
  writeChanged(join(root, "wasm-build.json"), JSON.stringify({ compiler, target: "wasm32-unknown-unknown", modules: combined }, null, 2) + "\n");
}
console.log("\nBuild finished.");
