import {
  ChevronLeft,
  ChevronRight,
  SearchX,
  Swords,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { ItemIcon } from "@/components/records/item-icon";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BANNER_LABELS } from "@/lib/wish/constants";
import { formatWishTime } from "@/lib/wish/format";
import type { WishRecord } from "@/lib/wish/types";
import { cn } from "@/lib/utils";

type WishListProps = {
  items: WishRecord[];
  total: number;
  page: number;
  totalPages: number;
  start: number;
  end: number;
  bannerLabel: string;
  tabWishCount: number;
  hasActiveFilters: boolean;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
};

const rarityBadge: Record<WishRecord["rarity"], BadgeVariant> = {
  3: "rarity3",
  4: "rarity4",
  5: "rarity5",
};

const rarityRowStyles: Record<WishRecord["rarity"], string> = {
  3: "border-l-rarity-3/55 bg-rarity-3/[0.035] hover:bg-rarity-3/[0.07]",
  4: "border-l-rarity-4/65 bg-rarity-4/[0.05] hover:bg-rarity-4/[0.09]",
  5: "border-l-rarity-5/80 bg-rarity-5/[0.07] hover:bg-rarity-5/[0.12]",
};

function WishList({
  items,
  total,
  page,
  totalPages,
  start,
  end,
  bannerLabel,
  tabWishCount,
  hasActiveFilters,
  onPageChange,
  onResetFilters,
}: WishListProps) {
  const isTabEmpty = tabWishCount === 0;

  return (
    <section
      aria-labelledby="wish-list-heading"
      className="rounded-2xl border border-line bg-paper-50/70"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div>
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-rarity-5-deep/75">
            {bannerLabel} Records
          </p>
          <h2
            id="wish-list-heading"
            className="mt-1 font-sans font-semibold text-xl tracking-wide text-ink-900"
          >
            Daftar wish
          </h2>
          <p className="mt-0.5 text-xs text-ink-500">
            {total.toLocaleString("id-ID")} hasil
            {hasActiveFilters ? " · filter aktif" : ""}
          </p>
        </div>
        {hasActiveFilters ? (
          <Badge variant="gold">Filter aktif</Badge>
        ) : null}
      </div>

      {isTabEmpty && !hasActiveFilters ? (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <span className="flex size-11 items-center justify-center rounded-full border border-line bg-paper-100 text-ink-500">
            <SearchX aria-hidden className="size-5" />
          </span>
          <p className="mt-4 text-base font-medium text-ink-900">
            Belum ada wish di tab ini
          </p>
          <p className="mt-1 max-w-sm text-sm leading-6 text-ink-500">
            Pilih tab lain atau import riwayat untuk banner ini.
          </p>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-14 text-center">
          <span className="flex size-11 items-center justify-center rounded-full border border-line bg-paper-100 text-ink-500">
            <SearchX aria-hidden className="size-5" />
          </span>
          <p className="mt-4 text-base font-medium text-ink-900">
            Tidak ada wish yang cocok
          </p>
          <p className="mt-1 max-w-sm text-sm leading-6 text-ink-500">
            Coba kata kunci lain atau reset filter untuk menampilkan semua
            wish.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={onResetFilters}
          >
            Reset filter
          </Button>
        </div>
      ) : (
        <ul aria-label="Daftar wish">
          {items.map((wish) => {
            const TypeIcon: LucideIcon =
              wish.itemType === "Character" ? UserRound : Swords;

            return (
              <li
                key={wish.id}
                data-rarity={wish.rarity}
                className={cn(
                  "flex flex-wrap items-center gap-3 border-b border-b-line/80 border-l-2 px-4 py-3 transition-colors last:border-b-0 sm:flex-nowrap sm:px-5",
                  rarityRowStyles[wish.rarity],
                )}
              >
                <ItemIcon
                  itemId={wish.itemId}
                  name={wish.name}
                  rarity={wish.rarity}
                  itemType={wish.itemType}
                  size="sm"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-base font-medium text-ink-900">
                      {wish.name}
                    </p>
                    {wish.source === "manual" ? (
                      <Badge
                        variant="outline"
                        className="px-2 py-0 text-[9px]"
                      >
                        Manual
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-ink-500">
                    <TypeIcon aria-hidden className="size-3.5 shrink-0" />
                    {BANNER_LABELS[wish.bannerType]} · {wish.itemType}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-300 sm:hidden">
                    {formatWishTime(wish.time)}
                  </p>
                </div>

                <div className="ml-auto flex shrink-0 items-center gap-2 sm:ml-0">
                  <span className="hidden text-xs text-ink-500 tabular-nums sm:block">
                    {formatWishTime(wish.time)}
                  </span>
                  <Badge variant={rarityBadge[wish.rarity]}>
                    {wish.rarity}★
                  </Badge>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {total > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5">
          <p className="text-xs text-ink-500">
            {start.toLocaleString("id-ID")}–
            {end.toLocaleString("id-ID")} dari{" "}
            {total.toLocaleString("id-ID")}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
            >
              <ChevronLeft aria-hidden className="size-3.5" />
              Sebelumnya
            </Button>
            <span className="text-xs text-ink-500 tabular-nums">
              {page} / {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
            >
              Berikutnya
              <ChevronRight aria-hidden className="size-3.5" />
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export { WishList };
