import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "To DO (1).xlsx");
const out = path.join(root, "To DO.xlsx");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "todo-strike-"));

execSync(
  `powershell -NoProfile -Command "Copy-Item -LiteralPath '${src.replace(/'/g, "''")}' -Destination '${tmp}/todo.zip'; Expand-Archive -LiteralPath '${tmp}/todo.zip' -DestinationPath '${tmp}/x' -Force"`,
  { stdio: "inherit" },
);

const stylesPath = path.join(tmp, "x/xl/styles.xml");
let styles = fs.readFileSync(stylesPath, "utf8");

const fontsMatch = styles.match(/<fonts count="(\d+)">([\s\S]*?)<\/fonts>/);
if (!fontsMatch) throw new Error("fonts");
const fontCount = Number(fontsMatch[1]);
const strikeFont = `<font><strike/><sz val="10.0"/><color rgb="FF666666"/><name val="Arial"/><scheme val="minor"/></font>`;
styles = styles.replace(fontsMatch[0], `<fonts count="${fontCount + 1}">${fontsMatch[2]}${strikeFont}</fonts>`);

const cellXfsMatch = styles.match(/<cellXfs count="(\d+)">([\s\S]*?)<\/cellXfs>/);
if (!cellXfsMatch) throw new Error("cellXfs");
const xfCount = Number(cellXfsMatch[1]);
const strikeXf = `<xf borderId="0" fillId="5" fontId="${fontCount}" numFmtId="0" xfId="0" applyAlignment="1" applyFill="1" applyFont="1"><alignment horizontal="center" readingOrder="0" shrinkToFit="0" vertical="center" wrapText="1"/></xf>`;
styles = styles.replace(cellXfsMatch[0], `<cellXfs count="${xfCount + 1}">${cellXfsMatch[2]}${strikeXf}</cellXfs>`);
fs.writeFileSync(stylesPath, styles);

const sheetPath = path.join(tmp, "x/xl/worksheets/sheet1.xml");
let sheet = fs.readFileSync(sheetPath, "utf8");

const done = [
  "D2",
  "B3",
  "B4",
  "B5",
  "A6",
  "B6",
  "F6",
  "D7",
  "D8",
  "A9",
  "B9",
  "A10",
  "A12",
  "B12",
  "A13",
  "B13",
  "A14",
  "C14",
  "A15",
  "D15",
  "A16",
  "D16",
  "B17",
  "F17",
  "G17",
  "A18",
  "B18",
  "A19",
  "B19",
];

for (const ref of done) {
  const re = new RegExp(`(<c r="${ref}")([^>]*>)`);
  if (!re.test(sheet)) {
    console.warn("missing", ref);
    continue;
  }
  sheet = sheet.replace(re, (_m, a, b) => {
    const cleaned = b.replace(/\s*s="\d+"/, "");
    return `${a} s="${xfCount}"${cleaned}`;
  });
}
fs.writeFileSync(sheetPath, sheet);

execSync(
  `powershell -NoProfile -Command "Set-Location '${tmp}/x'; if (Test-Path '${tmp}/out.zip') { Remove-Item '${tmp}/out.zip' -Force }; Compress-Archive -Path * -DestinationPath '${tmp}/out.zip' -Force; Copy-Item '${tmp}/out.zip' -Destination '${out.replace(/'/g, "''")}' -Force"`,
  { stdio: "inherit" },
);
console.log("wrote", out);
