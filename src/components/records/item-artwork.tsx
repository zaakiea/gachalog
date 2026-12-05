"use client";

import { useState } from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import { ItemPlaceholder } from "@/components/records/item-placeholder";
import {
  getCharacterCardUrl,
  getCharacterIconUrl,
} from "@/lib/wish/character-art";
import {
  getItemAsset,
  getItemIconUrl,
} from "@/lib/wish/item-assets";
import type { ItemType, Rarity } from "@/lib/wish/types";
import { cn } from "@/lib/utils";

type ItemArtworkProps = {
  itemId?: string;
  name: string;
  rarity: Rarity;
  itemType: ItemType;
  sizes: string;
  className?: string;
};

type ArtworkCandidate = {
  url: string;
  mode: "portrait" | "icon";
};

const rarityFrameStyles: Record<Rarity, string> = {
  5: "border-[#c9a45c]/60 bg-linear-to-br from-[#f5ead0] to-[#ead6a8]",
  4: "border-[#b89adf]/60 bg-linear-to-br from-[#f1eafb] to-[#e3d4f6]",
  3: "border-[#9dc3de]/60 bg-linear-to-br from-[#eaf3fa] to-[#d7e9f5]",
};

function ItemArtwork({
  itemId,
  name,
  rarity,
  itemType,
  sizes,
  className,
}: ItemArtworkProps) {
  const asset = getItemAsset({ itemId, name });
  const enkaIconUrl = getItemIconUrl(asset);
  const characterCardUrl =
    itemType === "Character" ? getCharacterCardUrl(name) : null;
  const characterIconUrl =
    itemType === "Character" ? getCharacterIconUrl(name) : null;
  const candidates: ArtworkCandidate[] = [];
  const seen = new Set<string>();

  function addCandidate(url: string | null, mode: ArtworkCandidate["mode"]) {
    if (!url || seen.has(url)) return;
    seen.add(url);
    candidates.push({ url, mode });
  }

  addCandidate(characterCardUrl, "portrait");
  addCandidate(characterIconUrl, "icon");
  addCandidate(enkaIconUrl, "icon");

  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const active = candidates.find(
    (candidate) => !failedUrls.includes(candidate.url),
  );

  if (!active) {
    return (
      <ItemPlaceholder
        name={name}
        rarity={rarity}
        itemType={itemType}
        size="lg"
        className={cn("size-full rounded-[inherit] border-0", className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden rounded-xl border",
        rarityFrameStyles[rarity],
        className,
      )}
    >
      <Image
        src={active.url}
        alt=""
        fill
        sizes={sizes}
        loading="lazy"
        className={
          active.mode === "portrait"
            ? "object-cover object-top"
            : "object-contain p-1.5"
        }
        onError={() =>
          setFailedUrls((current) =>
            current.includes(active.url)
              ? current
              : [...current, active.url],
          )
        }
      />
      {active.mode === "portrait" ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-warp-950/55 to-transparent"
        />
      ) : null}
      {rarity === 5 ? (
        <Star
          aria-hidden
          className="absolute right-1 top-1 size-2.5 fill-[#7a5a20] text-[#7a5a20] drop-shadow-sm"
        />
      ) : null}
    </span>
  );
}

export { ItemArtwork };
