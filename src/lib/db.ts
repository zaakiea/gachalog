import Dexie, { type Table } from "dexie";
import type {
  Account,
  AppSetting,
  WishRecord,
} from "@/lib/wish/types";

class PityCountDatabase extends Dexie {
  accounts!: Table<Account, string>;
  wishes!: Table<WishRecord, string>;
  settings!: Table<AppSetting, string>;

  constructor() {
    super("pity-count");

    this.version(1).stores({
      accounts: "uid, createdAt",
      wishes:
        "id, uid, [uid+time], bannerType, rarity, name, time, source",
      settings: "key",
    });
  }
}

export const db = new PityCountDatabase();
