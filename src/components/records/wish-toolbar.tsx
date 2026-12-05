"use client";

import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { isRarity } from "@/lib/wish/constants";
import type { WishFilters } from "@/lib/wish/filter";
import type { Rarity } from "@/lib/wish/types";

type WishToolbarProps = {
  filters: WishFilters;
  onChange: (next: Partial<WishFilters>) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
};

function WishToolbar({
  filters,
  onChange,
  onReset,
  hasActiveFilters,
}: WishToolbarProps) {
  return (
    <div className="rounded-2xl border border-line bg-paper-50/70 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300"
          />
          <Input
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value })}
            aria-label="Cari nama item"
            placeholder="Cari nama item..."
            className="pl-9"
          />
        </div>

        <div className="w-[calc(50%-0.25rem)] sm:w-36">
          <Select
            value={String(filters.rarity)}
            onValueChange={(value) => {
              if (value === "all") {
                onChange({ rarity: "all" });
                return;
              }

              const rarity = Number(value);

              if (isRarity(rarity)) {
                onChange({ rarity: rarity as Rarity });
              }
            }}
          >
            <SelectTrigger aria-label="Filter rarity">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua rarity</SelectItem>
              <SelectItem value="5">5★</SelectItem>
              <SelectItem value="4">4★</SelectItem>
              <SelectItem value="3">3★</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-[calc(50%-0.25rem)] sm:w-36">
          <Select
            value={filters.sort}
            onValueChange={(value) =>
              onChange({
                sort: value === "oldest" ? "oldest" : "newest",
              })
            }
          >
            <SelectTrigger aria-label="Urutan wish">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Terbaru</SelectItem>
              <SelectItem value="oldest">Terlama</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onReset}
            aria-label="Reset filter"
            className="shrink-0"
          >
            <X aria-hidden className="size-4" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export { WishToolbar };
