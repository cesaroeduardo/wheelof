const names = ["Titan", "Stormweaver", "Deadeye", "Invoker", "Infernalist"];
for (const name of names) {
  const html = await fetch(`https://poe2db.tw/us/${name}`).then((r) => r.text());
  const imgs = [...new Set([...html.matchAll(/https:\/\/cdn\.poe2db\.tw\/image\/[^"'\s<>]+/gi)].map((m) => m[0]))];
  const relevant = imgs.filter((u) =>
    /illustration|ascendancy|character-classes|baseclass|backgrounds/i.test(u)
  );
  console.log(`\n${name}:`);
  relevant.forEach((u) => console.log(u));
}
