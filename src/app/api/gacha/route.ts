import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildGachaUrls,
  GachaProxyError,
  parseWishHistoryUrl,
} from "@/lib/gacha/proxy";
import type { GachaApiItem } from "@/lib/wish/types";

export const runtime = "nodejs";

const requestSchema = z.object({
  url: z.string().min(10).max(8000),
  gachaType: z.enum(["100", "200", "301", "302", "500"]),
  endId: z.string().regex(/^\d{0,30}$/).default("0"),
  page: z.number().int().min(1).max(500).default(1),
});

const apiItemSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  uid: z.union([z.string(), z.number()]).nullish(),
  gacha_type: z.union([z.string(), z.number()]).nullish(),
  item_id: z.union([z.string(), z.number()]).nullish(),
  name: z.string(),
  item_type: z.string().nullish(),
  rank_type: z.union([z.string(), z.number()]).transform(String),
  time: z.string(),
});

const apiResponseSchema = z.object({
  retcode: z.number(),
  message: z.string().nullish(),
  data: z
    .object({
      list: z.array(apiItemSchema).nullish(),
      region: z.string().nullish(),
    })
    .nullish(),
});

function respond(payload: unknown, status = 200) {
  return NextResponse.json(payload, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function fail(status: number, code: string, message: string) {
  return respond({ ok: false, code, message }, status);
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return fail(
      415,
      "invalid_content_type",
      "Permintaan harus menggunakan JSON.",
    );
  }

  const origin = request.headers.get("origin");

  if (origin) {
    const host = request.headers.get("host");

    try {
      if (!host || new URL(origin).host !== host) {
        return fail(403, "invalid_origin", "Permintaan ditolak.");
      }
    } catch {
      return fail(403, "invalid_origin", "Permintaan ditolak.");
    }
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return fail(400, "invalid_body", "Body permintaan tidak valid.");
  }

  const parsedRequest = requestSchema.safeParse(body);

  if (!parsedRequest.success) {
    return fail(400, "invalid_params", "Parameter import tidak valid.");
  }

  let config;

  try {
    config = parseWishHistoryUrl(parsedRequest.data.url);
  } catch (error) {
    if (error instanceof GachaProxyError) {
      return fail(400, error.code, error.message);
    }

    return fail(400, "invalid_url", "URL wish history tidak valid.");
  }

  const urls = buildGachaUrls(config, {
    gachaType: parsedRequest.data.gachaType,
    endId: parsedRequest.data.endId,
    page: parsedRequest.data.page,
  });

  for (const url of urls) {
    try {
      const response = await fetch(url, {
        method: "GET",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(12000),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) PityCount/0.1",
        },
      });

      const text = await response.text();

      if (text.length > 2_000_000) {
        return fail(
          502,
          "response_too_large",
          "Respons API wish history terlalu besar.",
        );
      }

      let payload: unknown;

      try {
        payload = JSON.parse(text);
      } catch {
        continue;
      }

      const parsedResponse = apiResponseSchema.safeParse(payload);

      if (!parsedResponse.success) {
        continue;
      }

      const { retcode, message, data } = parsedResponse.data;

      if (retcode !== 0) {
        if (retcode === -100 || retcode === -101 || retcode === -110) {
          return fail(
            401,
            "authkey_expired",
            "Authkey kedaluwarsa atau tidak valid. Ambil URL baru dari game.",
          );
        }

        if (retcode === 101) {
          return fail(
            429,
            "rate_limited",
            "Terlalu banyak permintaan ke server HoYoverse. Coba lagi beberapa saat lagi.",
          );
        }

        return fail(
          502,
          `api_error_${retcode}`,
          message || "API wish history mengembalikan error.",
        );
      }

      const list: GachaApiItem[] = (data?.list ?? []).map((item) => ({
        id: item.id,
        uid: item.uid ?? undefined,
        gacha_type: item.gacha_type ?? undefined,
        item_id: item.item_id ?? undefined,
        name: item.name,
        item_type: item.item_type ?? undefined,
        rank_type: item.rank_type,
        time: item.time,
      }));

      return respond({
        ok: true,
        region: data?.region ?? config.region,
        list,
      });
    } catch {
      // Try the next official host.
    }
  }

  return fail(
    502,
    "upstream_unreachable",
    "Tidak dapat menghubungi server HoYoverse. Periksa koneksi lalu coba lagi.",
  );
}
