import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import {
  addManualWish,
  clearAllData,
  getBackupData,
  restoreBackup,
  saveImportedWishes,
} from "@/lib/wish/repository";
import type { WishRecord } from "@/lib/wish/types";

function makeWish(id: string): WishRecord {
  return {
    id,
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
}

beforeEach(async () => {
  await db.delete();
  await db.open();
});

describe("wish repository", () => {
  it("menyimpan import dan menghitung duplikat", async () => {
    const records = [makeWish("1"), makeWish("2")];
    const first = await saveImportedWishes("800000000", "os_asia", records);

    expect(first).toEqual({ inserted: 2, duplicates: 0, total: 2 });
    expect(await db.wishes.count()).toBe(2);

    const second = await saveImportedWishes("800000000", "os_asia", records);

    expect(second).toEqual({ inserted: 0, duplicates: 2, total: 2 });
    expect(await db.wishes.count()).toBe(2);

    const account = await db.accounts.get("800000000");
    expect(account?.server).toBe("Asia");

    const setting = await db.settings.get("selectedUid");
    expect(setting?.value).toBe("800000000");
  });

  it("menambah wish manual dan membuat akun manual", async () => {
    const result = await addManualWish({
      bannerType: "character",
      rarity: 5,
      itemType: "Character",
      name: "Furina",
      time: "2026-11-28 10:00:00",
    });

    expect(result.record.source).toBe("manual");
    expect(result.record.uid).toBe("manual");
    expect(await db.wishes.get(result.record.id)).toBeDefined();

    const account = await db.accounts.get("manual");
    expect(account?.server).toBe("Manual");
  });

  it("membuat backup, menghapus data, lalu memulihkannya", async () => {
    await saveImportedWishes("800000000", "os_euro", [makeWish("1")]);
    const backup = await getBackupData();

    expect(backup.accounts).toHaveLength(1);
    expect(backup.wishes).toHaveLength(1);

    await clearAllData();

    expect(await db.accounts.count()).toBe(0);
    expect(await db.wishes.count()).toBe(0);

    await restoreBackup(backup);

    expect(await db.accounts.count()).toBe(1);
    expect(await db.wishes.count()).toBe(1);
  });
});
