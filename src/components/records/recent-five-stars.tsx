import { Star } from "lucide-react";
import { ItemArtwork } from "@/components/records/item-artwork";
import { BANNER_LABELS } from "@/lib/wish/constants";
import type { WishRecord } from "@/lib/wish/types";

type RecentFiveStarsProps = {
  wishes: WishRecord[];
};

function RecentFiveStars({ wishes }: RecentFiveStarsProps) {
  if (wishes.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="5★ terbaru"
      className="recent-panel overflow-hidden rounded-2xl px-4 py-4 sm:px-5"
    >
      <div className="relative flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="flex items-center gap-1.5 text-[0.6875rem] uppercase tracking-[0.24em] text-warp-gold-soft/70">
            <Star aria-hidden className="size-3 fill-current" />
            Recent 5★
          </p>
          <h2 className="mt-1 font-sans font-semibold text-xl tracking-wide text-paper-50">
            5★ terbaru
          </h2>
        </div>
        <span className="rounded-full border border-warp-gold/30 bg-warp-gold/10 px-2.5 py-0.5 text-[0.625rem] uppercase tracking-[0.18em] text-warp-gold-soft/80">
          Maks 15
        </span>
      </div>

      <div className="scrollbar-slim relative mt-3 flex gap-3 overflow-x-auto pb-2">
        {wishes.map((wish) => (
          <div
            key={wish.id}
            className="flex w-[104px] shrink-0 flex-col items-center gap-1.5"
          >
            <ItemArtwork
              itemId={wish.itemId}
              name={wish.name}
              rarity={5}
              itemType={wish.itemType}
              sizes="104px"
              className="aspect-[3/4] w-full ring-1 ring-warp-gold/40 ring-offset-2 ring-offset-warp-900"
            />
            <p
              className="w-full truncate text-center text-xs text-paper-50/90"
              title={wish.name}
            >
              {wish.name}
            </p>
            <p className="w-full truncate text-center text-[0.6875rem] text-paper-50/40">
              {BANNER_LABELS[wish.bannerType]}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export { RecentFiveStars };
