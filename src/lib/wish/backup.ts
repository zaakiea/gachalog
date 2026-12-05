import { z } from "zod";
import type { Account, WishRecord } from "@/lib/wish/types";

const gachaTypeSchema = z.enum([
  "100",
  "200",
  "301",
  "302",
  "400",
  "500",
]);

const bannerTypeSchema = z.enum([
  "character",
  "weapon",
  "standard",
  "chronicled",
  "beginners",
]);

const raritySchema = z.union([
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

const wishSchema = z.object({
  id: z.string().min(1),
  uid: z.string().min(1),
  gachaType: gachaTypeSchema,
  bannerType: bannerTypeSchema,
  itemId: z.string(),
  name: z.string().min(1),
  itemType: z.enum(["Character", "Weapon"]),
  rarity: raritySchema,
  time: z.string().min(1),
  source: z.enum(["import", "manual"]),
  addedAt: z.number(),
});

const accountSchema = z.object({
  uid: z.string().min(1),
  server: z.string().min(1),
  nickname: z.string().optional(),
  createdAt: z.number(),
  lastSyncedAt: z.number().optional(),
});

const backupSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string().min(1),
  accounts: z.array(accountSchema),
  wishes: z.array(wishSchema),
});

export type BackupPayload = z.infer<typeof backupSchema>;

export function createBackup(
  accounts: Account[],
  wishes: WishRecord[],
): BackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    accounts,
    wishes,
  };
}

export function parseBackup(value: unknown): BackupPayload {
  const result = backupSchema.safeParse(value);

  if (!result.success) {
    throw new Error("File backup tidak valid atau formatnya tidak didukung.");
  }

  return result.data;
}

export function parseBackupText(text: string): BackupPayload {
  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("File backup bukan JSON yang valid.");
  }

  return parseBackup(parsed);
}
