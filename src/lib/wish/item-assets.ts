import rawItemAssets from "@/data/item-assets.json";
import type { ItemType, Rarity } from "@/lib/wish/types";

export type ItemAsset = {
  id: string;
  name: string;
  type: ItemType;
  rarity: Rarity;
  icon: string;
  splash: string | null;
};

type ItemAssetData = {
  generatedAt: string;
  source: {
    metadata: string;
    assets: string;
  };
  items: Record<string, ItemAsset>;
};

export const ITEM_ASSET_BASE_URL = "https://enka.network/ui";

const assetData = rawItemAssets as unknown as ItemAssetData;
const itemsById = new Map(Object.entries(assetData.items));
const itemsByName = new Map<string, ItemAsset>();

export function normalizeItemName(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
}

for (const item of Object.values(assetData.items)) {
  const key = normalizeItemName(item.name);

  if (key && !itemsByName.has(key)) {
    itemsByName.set(key, item);
  }
}

export function getItemAsset({
  itemId,
  name,
}: {
  itemId?: string;
  name: string;
}): ItemAsset | null {
  const trimmedId = itemId?.trim();

  if (trimmedId) {
    const byId = itemsById.get(trimmedId);

    if (byId) {
      return byId;
    }
  }

  const normalizedName = normalizeItemName(name);

  if (!normalizedName) {
    return null;
  }

  return itemsByName.get(normalizedName) ?? null;
}

export function getItemIconUrl(asset: ItemAsset | null): string | null {
  return asset ? `${ITEM_ASSET_BASE_URL}/${asset.icon}.png` : null;
}

export function getItemSplashUrl(asset: ItemAsset | null): string | null {
  return asset?.splash
    ? `${ITEM_ASSET_BASE_URL}/${asset.splash}.png`
    : null;
}

export function getItemAssetGeneratedAt(): string {
  return assetData.generatedAt;
}
