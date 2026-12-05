import { describe, expect, it } from "vitest";
import {
  deriveFiveStarRecords,
  getBannerSnapshot,
  getPityTone,
  recentFiveStars,
  PITY_MAX,
} from "@/lib/wish/stats";
import type { BannerType, Rarity, WishRecord } from "@/lib/wish/types";

let sequence = 0;

function makeWish(
  overrides: {
    bannerType?: BannerType;
    rarity?: Rarity;
    time?: string;
    name?: string;
  } = {},
): WishRecord {
  sequence += 1;
  const bannerType = overrides.bannerType ?? "character";

  return {
    id: `wish-${sequence}`,
    uid: "800000000",
    gachaType: bannerType === "weapon" ? "302" : "301",
    bannerType,
    itemId: "",
    name: overrides.name ?? `Item ${sequence}`,
    itemType: bannerType === "weapon" ? "Weapon" : "Character",
    rarity: overrides.rarity ?? 3,
    time: overrides.time ?? `2026-11-01 10:00:${String(sequence).padStart(2, "0")}`,
    source: "import",
    addedAt: sequence,
  };
}

function characterSequence(): WishRecord[] {
  return [
    makeWish({ time: "2026-11-01 10:00:01" }),
    makeWish({ time: "2026-11-01 10:00:02" }),
    makeWish({ rarity: 5, time: "2026-11-01 10:00:03" }),
    makeWish({ time: "2026-11-01 10:00:04" }),
    makeWish({ rarity: 5, time: "2026-11-01 10:00:05" }),
  ];
}

describe("deriveFiveStarRecords", () => {
  it("menghitung pull dan menandai 5★ pertama tanpa data awal", () => {
    const records = deriveFiveStarRecords(characterSequence());

    expect(records).toHaveLength(2);

    const newest = records[0];
    const oldest = records[1];

    expect(newest?.pulls).toBe(2);
    expect(newest?.isUnknownStart).toBe(false);
    expect(oldest?.pulls).toBe(3);
    expect(oldest?.isUnknownStart).toBe(true);
    expect(oldest?.pityMax).toBe(PITY_MAX.character);
  });

  it("memisahkan hitungan antar banner", () => {
    const records = deriveFiveStarRecords([
      makeWish({ bannerType: "character" }),
      makeWish({ bannerType: "weapon", rarity: 5 }),
      makeWish({ bannerType: "character", rarity: 5 }),
    ]);

    const character = records.find(
      (record) => record.wish.bannerType === "character",
    );
    const weapon = records.find(
      (record) => record.wish.bannerType === "weapon",
    );

    expect(character?.pulls).toBe(2);
    expect(weapon?.pulls).toBe(1);
    expect(weapon?.pityMax).toBe(PITY_MAX.weapon);
  });

  it("mengurutkan hasil dari yang terbaru", () => {
    const records = deriveFiveStarRecords(characterSequence());

    expect(records[0]?.wish.time).toBe("2026-11-01 10:00:05");
  });
});

describe("getPityTone", () => {
  it("menentukan warna berdasarkan persentase pity", () => {
    expect(getPityTone(0, 90)).toBe("safe");
    expect(getPityTone(44, 90)).toBe("safe");
    expect(getPityTone(45, 90)).toBe("warning");
    expect(getPityTone(71, 90)).toBe("warning");
    expect(getPityTone(72, 90)).toBe("danger");
    expect(getPityTone(90, 90)).toBe("danger");
  });

  it("mengikuti batas pity tiap banner", () => {
    expect(getPityTone(39, 80)).toBe("safe");
    expect(getPityTone(40, 80)).toBe("warning");
    expect(getPityTone(63, 80)).toBe("warning");
    expect(getPityTone(64, 80)).toBe("danger");
    expect(getPityTone(9, 20)).toBe("safe");
    expect(getPityTone(10, 20)).toBe("warning");
    expect(getPityTone(15, 20)).toBe("warning");
    expect(getPityTone(16, 20)).toBe("danger");
  });

  it("menangani nilai di luar batas", () => {
    expect(getPityTone(-5, 90)).toBe("safe");
    expect(getPityTone(120, 90)).toBe("danger");
    expect(getPityTone(10, 0)).toBe("safe");
  });
});

describe("recentFiveStars", () => {
  it("membatasi jumlah dan hanya mengambil rarity 5", () => {
    const wishes = [
      ...characterSequence(),
      makeWish({ rarity: 5, time: "2026-11-02 10:00:00" }),
      makeWish({ rarity: 5, time: "2026-11-03 10:00:00" }),
    ];

    const recent = recentFiveStars(wishes, 3);

    expect(recent).toHaveLength(3);
    expect(recent.every((wish) => wish.rarity === 5)).toBe(true);
    expect(recent[0]?.time).toBe("2026-11-03 10:00:00");
  });
});

describe("getBannerSnapshot", () => {
  it("menghitung total, 5★, dan current pity", () => {
    const snapshot = getBannerSnapshot(characterSequence(), "character");

    expect(snapshot.total).toBe(5);
    expect(snapshot.fiveStars).toBe(2);
    expect(snapshot.lastFiveStar?.rarity).toBe(5);
    expect(snapshot.currentPity).toBe(0);
    expect(snapshot.isCurrentPityUnknown).toBe(false);
  });

  it("menandai current pity tidak pasti jika belum ada 5★", () => {
    const snapshot = getBannerSnapshot(
      [makeWish(), makeWish(), makeWish()],
      "character",
    );

    expect(snapshot.currentPity).toBe(3);
    expect(snapshot.isCurrentPityUnknown).toBe(true);
    expect(snapshot.lastFiveStar).toBeNull();
  });

  it("mengembalikan nol untuk banner kosong", () => {
    const snapshot = getBannerSnapshot([], "weapon");

    expect(snapshot).toEqual({
      total: 0,
      fiveStars: 0,
      lastFiveStar: null,
      currentPity: 0,
      isCurrentPityUnknown: false,
    });
  });
});
