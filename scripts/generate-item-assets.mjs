import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const AVATAR_URL = "https://gi.yatta.moe/api/v2/en/avatar";
const WEAPON_URL = "https://gi.yatta.moe/api/v2/en/weapon";
const ASSET_BASE = "https://enka.network/ui";
const OUTPUT_PATH = path.join(process.cwd(), "src", "data", "item-assets.json");

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "PityCount/0.2 asset-generator",
    },
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    throw new Error(`Gagal mengambil ${url}: HTTP ${response.status}`);
  }

  return response.json();
}

async function splashExists(filename) {
  try {
    const response = await fetch(`${ASSET_BASE}/${filename}.png`, {
      method: "HEAD",
      headers: {
        "User-Agent": "PityCount/0.2 asset-generator",
      },
      signal: AbortSignal.timeout(15000),
    });

    return response.ok;
  } catch {
    return false;
  }
}

async function mapWithConcurrency(items, limit, mapper) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await mapper(items[index], index);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker()),
  );

  return results;
}

async function main() {
  const [avatarResponse, weaponResponse] = await Promise.all([
    fetchJson(AVATAR_URL),
    fetchJson(WEAPON_URL),
  ]);

  const avatars = Object.values(avatarResponse.data.items ?? {});
  const weapons = Object.values(weaponResponse.data.items ?? {});
  const items = {};

  for (const avatar of avatars) {
    const rank = Number(avatar.rank);
    const icon = String(avatar.icon ?? "");

    if (rank !== 4 && rank !== 5) continue;
    if (!icon.startsWith("UI_AvatarIcon_")) continue;

    const suffix = icon.slice("UI_AvatarIcon_".length);

    items[String(avatar.id)] = {
      id: String(avatar.id),
      name: String(avatar.name),
      type: "Character",
      rarity: rank,
      icon,
      splash: `UI_Gacha_AvatarImg_${suffix}`,
    };
  }

  for (const weapon of weapons) {
    const rank = Number(weapon.rank);
    const icon = String(weapon.icon ?? "");

    if (rank !== 3 && rank !== 4 && rank !== 5) continue;
    if (!icon) continue;

    items[String(weapon.id)] = {
      id: String(weapon.id),
      name: String(weapon.name),
      type: "Weapon",
      rarity: rank,
      icon,
      splash: null,
    };
  }

  const characters = Object.values(items).filter(
    (item) => item.type === "Character" && item.splash,
  );

  console.log(`Memvalidasi ${characters.length} splash art karakter...`);

  await mapWithConcurrency(characters, 6, async (character) => {
    const exists = await splashExists(character.splash);
    if (!exists) {
      character.splash = null;
    }
  });

  const payload = {
    generatedAt: new Date().toISOString(),
    source: {
      metadata: "Yatta API",
      assets: ASSET_BASE,
    },
    items,
  };

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  const splashCount = Object.values(items).filter((item) => item.splash).length;
  console.log(
    `Selesai: ${Object.keys(items).length} item, ${splashCount} splash karakter.`,
  );
  console.log(`Ditulis ke ${OUTPUT_PATH}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
