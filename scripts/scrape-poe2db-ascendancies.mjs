const ascendancies = [
  "titan",
  "warbringer",
  "smith-of-kitava",
  "stormweaver",
  "chronomancer",
  "disciple-of-varashta",
  "oracle",
  "deadeye",
  "pathfinder",
  "amazon",
  "invoker",
  "acolyte-of-chayula",
  "martial-artist",
  "tactician",
  "witchhunter",
  "gemling-legionnaire",
  "infernalist",
  "blood-mage",
  "lich",
  "ritualist",
  "spirit-walker",
  "abyssal-lich",
  "shaman",
];

for (const name of ascendancies.slice(0, 5)) {
  const slug = name
    .split("-")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join("_");
  const url = `https://poe2db.tw/us/${encodeURIComponent(name.replace(/-/g, "_"))}`;
  const html = await fetch(url).then((r) => r.text()).catch(() => "");
  const imgs = [...html.matchAll(/https:\/\/cdn\.poe2db\.tw\/image\/[^"'\s<>]+/gi)]
    .map((m) => m[0])
    .filter((u) => /ascend|class|character|splash|art|button|portrait/i.test(u));
  console.log(`\n${name} (${url}):`);
  [...new Set(imgs)].slice(0, 6).forEach((u) => console.log(u));
}
