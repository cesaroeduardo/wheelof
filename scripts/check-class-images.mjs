import { existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "data/character-classes.json"), "utf8"));

const refs = new Set();
for (const bc of data.baseClasses) {
  refs.add(bc.icon);
  refs.add(bc.wheelImage);
  if (bc.finalArtwork) refs.add(bc.finalArtwork);
  for (const a of bc.ascendancies) {
    refs.add(a.icon);
    refs.add(a.wheelImage);
    refs.add(a.finalArtwork);
  }
}

console.log("=== IMAGES ON DISK ===");
for (const dir of ["images", "portraits"]) {
  const p = join(root, dir);
  if (existsSync(p)) {
    console.log(`\n${dir}/:`);
    console.log(readdirSync(p).sort().join("\n"));
  } else {
    console.log(`\n${dir}/: MISSING`);
  }
}

console.log("\n=== MISSING REFS ===");
for (const ref of [...refs].sort()) {
  if (!existsSync(join(root, ref))) console.log("MISSING:", ref);
}
