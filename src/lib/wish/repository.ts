import { db } from "@/lib/db";
import {
  createBackup,
  parseBackupText,
  type BackupPayload,
} from "@/lib/wish/backup";
import {
  BANNER_TO_GACHA,
  getRegionLabel,
} from "@/lib/wish/constants";
import { dedupeWishes } from "@/lib/wish/normalize";
import type {
  BannerType,
  ItemType,
  Rarity,
  WishRecord,
} from "@/lib/wish/types";

export type ManualWishInput = {
  uid?: string;
  bannerType: BannerType;
  rarity: Rarity;
  itemType: ItemType;
  name: string;
  time: string;
};

export async function getSelectedUidSetting(): Promise<string | null> {
  const setting = await db.settings.get("selectedUid");
  return setting?.value ?? null;
}

export async function setSelectedUid(uid: string): Promise<void> {
  await db.settings.put({ key: "selectedUid", value: uid });
}

export async function saveImportedWishes(
  uid: string,
  region: string,
  records: WishRecord[],
): Promise<{ inserted: number; duplicates: number; total: number }> {
  const normalized = dedupeWishes(records.map((record) => ({ ...record, uid })));
  const now = Date.now();
  let inserted = 0;
  let duplicates = 0;

  await db.transaction("rw", db.accounts, db.wishes, async () => {
    const existing = await db.wishes.bulkGet(
      normalized.map((record) => record.id),
    );
    const existingIds = new Set(
      existing
        .filter((record): record is WishRecord => Boolean(record))
        .map((record) => record.id),
    );

    inserted = normalized.length - existingIds.size;
    duplicates = existingIds.size;

    const account = await db.accounts.get(uid);

    await db.accounts.put({
      uid,
      server: account?.server ?? getRegionLabel(region),
      nickname: account?.nickname,
      createdAt: account?.createdAt ?? now,
      lastSyncedAt: now,
    });

    await db.wishes.bulkPut(normalized);
  });

  await setSelectedUid(uid);

  return {
    inserted,
    duplicates,
    total: normalized.length,
  };
}

export async function addManualWish(
  input: ManualWishInput,
): Promise<{ record: WishRecord; uid: string }> {
  const now = Date.now();
  const uid = input.uid?.trim() || "manual";
  const record: WishRecord = {
    id: `manual-${crypto.randomUUID()}`,
    uid,
    gachaType: BANNER_TO_GACHA[input.bannerType],
    bannerType: input.bannerType,
    itemId: "",
    name: input.name.trim(),
    itemType: input.itemType,
    rarity: input.rarity,
    time: input.time,
    source: "manual",
    addedAt: now,
  };

  await db.transaction("rw", db.accounts, db.wishes, async () => {
    const account = await db.accounts.get(uid);

    if (!account) {
      await db.accounts.put({
        uid,
        server: "Manual",
        createdAt: now,
      });
    }

    await db.wishes.put(record);
  });

  await setSelectedUid(uid);

  return { record, uid };
}

export async function getBackupData(): Promise<BackupPayload> {
  const [accounts, wishes] = await Promise.all([
    db.accounts.toArray(),
    db.wishes.toArray(),
  ]);

  return createBackup(accounts, wishes);
}

export async function restoreBackup(
  payload: BackupPayload,
): Promise<{ accounts: number; wishes: number }> {
  await db.transaction("rw", db.accounts, db.wishes, async () => {
    await db.accounts.bulkPut(payload.accounts);
    await db.wishes.bulkPut(payload.wishes);
  });

  const selectedUid = await getSelectedUidSetting();

  if (!selectedUid && payload.accounts[0]) {
    await setSelectedUid(payload.accounts[0].uid);
  }

  return {
    accounts: payload.accounts.length,
    wishes: payload.wishes.length,
  };
}

export async function importBackupText(
  text: string,
): Promise<{ accounts: number; wishes: number }> {
  const payload = parseBackupText(text);
  return restoreBackup(payload);
}

export async function clearAllData(): Promise<void> {
  await db.transaction(
    "rw",
    db.accounts,
    db.wishes,
    db.settings,
    async () => {
      await db.wishes.clear();
      await db.accounts.clear();
      await db.settings.clear();
    },
  );
}
