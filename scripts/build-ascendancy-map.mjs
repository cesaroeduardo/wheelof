const ascendancies = [
  "Titan",
  "Warbringer",
  "Smith_of_Kitava",
  "Stormweaver",
  "Chronomancer",
  "Disciple_of_Varashta",
  "Oracle",
  "Deadeye",
  "Pathfinder",
  "Amazon",
  "Invoker",
  "Acolyte_of_Chayula",
  "Martial_Artist",
  "Tactician",
  "Witchhunter",
  "Gemling_Legionnaire",
  "Infernalist",
  "Blood_Mage",
  "Lich",
  "Ritualist",
  "Spirit_Walker",
  "Abyssal_Lich",
  "Shaman",
];

const mapping = {};

for (const name of ascendancies) {
  const html = await fetch(`https://poe2db.tw/us/${name}`).then((r) => r.text());
  const imgs = [...new Set([...html.matchAll(/https:\/\/cdn\.poe2db\.tw\/image\/[^"'\s<>]+/gi)].map((m) => m[0]))];
  const illustration = imgs.find((u) => /BaseClassIllustrations\/.*Ascendancy\.webp/i.test(u));
  const background = imgs.find((u) => /character-classes\/backgrounds\//i.test(u));
  mapping[name] = { illustration, background };
  console.log(`${name}: ${illustration || "NONE"}`);
}

import { writeFileSync } from "node:fs";
writeFileSync("scripts/ascendancy-image-map.json", JSON.stringify(mapping, null, 2));
