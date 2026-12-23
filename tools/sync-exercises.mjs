import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lessons = JSON.parse(readFileSync(join(root, "lessons.json")));
const path = join(root, "exercises/index.md");
let page = readFileSync(path, "utf8").split("<!-- BEGIN SOLUTIONS -->")[0].trimEnd();
page += "\n\n<!-- BEGIN SOLUTIONS -->\n";
for (const lesson of lessons) {
  page += `\n### ${lesson.folder}\n\n`;
  for (const file of ["main.blood", "main_tests.blood", ...(lesson.topic === "ffi" ? ["host.c", "browser.blood"] : []), ...(lesson.topic === "packages" ? ["fare/fare.blood"] : [])]) {
    const source = join(root, "exercises", lesson.folder, file);
    if (!existsSync(source)) continue;
    page += `[${file}](${lesson.folder}/${file})\n\n\`\`\`${file.endsWith(".c") ? "c" : "blood"}\n${readFileSync(source, "utf8").trimEnd()}\n\`\`\`\n\n`;
  }
}
page += "<!-- END SOLUTIONS -->\n";
if (readFileSync(path, "utf8") !== page) writeFileSync(path, page);
