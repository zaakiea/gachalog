"use client";

import { useRef, type KeyboardEvent } from "react";
import { BANNER_LABELS } from "@/lib/wish/constants";
import { BANNER_TYPES, type BannerType } from "@/lib/wish/types";
import { cn } from "@/lib/utils";

type BannerTabValue = BannerType;

type BannerTabsProps = {
  value: BannerTabValue;
  onChange: (value: BannerTabValue) => void;
};

const tabs: Array<{ value: BannerTabValue; label: string }> = BANNER_TYPES.map(
  (type) => ({
    value: type,
    label: BANNER_LABELS[type].replace(" Event", ""),
  }),
);

function BannerTabs({ value, onChange }: BannerTabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    const nextTab = tabs[nextIndex]!;
    onChange(nextTab.value);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Filter banner"
      className="scrollbar-slim flex w-full min-w-0 gap-1 overflow-x-auto"
    >
      {tabs.map((tab, index) => {
        const active = tab.value === value;

        return (
          <button
            key={tab.value}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "relative shrink-0 whitespace-nowrap px-3 py-3 text-xs font-medium uppercase tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c]",
              active
                ? "text-rarity-5-deep"
                : "text-ink-500 hover:text-ink-900",
            )}
          >
            {tab.label}
            {active ? (
              <span
                aria-hidden
                className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-linear-to-r from-transparent via-[#c9a45c] to-transparent"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export { BannerTabs, type BannerTabValue };
