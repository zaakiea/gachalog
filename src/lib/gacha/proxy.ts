import type { GachaType } from "@/lib/wish/types";

export const GLOBAL_GACHA_HOSTS = [
  "https://public-operation-hk4e-sg.hoyoverse.com/gacha_info/api/getGachaLog",
  "https://hk4e-api-os.hoyoverse.com/gacha_info/api/getGachaLog",
];

export const CN_GACHA_HOSTS = [
  "https://public-operation-hk4e.mihoyo.com/gacha_info/api/getGachaLog",
  "https://hk4e-api.mihoyo.com/gacha_info/api/getGachaLog",
];

export type GachaRequestConfig = {
  authkey: string;
  region: string;
  isCn: boolean;
  baseParams: URLSearchParams;
  hosts: string[];
};

export class GachaProxyError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "GachaProxyError";
    this.code = code;
  }
}

export function parseWishHistoryUrl(rawUrl: string): GachaRequestConfig {
  let parsed: URL;

  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new GachaProxyError(
      "invalid_url",
      "URL wish history tidak valid.",
    );
  }

  if (parsed.protocol !== "https:") {
    throw new GachaProxyError(
      "invalid_url",
      "URL wish history harus menggunakan HTTPS.",
    );
  }

  const authkey = parsed.searchParams.get("authkey")?.trim() ?? "";
  const region = parsed.searchParams.get("region")?.trim() ?? "";

  if (!authkey) {
    throw new GachaProxyError(
      "missing_authkey",
      "URL tidak memiliki authkey. Salin ulang URL dari game.",
    );
  }

  if (authkey.length > 4096) {
    throw new GachaProxyError("invalid_authkey", "Authkey terlalu panjang.");
  }

  const isCn = region.startsWith("cn_");
  const isGlobal =
    region.startsWith("os_") || region.startsWith("prod_");

  if (!isCn && !isGlobal) {
    throw new GachaProxyError(
      "invalid_region",
      "Region pada URL wish history tidak dikenali.",
    );
  }

  const baseParams = new URLSearchParams(parsed.searchParams);

  for (const key of ["gacha_type", "page", "size", "end_id"]) {
    baseParams.delete(key);
  }

  return {
    authkey,
    region,
    isCn,
    baseParams,
    hosts: isCn ? CN_GACHA_HOSTS : GLOBAL_GACHA_HOSTS,
  };
}

type GachaPageParams = {
  gachaType: GachaType;
  endId: string;
  page: number;
};

export function buildGachaUrls(
  config: GachaRequestConfig,
  params: GachaPageParams,
): string[] {
  const search = new URLSearchParams(config.baseParams);

  search.set("gacha_type", params.gachaType);
  search.set("size", "20");
  search.set("page", String(params.page));
  search.set("end_id", params.endId || "0");
  search.set("lang", "en");
  search.set("game_biz", config.isCn ? "hk4e_cn" : "hk4e_global");

  if (!search.get("authkey_ver")) {
    search.set("authkey_ver", "1");
  }

  return config.hosts.map((host) => `${host}?${search.toString()}`);
}
