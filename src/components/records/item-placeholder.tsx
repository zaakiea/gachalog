import { Star } from "lucide-react";
import type { ItemType, Rarity } from "@/lib/wish/types";
import { cn } from "@/lib/utils";

type ItemPlaceholderProps = {
  name: string;
  rarity: Rarity;
  itemType: ItemType;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const rarityStyles: Record<Rarity, string> = {
  5: "from-[#f8e7b8] via-[#ddb972] to-[#8a641f] text-[#382810] border-[#c9a45c]",
  4: "from-[#f0e6fc] via-[#c8abe9] to-[#7149a6] text-[#2d1c49] border-[#b89adf]",
  3: "from-[#eaf4fc] via-[#afd0e7] to-[#4f82a8] text-[#1d364a] border-[#9dc3de]",
};

const sizeStyles = {
  sm: "size-10 rounded-xl text-[13px]",
  md: "size-12 rounded-2xl text-base",
  lg: "size-16 rounded-2xl text-xl",
};

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "?";
  }

  if (parts.length === 1) {
    return parts[0]!.slice(0, 2).toUpperCase();
  }

  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function ItemPlaceholder({
  name,
  rarity,
  size = "md",
  className,
}: ItemPlaceholderProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden border font-sans font-semibold uppercase shadow-inner",
        "bg-linear-to-br",
        rarityStyles[rarity],
        sizeStyles[size],
        className,
      )}
    >
      <span className="absolute inset-0.5 rounded-[inherit] border border-white/35" />
      <span className="relative drop-shadow-sm">{getInitials(name)}</span>
      {rarity === 5 ? (
        <Star
          aria-hidden
          className="absolute right-1 top-1 size-2.5 fill-current opacity-80"
        />
      ) : null}
    </span>
  );
}

export { ItemPlaceholder };
