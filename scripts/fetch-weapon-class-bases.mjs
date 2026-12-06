const WEAPON_CLASS_BASES = {
  bow: "Heavy_Bow",
  crossbow: "Tense_Crossbow",
  dagger: "Glass_Shank",
  "mace-one-hand": "Flanged_Mace",
  "mace-two-hand": "Giant_Maul",
  quarterstaff: "Long_Quarterstaff",
  sceptre: "Omen_Sceptre",
  spear: "Hunting_Spear",
  staff: "Chiming_Staff",
  "sword-one-hand": "Shortsword",
  "sword-two-hand": "Ultra_Greatsword",
  trap: "Clay_Trap",
  talisman: "Lumbering_Talisman",
  wand: "Attuned_Wand",
};

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = join(rootDir, "images", "weapon-bases");
const manifestPath = join(rootDir, "data", "weapon-class-bases.json");

async function resolveIconUrl(slug) {
  const response = await fetch(`https://poe2db.tw/us/${slug}`, {
    headers: { "User-Agent": "wheelof-dev/1.0" },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${slug}: ${response.status}`);
  }

  const html = await response.text();
  const artMatch = html.match(/Art\/2DItems\/(?:Weapons|Offhand)\/[^"'<\s]+\.(?:webp|png)/);

  if (!artMatch) {
    throw new Error(`No icon path found for ${slug}`);
  }

  return `https://cdn.poe2db.tw/image/${artMatch[0]}`;
}

async function main() {
  mkdirSync(outputDir, { recursive: true });

  const manifest = {};

  for (const [id, slug] of Object.entries(WEAPON_CLASS_BASES)) {
    const sourceUrl = await resolveIconUrl(slug);
    const imageResponse = await fetch(sourceUrl, {
      headers: {
        "User-Agent": "wheelof-dev/1.0",
        Referer: "https://poe2db.tw/",
      },
    });

    if (!imageResponse.ok) {
      throw new Error(`Failed to download ${id} icon: ${imageResponse.status}`);
    }

    const buffer = Buffer.from(await imageResponse.arrayBuffer());
    const wheelImage = `images/weapon-bases/${id}.webp`;
    writeFileSync(join(rootDir, wheelImage), buffer);

    manifest[id] = {
      baseType: slug.replace(/_/g, " "),
      wheelImage,
      sourceUrl,
    };

    console.log(`Saved ${wheelImage} from ${slug}`);
  }

  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(`Wrote manifest to ${manifestPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
