import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ItemIcon } from "@/components/records/item-icon";
import {
  pityToneClass,
  pityToneLabel,
} from "@/components/records/pity-tone";
import { ProgressBar } from "@/components/records/progress-bar";
import { BANNER_LABELS } from "@/lib/wish/constants";
import { formatWishTime } from "@/lib/wish/format";
import { getPityTone, type FiveStarRecord } from "@/lib/wish/stats";
import { cn } from "@/lib/utils";

type FiveStarRecordsProps = {
  records: FiveStarRecord[];
};

function FiveStarRecords({ records }: FiveStarRecordsProps) {
  return (
    <section aria-labelledby="five-star-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="five-star-heading"
          className="font-sans font-semibold text-2xl tracking-wide text-ink-900"
        >
          Riwayat 5★
        </h2>
        <Badge variant="rarity5">
          {records.length.toLocaleString("id-ID")} hasil
        </Badge>
      </div>

      {records.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-paper-50/60 px-5 py-8 text-center">
          <span className="mx-auto flex size-10 items-center justify-center rounded-full border border-line bg-paper-100 text-rarity-5-deep">
            <Star aria-hidden className="size-4" />
          </span>
          <p className="mt-3 text-sm font-medium text-ink-900">
            Belum ada 5★ pada tab ini
          </p>
          <p className="mt-1 text-xs text-ink-500">
            Ganti tab atau import riwayat yang lebih lengkap.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {records.map((record) => {
            const pityTone = getPityTone(record.pulls, record.pityMax);

            return (
              <div
                key={record.wish.id}
                className="rounded-2xl border border-line bg-paper-50/80 p-3"
              >
                <div className="flex items-center gap-3">
                  <ItemIcon
                    itemId={record.wish.itemId}
                    name={record.wish.name}
                    rarity={5}
                    itemType={record.wish.itemType}
                    size="xl"
                    className="ring-1 ring-[#c9a45c]/30"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-base font-medium text-ink-900">
                        {record.wish.name}
                      </p>
                      <Badge variant="rarity5">5★</Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-500">
                      {BANNER_LABELS[record.wish.bannerType]} ·{" "}
                      {formatWishTime(record.wish.time)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="flex items-baseline justify-end gap-1 font-sans font-semibold leading-none">
                      <span
                        title={`Status ${pityToneLabel[pityTone]}`}
                        className={cn(
                          "text-3xl tabular-nums",
                          pityToneClass[pityTone],
                        )}
                      >
                        {record.pulls}
                        <span className="sr-only">
                          , status {pityToneLabel[pityTone]}
                        </span>
                      </span>
                      <span className="text-xs font-medium text-ink-300 tabular-nums">
                        / {record.pityMax}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[0.625rem] uppercase tracking-[0.18em] text-ink-300">
                      pull
                    </p>
                  </div>
                </div>

                <ProgressBar
                  value={record.pulls}
                  max={record.pityMax}
                  label={`Pull ke-${record.pulls} dari ${record.pityMax} untuk ${record.wish.name}`}
                  className="mt-3 h-2.5"
                />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export { FiveStarRecords };
