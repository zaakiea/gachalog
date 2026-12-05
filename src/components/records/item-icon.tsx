"use client";

import { useState } from "react";
import Image from "next/image";
import { ItemPlaceholder } from "@/components/records/item-placeholder";
import { getCharacterIconUrl } from "@/lib/wish/character-art";
import {
  getItemAsset,
  getItemIconUrl,
} from "@/lib/wish/item-assets";
import type { ItemType, Rarity } from "@/lib/wish/types";
import { cn } from "@/lib/utils";

type ItemIconProps = {
  itemId?: string;
  name: string;
  rarity: Rarity;
  itemType: ItemType;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
};

const sizeStyles = {
  sm: "size-10",
  md: "size-12",
  lg: "size-14",
  xl: "size-16",
};

const sizePixels = {
  sm: 40,
  md: 48,
  lg: 56,
  xl: 64,
};

const rarityFrameStyles: Record<Rarity, string> = {
  5: "border-[#c9a45c]/60 bg-[#f5ead0]",
  4: "border-[#b89adf]/60 bg-[#f1eafb]",
  3: "border-[#9dc3de]/60 bg-[#eaf3fa]",
};

function ItemIcon({
  itemId,
  name,
  rarity,
  itemType,
  size = "md",
  className,
}: ItemIconProps) {
  const asset = getItemAsset({ itemId, name });
  const enkaIconUrl = getItemIconUrl(asset);
  const characterIconUrl =
    itemType === "Character" ? getCharacterIconUrl(name) : null;
  const candidates = [characterIconUrl, enkaIconUrl].filter(
    (url): url is string => Boolean(url),
  );
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const src = candidates.find((url) => !failedUrls.includes(url));
  const usePrydwen = Boolean(characterIconUrl && src === characterIconUrl);

  if (!src) {
    return (
      <ItemPlaceholder
        name={name}
        rarity={rarity}
        itemType={itemType}
        size={size === "xl" ? "lg" : size}
        className={className}
      />
    );
  }

  const pixels = sizePixels[size];

  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border",
        rarityFrameStyles[rarity],
        sizeStyles[size],
        className,
      )}
    >
      <Image
        src={src}
        alt=""
        width={pixels}
        height={pixels}
        sizes={`${pixels}px`}
        loading="lazy"
        className={cn(
          "h-full w-full",
          usePrydwen ? "object-cover" : "object-contain p-0.5",
        )}
        onError={() =>
          setFailedUrls((current) =>
            current.includes(src) ? current : [...current, src],
          )
        }
      />
    </span>
  );
}

export { ItemIcon };
