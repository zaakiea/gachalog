import type { BannerType, WishRecord } from "@/lib/wish/types";

export const PITY_MAX: Record<BannerType, number> = {
  character: 90,
  weapon: 80,
  standard: 90,
  chronicled: 90,
  beginners: 20,
};

export type PityTone = "safe" | "warning" | "danger";

export function getPityTone(value: number, max: number): PityTone {
  if (max <= 0) {
    return "safe";
  }

  const ratio = Math.min(1, Math.max(0, value / max));

  if (ratio >= 0.8) {
    return "danger";
  }

  if (ratio >= 0.5) {
    return "warning";
  }

  return "safe";
}

export type FiveStarRecord = {
  wish: WishRecord;
  pulls: number;
  pityMax: number;
  isUnknownStart: boolean;
};

export type BannerSnapshot = {
  total: number;
  fiveStars: number;
  lastFiveStar: WishRecord | null;
  currentPity: number;
  isCurrentPityUnknown: boolean;
};

function compareByTime(a: WishRecord, b: WishRecord): number {
  const timeComparison = a.time.localeCompare(b.time);

  if (timeComparison !== 0) {
    return timeComparison;
  }

  return a.addedAt - b.addedAt;
}

export function deriveFiveStarRecords(
  wishes: WishRecord[],
): FiveStarRecord[] {
  const groups = new Map<BannerType, WishRecord[]>();

  for (const wish of wishes) {
    const group = groups.get(wish.bannerType) ?? [];
    group.push(wish);
    groups.set(wish.bannerType, group);
  }

  const records: FiveStarRecord[] = [];

  for (const [bannerType, group] of groups) {
    const sorted = [...group].sort(compareByTime);
    let counter = 0;
    let seenFiveStar = false;

    for (const wish of sorted) {
      counter += 1;

      if (wish.rarity !== 5) {
        continue;
      }

      records.push({
        wish,
        pulls: counter,
        pityMax: PITY_MAX[bannerType],
        isUnknownStart: !seenFiveStar,
      });

      seenFiveStar = true;
      counter = 0;
    }
  }

  return records.sort((a, b) => compareByTime(b.wish, a.wish));
}

export function recentFiveStars(
  wishes: WishRecord[],
  limit = 15,
): WishRecord[] {
  return wishes
    .filter((wish) => wish.rarity === 5)
    .sort((a, b) => compareByTime(b, a))
    .slice(0, limit);
}

export function getBannerSnapshot(
  wishes: WishRecord[],
  bannerType: BannerType,
): BannerSnapshot {
  const group = wishes
    .filter((wish) => wish.bannerType === bannerType)
    .sort(compareByTime);
  const fiveStars = group.filter((wish) => wish.rarity === 5);
  const lastFiveStar = fiveStars.at(-1) ?? null;
  const lastIndex = lastFiveStar
    ? group.findIndex((wish) => wish.id === lastFiveStar.id)
    : -1;
  const currentPity =
    lastIndex >= 0 ? group.length - lastIndex - 1 : group.length;

  return {
    total: group.length,
    fiveStars: fiveStars.length,
    lastFiveStar,
    currentPity,
    isCurrentPityUnknown: lastFiveStar === null && group.length > 0,
  };
}
