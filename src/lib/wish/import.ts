import {
  BANNER_LABELS,
  GACHA_TO_BANNER,
  IMPORT_GACHA_TYPES,
} from "@/lib/wish/constants";
import { normalizeGachaItems } from "@/lib/wish/normalize";
import type {
  BannerType,
  GachaProxyResponse,
  GachaProxySuccess,
  GachaType,
  WishRecord,
} from "@/lib/wish/types";

export type WishImportProgress = {
  gachaType: GachaType;
  bannerType: BannerType;
  label: string;
  fetched: number;
  page: number;
};

export type WishImportResult = {
  records: WishRecord[];
  region: string;
  uid: string;
  counts: Partial<Record<GachaType, number>>;
};

type WishImportOptions = {
  signal?: AbortSignal;
  onProgress?: (progress: WishImportProgress) => void;
  delayMs?: number;
};

export class WishImportError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "WishImportError";
    this.code = code;
  }
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Import dibatalkan.", "AbortError"));
      return;
    }

    const timer = setTimeout(resolve, ms);

    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Import dibatalkan.", "AbortError"));
      },
      { once: true },
    );
  });
}

async function fetchPage(
  url: string,
  gachaType: GachaType,
  endId: string,
  page: number,
  signal?: AbortSignal,
): Promise<GachaProxySuccess> {
  const response = await fetch("/api/gacha", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
      gachaType,
      endId,
      page,
    }),
    signal,
  });

  let payload: GachaProxyResponse;

  try {
    payload = (await response.json()) as GachaProxyResponse;
  } catch {
    throw new WishImportError(
      "invalid_response",
      "Server mengembalikan respons yang tidak valid.",
    );
  }

  if (!payload.ok) {
    throw new WishImportError(payload.code, payload.message);
  }

  if (!response.ok) {
    throw new WishImportError(
      "request_failed",
      "Gagal mengambil riwayat wish.",
    );
  }

  return payload;
}

export async function importWishHistory(
  url: string,
  options: WishImportOptions = {},
): Promise<WishImportResult> {
  const { signal, onProgress, delayMs = 300 } = options;
  const collected = new Map<string, WishRecord>();
  const counts: Partial<Record<GachaType, number>> = {};
  let region = "";
  let uid = "";
  let requestCount = 0;

  for (const gachaType of IMPORT_GACHA_TYPES) {
    let endId = "0";
    let page = 1;

    while (page <= 500) {
      if (signal?.aborted) {
        throw new DOMException("Import dibatalkan.", "AbortError");
      }

      if (requestCount >= 1000) {
        throw new WishImportError(
          "too_large",
          "Riwayat wish terlalu besar untuk diimpor sekaligus. Coba lagi nanti.",
        );
      }

      onProgress?.({
        gachaType,
        bannerType: GACHA_TO_BANNER[gachaType],
        label: BANNER_LABELS[GACHA_TO_BANNER[gachaType]],
        fetched: collected.size,
        page,
      });

      const payload = await fetchPage(
        url,
        gachaType,
        endId,
        page,
        signal,
      );

      requestCount += 1;

      if (payload.region) {
        region = payload.region;
      }

      const items = payload.list;
      const normalized = normalizeGachaItems(items, {
        requestedType: gachaType,
        source: "import",
      });

      for (const record of normalized) {
        if (!uid && record.uid) {
          uid = record.uid;
        }

        collected.set(record.id, record);
        counts[gachaType] = (counts[gachaType] ?? 0) + 1;
      }

      if (items.length < 20) {
        break;
      }

      const previousEndId = endId;
      const lastId = String(items[items.length - 1]?.id ?? "");

      if (!lastId || lastId === previousEndId) {
        break;
      }

      endId = lastId;
      page += 1;

      await sleep(delayMs, signal);
    }
  }

  const records = Array.from(collected.values());

  if (records.length === 0) {
    throw new WishImportError(
      "empty",
      "Tidak ada riwayat wish yang ditemukan. Pastikan URL masih berlaku dan riwayat wish sudah terbuka di game.",
    );
  }

  if (!uid) {
    throw new WishImportError(
      "missing_uid",
      "UID tidak ditemukan pada riwayat wish.",
    );
  }

  for (const record of records) {
    if (!record.uid) {
      record.uid = uid;
    }
  }

  return {
    records,
    region: region || "unknown",
    uid,
    counts,
  };
}
