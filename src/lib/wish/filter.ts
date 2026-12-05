import type {
  BannerType,
  Rarity,
  WishRecord,
} from "@/lib/wish/types";

export type WishFilters = {
  search: string;
  bannerType: BannerType | "all";
  rarity: Rarity | "all";
  sort: "newest" | "oldest";
};

export type WishSummary = {
  total: number;
  fiveStar: number;
  fourStar: number;
  threeStar: number;
};

export type WishPage = {
  items: WishRecord[];
  total: number;
  totalPages: number;
  page: number;
  start: number;
  end: number;
};

export function filterAndSortWishes(
  wishes: WishRecord[],
  filters: WishFilters,
): WishRecord[] {
  const query = filters.search.trim().toLowerCase();

  return wishes
    .filter((wish) => {
      if (query && !wish.name.toLowerCase().includes(query)) {
        return false;
      }

      if (
        filters.bannerType !== "all" &&
        wish.bannerType !== filters.bannerType
      ) {
        return false;
      }

      if (filters.rarity !== "all" && wish.rarity !== filters.rarity) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const comparison = a.time.localeCompare(b.time);

      if (comparison !== 0) {
        return filters.sort === "newest" ? -comparison : comparison;
      }

      return filters.sort === "newest"
        ? b.addedAt - a.addedAt
        : a.addedAt - b.addedAt;
    });
}

export function paginateWishes(
  wishes: WishRecord[],
  page: number,
  pageSize: number,
): WishPage {
  const total = wishes.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const items = wishes.slice(startIndex, startIndex + pageSize);

  return {
    items,
    total,
    totalPages,
    page: safePage,
    start: total === 0 ? 0 : startIndex + 1,
    end: Math.min(startIndex + pageSize, total),
  };
}

export function summarizeWishes(wishes: WishRecord[]): WishSummary {
  let fiveStar = 0;
  let fourStar = 0;
  let threeStar = 0;

  for (const wish of wishes) {
    if (wish.rarity === 5) {
      fiveStar += 1;
    } else if (wish.rarity === 4) {
      fourStar += 1;
    } else {
      threeStar += 1;
    }
  }

  return {
    total: wishes.length,
    fiveStar,
    fourStar,
    threeStar,
  };
}
