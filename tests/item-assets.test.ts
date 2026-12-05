import { describe, expect, it } from "vitest";
import {
  getItemAsset,
  getItemIconUrl,
  getItemSplashUrl,
  normalizeItemName,
} from "@/lib/wish/item-assets";

describe("item assets", () => {
  it("mencari karakter berdasarkan itemId", () => {
    const asset = getItemAsset({ itemId: "10000089", name: "Furina" });

    expect(asset?.name).toBe("Furina");
    expect(asset?.type).toBe("Character");
    expect(asset?.splash).toBe("UI_Gacha_AvatarImg_Furina");
  });

  it("mencari weapon berdasarkan itemId", () => {
    const asset = getItemAsset({ itemId: "15502", name: "Amos' Bow" });

    expect(asset?.name).toBe("Amos' Bow");
    expect(asset?.type).toBe("Weapon");
    expect(asset?.icon).toBe("UI_EquipIcon_Bow_Amos");
    expect(asset?.splash).toBeNull();
  });

  it("mencari berdasarkan nama saat itemId tidak ada", () => {
    const asset = getItemAsset({ name: "Kamisato Ayaka" });

    expect(asset?.id).toBe("10000002");
  });

  it("menormalkan nama dengan spasi, apostrof, dan kapital", () => {
    expect(normalizeItemName("Kamisato Ayaka")).toBe("kamisatoayaka");
    expect(normalizeItemName("Amos' Bow")).toBe("amosbow");
    expect(
      getItemAsset({ name: "Amos’ Bow" })?.id,
    ).toBe("15502");
  });

  it("mengembalikan null untuk item yang tidak dikenal", () => {
    expect(
      getItemAsset({ itemId: "99999999", name: "Item Tidak Ada" }),
    ).toBeNull();
  });

  it("membuat URL ikon dan splash", () => {
    const furina = getItemAsset({ name: "Furina" });

    expect(getItemIconUrl(furina)).toBe(
      "https://enka.network/ui/UI_AvatarIcon_Furina.png",
    );
    expect(getItemSplashUrl(furina)).toBe(
      "https://enka.network/ui/UI_Gacha_AvatarImg_Furina.png",
    );
  });
});
