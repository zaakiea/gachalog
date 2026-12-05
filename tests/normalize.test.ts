import { describe, expect, it } from "vitest";
import {
  dedupeWishes,
  normalizeGachaItem,
  normalizeGachaItems,
} from "@/lib/wish/normalize";
import type { GachaApiItem, WishRecord } from "@/lib/wish/types";

const baseItem: GachaApiItem = {
  id: "1001",
  uid: "800000000",
  gacha_type: "301",
  item_id: "10000002",
  name: "Kamisato Ayaka",
  item_type: "Character",
  rank_type: "5",
  time: "2026-11-28 10:00:00",
};

function makeWish(overrides: Partial<WishRecord> = {}): WishRecord {
  return {
    id: "1",
    uid: "800000000",
    gachaType: "301",
    bannerType: "character",
    itemId: "10000002",
    name: "Furina",
    itemType: "Character",
    rarity: 5,
    time: "2026-11-28 10:00:00",
    source: "import",
    addedAt: 1,
    ...overrides,
  };
}

describe("normalizeGachaItem", () => {
  it("mengubah item API menjadi wish record", () => {
    const record = normalizeGachaItem(baseItem, {
      requestedType: "301",
      source: "import",
      now: 123,
    });

    expect(record).toEqual({
      id: "1001",
      uid: "800000000",
      gachaType: "301",
      bannerType: "character",
      itemId: "10000002",
      name: "Kamisato Ayaka",
      itemType: "Character",
      rarity: 5,
      time: "2026-11-28 10:00:00",
      source: "import",
      addedAt: 123,
    });
  });

  it("memetakan gacha type 400 ke banner character", () => {
    const record = normalizeGachaItem(
      { ...baseItem, gacha_type: "400" },
      { requestedType: "301", source: "import" },
    );

    expect(record?.gachaType).toBe("400");
    expect(record?.bannerType).toBe("character");
  });

  it("memakai tipe yang diminta jika gacha type tidak dikenal", () => {
    const record = normalizeGachaItem(
      { ...baseItem, gacha_type: "999" },
      { requestedType: "302", source: "import" },
    );

    expect(record?.gachaType).toBe("302");
    expect(record?.bannerType).toBe("weapon");
  });

  it("menolak rarity yang tidak valid dan data kosong", () => {
    expect(
      normalizeGachaItem(
        { ...baseItem, rank_type: "2" },
        { requestedType: "301", source: "import" },
      ),
    ).toBeNull();

    expect(
      normalizeGachaItem(
        { ...baseItem, name: "" },
        { requestedType: "301", source: "import" },
      ),
    ).toBeNull();

    expect(
      normalizeGachaItem(
        { ...baseItem, time: undefined },
        { requestedType: "301", source: "import" },
      ),
    ).toBeNull();
  });

  it("memakai uid fallback bila item tidak memiliki uid", () => {
    const record = normalizeGachaItem(
      { ...baseItem, uid: undefined },
      { requestedType: "301", source: "import", uidFallback: "123456789" },
    );

    expect(record?.uid).toBe("123456789");
  });

  it("menormalkan daftar dan membuang item invalid", () => {
    const records = normalizeGachaItems(
      [baseItem, { ...baseItem, id: "1002", rank_type: "2" }],
      { requestedType: "301", source: "import", now: 1 },
    );

    expect(records).toHaveLength(1);
    expect(records[0]?.id).toBe("1001");
  });
});

describe("dedupeWishes", () => {
  it("menyimpan record terakhir untuk id yang sama", () => {
    const records = dedupeWishes([
      makeWish({ id: "same", name: "Lama" }),
      makeWish({ id: "same", name: "Baru" }),
      makeWish({ id: "other" }),
    ]);

    expect(records).toHaveLength(2);
    expect(records.find((record) => record.id === "same")?.name).toBe("Baru");
  });
});
