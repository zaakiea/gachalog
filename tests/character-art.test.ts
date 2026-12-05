import { describe, expect, it } from "vitest";
import {
  getCharacterArt,
  getCharacterCardUrl,
  getCharacterIconUrl,
} from "@/lib/wish/character-art";

describe("character art", () => {
  it("mencari karakter berdasarkan nama", () => {
    const furina = getCharacterArt("Furina");

    expect(furina?.slug).toBe("furina");
    expect(furina?.card).toContain("furina_card.webp");
    expect(furina?.icon).toContain("furina_icon.webp");
  });

  it("menangani nama multi-kata dan tanda baca", () => {
    expect(getCharacterArt("Hu Tao")?.slug).toBe("hu-tao");
    expect(getCharacterArt("Kamisato Ayaka")?.slug).toBe("kamisato-ayaka");
  });

  it("mengembalikan null untuk karakter yang tidak dikenal", () => {
    expect(getCharacterArt("Karakter Fiktif")).toBeNull();
  });

  it("membuat URL card dan icon", () => {
    expect(getCharacterCardUrl("Furina")).toBe(
      "https://cdn.prydwen.gg/images/genshin-impact/characters/furina_card.webp",
    );
    expect(getCharacterIconUrl("Furina")).toBe(
      "https://cdn.prydwen.gg/images/genshin-impact/characters/furina_icon.webp",
    );
  });
});
