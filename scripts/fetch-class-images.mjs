import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const referer = { Referer: "https://poe2db.tw/" };
const jazzarusBase = "https://raw.githubusercontent.com/Jazzarus/game-wheel/main";

const baseClasses = {
  warrior: {
    illustration:
      "https://cdn.poe2db.tw/image/art/2dart/baseclassillustrations/warriorbaseillustration.webp",
    icon: "https://cdn.poe2db.tw/image/art/textures/interface/2d/2dart/uiimages/ingame/charactercreation/classbuttons/4k/classbuttonwarriornormal.webp",
  },
  sorceress: {
    illustration:
      "https://cdn.poe2db.tw/image/art/2dart/baseclassillustrations/sorceressbaseillustration.webp",
    icon: "https://cdn.poe2db.tw/image/art/textures/interface/2d/2dart/uiimages/ingame/charactercreation/classbuttons/4k/classbuttonsorceressnormal.webp",
  },
  ranger: {
    illustration:
      "https://cdn.poe2db.tw/image/art/2dart/baseclassillustrations/rangerbaseillustration.webp",
    icon: "https://cdn.poe2db.tw/image/art/textures/interface/2d/2dart/uiimages/ingame/charactercreation/classbuttons/4k/classbuttonrangernormal.webp",
  },
  monk: {
    illustration:
      "https://cdn.poe2db.tw/image/art/2dart/baseclassillustrations/monkbaseillustration.webp",
    icon: "https://cdn.poe2db.tw/image/art/textures/interface/2d/2dart/uiimages/ingame/charactercreation/classbuttons/4k/classbuttonmonknormal.webp",
  },
  mercenary: {
    illustration:
      "https://cdn.poe2db.tw/image/art/2dart/baseclassillustrations/mercenarybaseillustration.webp",
    icon: "https://cdn.poe2db.tw/image/art/textures/interface/2d/2dart/uiimages/ingame/charactercreation/classbuttons/4k/classbuttonmercenarynormal.webp",
  },
  witch: {
    illustration:
      "https://cdn.poe2db.tw/image/art/2dart/baseclassillustrations/witchbaseillustration.webp",
    icon: "https://cdn.poe2db.tw/image/art/textures/interface/2d/2dart/uiimages/ingame/charactercreation/classbuttons/4k/classbuttonwitchnormal.webp",
  },
  huntress: {
    illustration:
      "https://cdn.poe2db.tw/image/art/2dart/baseclassillustrations/huntressbaseillustration.webp",
    icon: "https://cdn.poe2db.tw/image/art/textures/interface/2d/2dart/uiimages/ingame/charactercreation/classbuttons/4k/classbuttonhuntressnormal.webp",
  },
  druid: {
    illustration:
      "https://cdn.poe2db.tw/image/art/2dart/baseclassillustrations/druidbaseillustration.webp",
    icon: "https://cdn.poe2db.tw/image/art/textures/interface/2d/2dart/uiimages/ingame/charactercreation/classbuttons/4k/classbuttondruidnormal.webp",
  },
  duelist: {
    illustration:
      "https://cdn.poe2db.tw/image/art/2dart/baseclassillustrations/duelistbaseillustration.webp",
    icon: "https://cdn.poe2db.tw/image/art/textures/interface/2d/2dart/uiimages/ingame/charactercreation/classbuttons/4k/classbuttonduelistnormal.webp",
  },
  shadow: {
    illustration:
      "https://cdn.poe2db.tw/image/art/2dart/baseclassillustrations/shadowbaseillustration.webp",
    icon: "https://cdn.poe2db.tw/image/art/textures/interface/2d/2dart/uiimages/ingame/charactercreation/classbuttons/4k/classbuttonshadownormal.webp",
  },
};

const ascendancies = {
  titan: "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/TitanAscendancy.webp",
  warbringer:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/WarbringerAscendancy.webp",
  "smith-of-kitava":
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/SmithOfKitavaAscendancy.webp",
  stormweaver:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/StormcallerAscendancy.webp",
  chronomancer:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/ChronomancerAscendancy.webp",
  "disciple-of-varashta":
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/DiscipleoftheDjinnAscendancy.webp",
  oracle:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/OracleAscendancy.webp",
  deadeye:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/DeadeyeAscendancy.webp",
  pathfinder:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/PathfinderAscendancy.webp",
  amazon:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/AmazonAscendancy.webp",
  invoker:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/InvokerAscendancy.webp",
  "acolyte-of-chayula":
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/AcolyteofChayulaAscendancy.webp",
  "martial-artist": `${jazzarusBase}/images/martial-artist.png`,
  tactician:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/TacticianAscendancy.webp",
  witchhunter:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/WitchhunterAscendancy.webp",
  "gemling-legionnaire":
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/GemlingAscendancy.webp",
  infernalist:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/InfernalistAscendancy.webp",
  "blood-mage":
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/BloodMageAscendancy.webp",
  lich: "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/LichAscendancy.webp",
  ritualist:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/PrimalistAscendancy.webp",
  "spirit-walker":
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/WildspeakerAscendancy.webp",
  "abyssal-lich":
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/LichAbyssalAscendancy.webp",
  shaman:
    "https://cdn.poe2db.tw/image/Art/2DArt/BaseClassIllustrations/ShamanAscendancy.webp",
};

async function download(url, dest) {
  mkdirSync(dirname(dest), { recursive: true });
  if (existsSync(dest)) {
    console.log("skip (exists):", dest);
    return true;
  }

  const headers = url.includes("poe2db.tw") ? referer : {};
  const response = await fetch(url, { headers });

  if (!response.ok) {
    console.error("FAIL", response.status, url);
    return false;
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  writeFileSync(dest, buffer);
  console.log("saved:", dest, `(${buffer.length} bytes)`);
  return true;
}

console.log("=== Base classes ===");
for (const [id, sources] of Object.entries(baseClasses)) {
  await download(sources.illustration, join(root, "images", `${id}.webp`));
  await download(sources.icon, join(root, "portraits", `${id}.webp`));
}

console.log("\n=== Ascendancies ===");
for (const [id, url] of Object.entries(ascendancies)) {
  const ext = url.endsWith(".png") ? "png" : "webp";
  await download(url, join(root, "images", `${id}.${ext}`));
}

console.log("\n=== Jazzarus portraits (ascendancies) ===");
for (const id of Object.keys(ascendancies)) {
  await download(`${jazzarusBase}/portraits/${id}.png`, join(root, "portraits", `${id}.png`));
}

console.log("\nDone.");
