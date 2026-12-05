import type {
  BannerType,
  GachaType,
  Rarity,
} from "@/lib/wish/types";

export const BANNER_LABELS: Record<BannerType, string> = {
  character: "Character Event",
  weapon: "Weapon Event",
  standard: "Standard",
  chronicled: "Chronicled",
  beginners: "Beginners",
};

export const BANNER_TO_GACHA: Record<BannerType, GachaType> = {
  character: "301",
  weapon: "302",
  standard: "200",
  chronicled: "500",
  beginners: "100",
};

export const GACHA_TO_BANNER: Record<GachaType, BannerType> = {
  "100": "beginners",
  "200": "standard",
  "301": "character",
  "302": "weapon",
  "400": "character",
  "500": "chronicled",
};

export const IMPORT_GACHA_TYPES: GachaType[] = [
  "301",
  "302",
  "200",
  "500",
  "100",
];

export const REGION_LABELS: Record<string, string> = {
  os_asia: "Asia",
  os_usa: "America",
  os_euro: "Europe",
  os_cht: "TW/HK/MO",
  cn_gf01: "CN",
  cn_qd01: "CN",
};

export function isGachaType(value: string): value is GachaType {
  return (["100", "200", "301", "302", "400", "500"] as const).includes(
    value as GachaType,
  );
}

export function isBannerType(value: string): value is BannerType {
  return (
    ["character", "weapon", "standard", "chronicled", "beginners"] as const
  ).includes(value as BannerType);
}

export function isRarity(value: number): value is Rarity {
  return value === 3 || value === 4 || value === 5;
}

export function getRegionLabel(region: string): string {
  if (REGION_LABELS[region]) {
    return REGION_LABELS[region];
  }

  if (region.startsWith("os_") || region.startsWith("prod_")) {
    return "Global";
  }

  if (region.startsWith("cn_")) {
    return "CN";
  }

  return region || "Tidak diketahui";
}
