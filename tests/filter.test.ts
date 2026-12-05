import { describe, expect, it } from "vitest";
import {
  filterAndSortWishes,
  paginateWishes,
  summarizeWishes,
  type WishFilters,
} from "@/lib/wish/filter";
import type { WishRecord } from "@/lib/wish/types";

const wishes: WishRecord[] = [
  {
    id: "furina",
    uid: "800000000",
    gachaType: "301",
    bannerType: "character",
    itemId: "1000",
    name: "Furina",
    itemType: "Character",
    rarity: 5,
    time: "2026-11-28 10:00:00",
    source: "import",
    addedAt: 4,
  },
  {
    id: "absolution",
    uid: "800000000",
    gachaType: "302",
    bannerType: "weapon",
    itemId: "2000",
    name: "Absolution",
    itemType: "Weapon",
    rarity: 5,
    time: "2026-11-12 10:00:00",
    source: "import",
    addedAt: 3,
  },
  {
    id: "charlotte",
    uid: "800000000",
    gachaType: "301",
    bannerType: "character",
    itemId: "3000",
    name: "Charlotte",
    itemType: "Character",
    rarity: 4,
    time: "2026-11-10 10:00:00",
    source: "import",
    addedAt: 2,
  },
  {
    id: "debate",
    uid: "800000000",
    gachaType: "200",
    bannerType: "standard",
    itemId: "4000",
    name: "Debate Club",
    itemType: "Weapon",
    rarity: 3,
    time: "2026-11-08 10:00:00",
    source: "manual",
    addedAt: 1,
  },
];

const baseFilters: WishFilters = {
  search: "",
  bannerType: "all",
  rarity: "all",
  sort: "newest",
};

describe("filterAndSortWishes", () => {
  it("mencari nama tanpa membedakan huruf besar kecil", () => {
    const result = filterAndSortWishes(wishes, {
      ...baseFilters,
      search: "fur",
    });

    expect(result.map((wish) => wish.name)).toEqual(["Furina"]);
  });

  it("memfilter berdasarkan banner dan rarity", () => {
    expect(
      filterAndSortWishes(wishes, {
        ...baseFilters,
        bannerType: "character",
      }),
    ).toHaveLength(2);

    expect(
      filterAndSortWishes(wishes, {
        ...baseFilters,
        rarity: 5,
      }),
    ).toHaveLength(2);
  });


  it("mengurutkan terbaru dan terlama", () => {
    expect(
      filterAndSortWishes(wishes, baseFilters).map((wish) => wish.id),
    ).toEqual(["furina", "absolution", "charlotte", "debate"]);

    expect(
      filterAndSortWishes(wishes, {
        ...baseFilters,
        sort: "oldest",
      }).map((wish) => wish.id),
    ).toEqual(["debate", "charlotte", "absolution", "furina"]);
  });
});

describe("paginateWishes", () => {
  it("membagi halaman dan menghitung rentang", () => {
    const page = paginateWishes(wishes, 2, 2);

    expect(page.items.map((wish) => wish.id)).toEqual([
      "charlotte",
      "debate",
    ]);
    expect(page.totalPages).toBe(2);
    expect(page.start).toBe(3);
    expect(page.end).toBe(4);
  });

  it("mengunci halaman di luar rentang", () => {
    const page = paginateWishes(wishes, 99, 2);

    expect(page.page).toBe(2);
    expect(page.items).toHaveLength(2);
  });

  it("menangani daftar kosong", () => {
    const page = paginateWishes([], 1, 50);

    expect(page.total).toBe(0);
    expect(page.totalPages).toBe(1);
    expect(page.start).toBe(0);
    expect(page.end).toBe(0);
  });
});

describe("summarizeWishes", () => {
  it("menghitung total dan jumlah per rarity", () => {
    expect(summarizeWishes(wishes)).toEqual({
      total: 4,
      fiveStar: 2,
      fourStar: 1,
      threeStar: 1,
    });
  });
});
