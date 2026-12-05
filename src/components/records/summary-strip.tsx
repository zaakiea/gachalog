import {
  pityToneClass,
  pityToneLabel,
} from "@/components/records/pity-tone";
import { ProgressBar } from "@/components/records/progress-bar";
import type { WishSummary } from "@/lib/wish/filter";
import { getPityTone } from "@/lib/wish/stats";
import { cn } from "@/lib/utils";

type CurrentPity = {
  value: number;
  max: number;
  unknown: boolean;
};

type SummaryStripProps = {
  summary: WishSummary;
  currentPity: CurrentPity;
  activeLabel: string;
};

function SummaryStrip({
  summary,
  currentPity,
  activeLabel,
}: SummaryStripProps) {
  const items = [
    {
      label: "Total wish",
      value: summary.total.toLocaleString("id-ID"),
      className: "text-ink-900",
    },
    {
      label: "5★",
      value: summary.fiveStar.toLocaleString("id-ID"),
      className: "text-rarity-5-deep",
    },
    {
      label: "4★",
      value: summary.fourStar.toLocaleString("id-ID"),
      className: "text-rarity-4-deep",
    },
    {
      label: "3★",
      value: summary.threeStar.toLocaleString("id-ID"),
      className: "text-rarity-3-deep",
    },
  ];

  const pityTone = getPityTone(currentPity.value, currentPity.max);

  return (
    <div
      id="pity-summary"
      role="group"
      aria-label={`Ringkasan wish dan pity ${activeLabel}`}
      className="overflow-hidden rounded-2xl border border-line bg-paper-50/70"
    >
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-4 py-3 sm:grid-cols-4">
        {items.map((item, index) => (
          <div
            key={item.label}
            className={cn(
              "min-w-0",
              index > 0 && "sm:border-l sm:border-line sm:pl-4",
            )}
          >
            <dt className="truncate text-[0.6875rem] uppercase tracking-[0.18em] text-ink-500">
              {item.label}
            </dt>
            <dd
              className={cn(
                "mt-1 font-sans font-semibold text-2xl leading-none tabular-nums",
                item.className,
              )}
            >
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="border-t border-line bg-paper-100/45 px-4 py-3.5">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-ink-500">
          Pity · {activeLabel}
        </p>
        <p className="mt-1 flex items-baseline gap-1">
          <span
            title={`Status ${pityToneLabel[pityTone]}`}
            className={cn(
              "font-sans font-semibold text-2xl leading-none tabular-nums",
              pityToneClass[pityTone],
            )}
          >
            {currentPity.value}
            {currentPity.unknown ? "*" : ""}
            <span className="sr-only">
              , status {pityToneLabel[pityTone]}
            </span>
          </span>
          <span className="text-xs font-medium text-ink-500">
            / {currentPity.max}
          </span>
        </p>

        <ProgressBar
          value={currentPity.value}
          max={currentPity.max}
          label={`Pity ${activeLabel}: ${currentPity.value} dari ${currentPity.max}`}
          className="mt-3 h-3"
        />

        {currentPity.unknown ? (
          <p className="mt-2 text-[0.625rem] leading-4 text-ink-300">
            * Pity sebenarnya bisa lebih tinggi karena awal riwayat tidak
            tercatat.
          </p>
        ) : null}
      </div>
    </div>
  );
}

export { SummaryStrip };
