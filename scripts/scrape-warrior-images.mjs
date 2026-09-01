const html = await fetch("https://poe2db.tw/us/Warrior").then((r) => r.text());
const imgs = [...new Set([...html.matchAll(/https:\/\/cdn\.poe2db\.tw\/image\/[^"'\s<>]+/gi)].map((m) => m[0]))];
console.log("count", imgs.length);
imgs
  .filter((u) => !/minimap|audio|skill|gem|passive|item|map|iconfeature|classbutton|logo|favicon/i.test(u))
  .forEach((u) => console.log(u));
