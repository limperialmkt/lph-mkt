import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

// Google Fonts sometimes returns extensionless /l/font?kit= URLs. Next 15.5
// reads the file extension with a regex and crashes when that match is null.
const file = "node_modules/next/dist/compiled/@next/font/dist/google/loader.js";
const needle = "const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];";
const fixed = `const pathname = String(googleFontFileUrl).split(/[?#]/, 1)[0];
            const ext = (/\\.(woff|woff2|eot|ttf|otf)$/.exec(pathname) || [null, "woff2"])[1];`;

if (!existsSync(file)) process.exit(0);
const source = await readFile(file, "utf8");
if (source.includes("String(googleFontFileUrl).split(/[?#]/, 1)[0]")) process.exit(0);
if (!source.includes(needle)) {
  console.warn("patch-next-font: loader shape changed; left it unchanged");
  process.exit(0);
}
await writeFile(file, source.replace(needle, fixed));
console.log("patch-next-font: applied");
