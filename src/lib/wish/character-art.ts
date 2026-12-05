import rawCharacterArt from "@/data/character-art.json";
import { normalizeItemName } from "@/lib/wish/item-assets";

export type CharacterArt = {
  name: string;
  slug: string;
  card: string;
  icon: string;
};

type CharacterArtData = {
  generatedAt: string;
  source: string;
  cdn: string;
  characters: CharacterArt[];
};

const artData = rawCharacterArt as unknown as CharacterArtData;
const charactersByName = new Map<string, CharacterArt>();

for (const character of artData.characters) {
  const key = normalizeItemName(character.name);

  if (key && !charactersByName.has(key)) {
    charactersByName.set(key, character);
  }
}

export function getCharacterArt(name: string): CharacterArt | null {
  const key = normalizeItemName(name);

  if (!key) {
    return null;
  }

  return charactersByName.get(key) ?? null;
}

export function getCharacterCardUrl(name: string): string | null {
  return getCharacterArt(name)?.card ?? null;
}

export function getCharacterIconUrl(name: string): string | null {
  return getCharacterArt(name)?.icon ?? null;
}

export function getCharacterArtSource(): string {
  return artData.source;
}
