const classes = ["Warrior", "Sorceress", "Ranger", "Monk", "Mercenary", "Witch"];

for (const cls of classes) {
  const html = await fetch(`https://poe2db.tw/us/${cls}`).then((r) => r.text());
  const imgs = [...html.matchAll(/https:\/\/cdn\.poe2db\.tw\/image\/[^"'\s]+/g)]
    .map((m) => m[0])
    .filter((u) => /warrior|sorceress|ranger|monk|mercenary|witch|class|character|splash|art/i.test(u))
    .slice(0, 8);
  console.log(`\n${cls}:`);
  imgs.forEach((u) => console.log(u));
}
