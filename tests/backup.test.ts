import { describe, expect, it } from "vitest";
import {
  createBackup,
  parseBackupText,
} from "@/lib/wish/backup";
import type { Account, WishRecord } from "@/lib/wish/types";

const account: Account = {
  uid: "800000000",
  server: "Asia",
  createdAt: 1,
  lastSyncedAt: 2,
};

const wish: WishRecord = {
  id: "123",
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
};

describe("backup", () => {
  it("membuat dan membaca backup yang valid", () => {
    const payload = createBackup([account], [wish]);
    const parsed = parseBackupText(JSON.stringify(payload));

    expect(parsed.version).toBe(1);
    expect(parsed.accounts).toHaveLength(1);
    expect(parsed.wishes).toHaveLength(1);
    expect(parsed.wishes[0]?.name).toBe("Furina");
  });

  it("menolak JSON yang rusak", () => {
    expect(() => parseBackupText("{bukan json")).toThrow();
  });

  it("menolak versi backup yang tidak didukung", () => {
    const payload = {
      ...createBackup([account], [wish]),
      version: 2,
    };

    expect(() => parseBackupText(JSON.stringify(payload))).toThrow();
  });

  it("menolak rarity yang tidak valid", () => {
    const payload = createBackup([account], [
      { ...wish, rarity: 2 as WishRecord["rarity"] },
    ]);

    expect(() => parseBackupText(JSON.stringify(payload))).toThrow();
  });

  it("menolak data yang kehilangan field wajib", () => {
    const payload = createBackup([account], [wish]);
    const invalid = {
      ...payload,
      wishes: [{ ...wish, name: "" }],
    };

    expect(() => parseBackupText(JSON.stringify(invalid))).toThrow();
  });
});
