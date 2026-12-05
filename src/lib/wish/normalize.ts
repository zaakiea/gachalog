import {
  GACHA_TO_BANNER,
  isGachaType,
  isRarity,
} from "@/lib/wish/constants";
import type {
  GachaApiItem,
  GachaType,
  WishRecord,
  WishSource,
} from "@/lib/wish/types";

type NormalizeOptions = {
  requestedType: GachaType;
  source: WishSource;
  uidFallback?: string;
  now?: number;
};

export function normalizeGachaItem(
  item: GachaApiItem,
  options: NormalizeOptions,
): WishRecord | null {
  const id = String(item.id ?? "").trim();
  const name = String(item.name ?? "").trim();
  const time = String(item.time ?? "").trim();
  const rarity = Number(item.rank_type);

  if (!id || !name || !time || !isRarity(rarity)) {
    return null;
  }

  const rawGachaType = String(item.gacha_type ?? options.requestedType);
  const gachaType = isGachaType(rawGachaType)
    ? rawGachaType
    : options.requestedType;

  const uid = String(item.uid ?? options.uidFallback ?? "").trim();
  const itemType = item.item_type === "Character" ? "Character" : "Weapon";
  const itemId = String(item.item_id ?? "").trim();

  return {
    id,
    uid,
    gachaType,
    bannerType: GACHA_TO_BANNER[gachaType],
    itemId,
    name,
    itemType,
    rarity,
    time,
    source: options.source,
    addedAt: options.now ?? Date.now(),
  };
}

export function normalizeGachaItems(
  items: GachaApiItem[],
  options: NormalizeOptions,
): WishRecord[] {
  return items
    .map((item) => normalizeGachaItem(item, options))
    .filter((item): item is WishRecord => item !== null);
}

export function dedupeWishes(records: WishRecord[]): WishRecord[] {
  const unique = new Map<string, WishRecord>();

  for (const record of records) {
    unique.set(record.id, record);
  }

  return Array.from(unique.values());
}
