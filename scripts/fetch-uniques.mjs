import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, "..");
const outputPath = join(rootDir, "data", "unique-weapons.json");
const weaponClassBasesPath = join(rootDir, "data", "weapon-class-bases.json");
const uniqueIconsDir = join(rootDir, "images", "uniques");

const POE2_API = "https://poe.ninja/poe2/api";
const DEFAULT_LEAGUE = process.argv[2] || "Runes of Aldur";

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function leagueSlug(league) {
  return league.toLowerCase().replace(/\s+/g, "");
}

function buildNinjaUrl(league, detailsId) {
  return `https://poe.ninja/poe2/economy/${leagueSlug(league)}/unique-weapons/${detailsId}`;
}

function cleanModText(text) {
  if (!text) {
    return "";
  }

  return text
    .replace(/\[([^|\]]+)\|([^\]]+)\]/g, "$2")
    .replace(/\[([^\]]+)\]/g, "$1")
    .replace(/\r\n/g, "\n")
    .trim();
}

function extractModifiers(modifiers = []) {
  return modifiers
    .filter((modifier) => modifier?.text && !modifier.optional)
    .map((modifier) => cleanModText(modifier.text));
}

async function fetchJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

async function downloadIcon(url, detailsId) {
  if (!url || !detailsId) {
    return url;
  }

  const extension = extname(new URL(url).pathname) || ".png";
  const localPath = join(uniqueIconsDir, `${detailsId}${extension}`);
  const publicPath = `images/uniques/${detailsId}${extension}`.replace(/\\/g, "/");

  mkdirSync(uniqueIconsDir, { recursive: true });

  if (existsSync(localPath)) {
    return publicPath;
  }

  const response = await fetch(url);

  if (!response.ok) {
    console.warn(`Could not download icon for ${detailsId}: ${response.status}`);
    return url;
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  writeFileSync(localPath, buffer);
  console.log(`saved icon: ${publicPath}`);

  return publicPath;
}

async function resolveLeague() {
  const leagues = await fetchJson(`${POE2_API}/economy/leagues`);
  const match = leagues.find((entry) => entry.id === DEFAULT_LEAGUE || entry.name === DEFAULT_LEAGUE);

  if (!match) {
    const fallback = leagues.find((entry) => !entry.id.startsWith("HC")) || leagues[0];
    console.warn(`League "${DEFAULT_LEAGUE}" not found. Using "${fallback.name}".`);
    return fallback.name;
  }

  return match.name;
}

function dedupeWeapons(lines, league) {
  const seen = new Set();
  const weapons = [];

  for (const line of lines) {
    const key = line.name.trim().toLowerCase();

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);

    weapons.push({
      name: line.name,
      baseType: line.baseType,
      icon: line.icon,
      detailsId: line.detailsId,
      category: line.category,
      ninjaUrl: buildNinjaUrl(league, line.detailsId),
      flavourText: cleanModText(line.flavourText),
      implicitMods: extractModifiers(line.implicitModifiers),
      explicitMods: extractModifiers(line.explicitModifiers),
      requirements: extractModifiers(line.requirementModifiers),
    });
  }

  return weapons;
}

function formatClassDisplayName(name) {
  if (!name.includes("|")) {
    return name;
  }

  const [base, variant] = name.split("|").map((part) => part.trim());
  let qualifier = variant;

  if (variant.endsWith(` ${base}`)) {
    qualifier = variant.slice(0, -(base.length + 1)).trim();
  }

  return qualifier ? `${base} (${qualifier})` : base;
}

function cleanClassName(category) {
  let name = (category || "Other").trim();

  name = name.replace(/^(Ezomyte|Kalguuran|Vaal)\s+/i, "");

  const bracketMatch = name.match(/^\[?([^\]|]+(?:\|[^\]]+)?)/);
  if (bracketMatch) {
    name = bracketMatch[1];
  }

  name = name.replace(/^\[|\]$/g, "").trim();

  return formatClassDisplayName(name) || "Other";
}

function loadWeaponClassBases() {
  if (!existsSync(weaponClassBasesPath)) {
    return {};
  }

  return JSON.parse(readFileSync(weaponClassBasesPath, "utf8"));
}

function attachWeaponClassImages(weaponClasses) {
  const bases = loadWeaponClassBases();

  return weaponClasses.map((weaponClass) => ({
    ...weaponClass,
    wheelImage: bases[weaponClass.id]?.wheelImage || weaponClass.weapons[0]?.icon || null,
    representativeBaseType: bases[weaponClass.id]?.baseType || null,
  }));
}

function groupByWeaponClass(weapons) {
  const groups = new Map();

  for (const weapon of weapons) {
    const className = cleanClassName(weapon.category);
    weapon.category = className;

    if (!groups.has(className)) {
      groups.set(className, []);
    }

    groups.get(className).push(weapon);
  }

  return [...groups.entries()]
    .map(([name, classWeapons]) => ({
      id: slugify(name),
      name,
      weapons: classWeapons.sort((left, right) => left.name.localeCompare(right.name)),
    }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

async function main() {
  const league = await resolveLeague();
  const encodedLeague = encodeURIComponent(league);
  const overviewUrl = `${POE2_API}/economy/stash/current/item/overview?league=${encodedLeague}&type=UniqueWeapons`;
  const overview = await fetchJson(overviewUrl);
  const weapons = dedupeWeapons(overview.lines || [], league);

  for (const weapon of weapons) {
    weapon.icon = await downloadIcon(weapon.icon, weapon.detailsId);
  }

  const weaponClasses = attachWeaponClassImages(groupByWeaponClass(weapons));

  if (weaponClasses.length === 0) {
    throw new Error(`No unique weapons returned for league "${league}".`);
  }

  const payload = {
    league,
    fetchedAt: new Date().toISOString(),
    weaponClasses,
  };

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  const totalWeapons = weaponClasses.reduce((sum, group) => sum + group.weapons.length, 0);

  console.log(`Saved ${totalWeapons} unique weapons across ${weaponClasses.length} classes to ${outputPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
