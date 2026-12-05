import fs from "node:fs";
import path from "node:path";
import { parse, compileScript, compileTemplate } from "vue/compiler-sfc";

const root = path.resolve("src");
const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".vue")) files.push(full);
  }
})(root);

let failed = 0;
for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  try {
    const { descriptor, errors } = parse(source, { filename: file });
    if (errors.length) throw new Error(errors.map((e) => e.message).join("; "));
    const id = Buffer.from(path.relative(root, file)).toString("hex").slice(0, 8);
    if (descriptor.script || descriptor.scriptSetup) compileScript(descriptor, { id });
    if (descriptor.template) {
      const res = compileTemplate({ source: descriptor.template.content, filename: file, id });
      if (res.errors.length) throw new Error(res.errors.map((e) => e.message || String(e)).join("; "));
    }
    console.log("OK   " + path.relative(root, file));
  } catch (error) {
    failed += 1;
    console.log("FAIL " + path.relative(root, file) + " :: " + error.message);
  }
}
console.log(`checked=${files.length} failed=${failed}`);
process.exit(failed ? 1 : 0);
