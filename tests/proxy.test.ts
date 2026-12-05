import { describe, expect, it } from "vitest";
import {
  buildGachaUrls,
  GachaProxyError,
  parseWishHistoryUrl,
} from "@/lib/gacha/proxy";

function makeUrl(
  region = "os_asia",
  host = "webstatic-sea.hoyoverse.com",
): string {
  const url = new URL(
    `https://${host}/genshin/event/e20190909gacha-v3/index.html`,
  );
  url.searchParams.set("authkey", "secret-test-authkey");
  url.searchParams.set("authkey_ver", "1");
  url.searchParams.set("sign_type", "2");
  url.searchParams.set("game_biz", "hk4e_global");
  url.searchParams.set("region", region);
  url.searchParams.set("lang", "en");
  return url.toString();
}

describe("parseWishHistoryUrl", () => {
  it("menerima URL global dan memilih host resmi", () => {
    const config = parseWishHistoryUrl(makeUrl());
    const urls = buildGachaUrls(config, {
      gachaType: "301",
      endId: "0",
      page: 1,
    });

    expect(urls.length).toBeGreaterThanOrEqual(1);
    expect(new URL(urls[0]!).host).toBe(
      "public-operation-hk4e-sg.hoyoverse.com",
    );

    for (const url of urls) {
      expect([
        "public-operation-hk4e-sg.hoyoverse.com",
        "hk4e-api-os.hoyoverse.com",
      ]).toContain(new URL(url).host);
    }
  });

  it("menerima URL CN dan memilih host CN", () => {
    const config = parseWishHistoryUrl(makeUrl("cn_gf01"));
    const [url] = buildGachaUrls(config, {
      gachaType: "301",
      endId: "0",
      page: 1,
    });

    expect(new URL(url!).host).toBe(
      "public-operation-hk4e.mihoyo.com",
    );
  });

  it("tidak mengikuti host dari URL yang ditempel", () => {
    const config = parseWishHistoryUrl(
      makeUrl("os_asia", "contoh-domain-tidak-dikenal.example"),
    );
    const [url] = buildGachaUrls(config, {
      gachaType: "301",
      endId: "0",
      page: 1,
    });

    expect(new URL(url!).host).toBe(
      "public-operation-hk4e-sg.hoyoverse.com",
    );
  });

  it("menolak URL tanpa authkey", () => {
    const url = new URL(makeUrl());
    url.searchParams.delete("authkey");

    expect(() => parseWishHistoryUrl(url.toString())).toThrow(
      GachaProxyError,
    );
  });

  it("menolak region yang tidak dikenal", () => {
    expect(() =>
      parseWishHistoryUrl(makeUrl("region-tidak-valid")),
    ).toThrow(GachaProxyError);
  });

  it("menolak URL non-HTTPS", () => {
    expect(() =>
      parseWishHistoryUrl(makeUrl().replace("https://", "http://")),
    ).toThrow(GachaProxyError);
  });
});

describe("buildGachaUrls", () => {
  it("menyusun parameter pagination dan banner dengan benar", () => {
    const config = parseWishHistoryUrl(makeUrl());
    const [url] = buildGachaUrls(config, {
      gachaType: "302",
      endId: "987654321",
      page: 3,
    });
    const parsed = new URL(url!);

    expect(parsed.searchParams.get("authkey")).toBe(
      "secret-test-authkey",
    );
    expect(parsed.searchParams.get("gacha_type")).toBe("302");
    expect(parsed.searchParams.get("size")).toBe("20");
    expect(parsed.searchParams.get("page")).toBe("3");
    expect(parsed.searchParams.get("end_id")).toBe("987654321");
    expect(parsed.searchParams.get("game_biz")).toBe("hk4e_global");
  });
});
