export const GACHA_TYPES = [
  "100",
  "200",
  "301",
  "302",
  "400",
  "500",
] as const;

export type GachaType = (typeof GACHA_TYPES)[number];

export const BANNER_TYPES = [
  "character",
  "weapon",
  "standard",
  "chronicled",
  "beginners",
] as const;

export type BannerType = (typeof BANNER_TYPES)[number];

export type Rarity = 3 | 4 | 5;
export type ItemType = "Character" | "Weapon";
export type WishSource = "import" | "manual";

export type WishRecord = {
  id: string;
  uid: string;
  gachaType: GachaType;
  bannerType: BannerType;
  itemId: string;
  name: string;
  itemType: ItemType;
  rarity: Rarity;
  time: string;
  source: WishSource;
  addedAt: number;
};

export type Account = {
  uid: string;
  server: string;
  nickname?: string;
  createdAt: number;
  lastSyncedAt?: number;
};

export type AppSetting = {
  key: string;
  value: string;
};

export type GachaApiItem = {
  id?: string | number;
  uid?: string | number;
  gacha_type?: string | number;
  item_id?: string | number;
  name?: string;
  item_type?: string;
  rank_type?: string | number;
  time?: string;
  count?: string | number;
  lang?: string;
};

export type GachaProxySuccess = {
  ok: true;
  region: string;
  list: GachaApiItem[];
};

export type GachaProxyFailure = {
  ok: false;
  code: string;
  message: string;
};

export type GachaProxyResponse = GachaProxySuccess | GachaProxyFailure;
