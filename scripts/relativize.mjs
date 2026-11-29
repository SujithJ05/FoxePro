import fs from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
const attrs = /(href|src|data-video-src|data-src)="\/(?!\/)/g;

function pages(dir, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "samples") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) pages(full, found);
    else if (entry.name.endsWith(".html")) found.push(full);
  }
  return found;
}

for (const file of pages(dist)) {
  const depth = path.relative(dist, file).split(path.sep).length - 1;
  const prefix = depth === 0 ? "./" : "../".repeat(depth);
  const html = fs.readFileSync(file, "utf8").replace(attrs, `$1="${prefix}`);
  fs.writeFileSync(file, html);
}
