const html = await fetch("https://poe2db.tw/us/Character_class").then((r) => r.text());
const imgs = [...html.matchAll(/https:\/\/cdn\.poe2db\.tw\/image\/[^"'\s<>]+/gi)].map((m) => m[0]);
const unique = [...new Set(imgs)];
console.log("Total images:", unique.length);
unique
  .filter((u) => /class|character|warrior|sorceress|ranger|monk|mercenary|witch|ascend|splash|load|poster/i.test(u))
  .forEach((u) => console.log(u));
