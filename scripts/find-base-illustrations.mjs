const classes = [
  "warrior",
  "sorceress",
  "ranger",
  "monk",
  "mercenary",
  "witch",
];

for (const cls of classes) {
  const html = await fetch(`https://poe2db.tw/us/${cls.charAt(0).toUpperCase() + cls.slice(1)}`).then((r) => r.text());
  const imgs = [...new Set([...html.matchAll(/https:\/\/cdn\.poe2db\.tw\/image\/[^"'\s<>]+/gi)].map((m) => m[0]))];
  const relevant = imgs.filter((u) =>
    /baseclassillustrations|character-classes\/backgrounds|ascendancy|illustration/i.test(u)
  );
  console.log(`\n${cls}:`);
  relevant.forEach((u) => console.log(u));
}
