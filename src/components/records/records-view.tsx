"use client";

import { useMemo, useState } from "react";
import {
  CloudDownload,
  Database,
  Info,
  Plus,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  BannerTabs,
  type BannerTabValue,
} from "@/components/records/banner-tabs";
import { FiveStarRecords } from "@/components/records/five-star-records";
import { OrnamentDivider } from "@/components/records/ornament-divider";
import { RecentFiveStars } from "@/components/records/recent-five-stars";
import { SummaryStrip } from "@/components/records/summary-strip";
import { WishList } from "@/components/records/wish-list";
import { WishToolbar } from "@/components/records/wish-toolbar";
import { useAccounts } from "@/components/providers/account-provider";
import { useWishUi } from "@/components/providers/wish-ui-provider";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { useIsClient } from "@/lib/use-is-client";
import { BANNER_LABELS } from "@/lib/wish/constants";
import {
  filterAndSortWishes,
  paginateWishes,
  summarizeWishes,
  type WishFilters,
} from "@/lib/wish/filter";
import {
  deriveFiveStarRecords,
  getBannerSnapshot,
  recentFiveStars,
  PITY_MAX,
} from "@/lib/wish/stats";

const PAGE_SIZE = 50;

const DEFAULT_FILTERS: WishFilters = {
  search: "",
  bannerType: "character",
  rarity: "all",
  sort: "newest",
};

function formatSyncTime(timestamp?: number): string | null {
  if (!timestamp) {
    return null;
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(timestamp));
}

function RecordsSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-[1440px] space-y-3 px-3 pb-8 sm:px-6 lg:px-8"
      aria-hidden
    >
      <div className="h-9 animate-pulse rounded-xl bg-warp-900/70" />
      <div className="recent-panel h-36 animate-pulse rounded-2xl opacity-50" />
      <div className="paper-sheet space-y-4 rounded-2xl p-4">
        <div className="h-9 w-3/4 animate-pulse rounded bg-paper-200" />
        <div className="h-20 animate-pulse rounded-xl bg-paper-100" />
        <div className="h-28 animate-pulse rounded-xl bg-paper-100" />
        <div className="h-48 animate-pulse rounded-xl bg-paper-100" />
      </div>
    </div>
  );
}

function RecordsView() {
  const isClient = useIsClient();

  if (!isClient) {
    return <RecordsSkeleton />;
  }

  return <RecordsContent />;
}

function RecordsContent() {
  const { accounts, selectedUid, loading } = useAccounts();
  const { openImport, openManual } = useWishUi();
  const [filters, setFilters] = useState<WishFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  const wishes = useLiveQuery(
    () =>
      selectedUid
        ? db.wishes.where("uid").equals(selectedUid).toArray()
        : [],
    [selectedUid],
    [],
  );

  const activeBanner = filters.bannerType as BannerTabValue;
  const activeBannerLabel = BANNER_LABELS[activeBanner];
  const activeLabel = activeBannerLabel.replace(" Event", "");

  const tabWishes = useMemo(
    () => wishes.filter((wish) => wish.bannerType === activeBanner),
    [wishes, activeBanner],
  );

  const summary = useMemo(() => summarizeWishes(tabWishes), [tabWishes]);
  const recent = useMemo(() => recentFiveStars(wishes), [wishes]);
  const fiveStarRecords = useMemo(
    () =>
      deriveFiveStarRecords(wishes).filter(
        (record) => record.wish.bannerType === activeBanner,
      ),
    [wishes, activeBanner],
  );
  const filteredWishes = useMemo(
    () => filterAndSortWishes(wishes, filters),
    [wishes, filters],
  );
  const pageData = useMemo(
    () => paginateWishes(filteredWishes, page, PAGE_SIZE),
    [filteredWishes, page],
  );

  const snapshot = getBannerSnapshot(wishes, activeBanner);
  const currentPity = {
    value: snapshot.currentPity,
    max: PITY_MAX[activeBanner],
    unknown: snapshot.isCurrentPityUnknown,
  };

  const hasActiveFilters =
    filters.search.trim() !== "" ||
    filters.rarity !== DEFAULT_FILTERS.rarity ||
    filters.sort !== DEFAULT_FILTERS.sort;
  const hasWishes = wishes.length > 0;
  const selectedAccount = accounts.find(
    (account) => account.uid === selectedUid,
  );
  const lastSync = formatSyncTime(selectedAccount?.lastSyncedAt);

  function handleTabChange(next: BannerTabValue) {
    setFilters((current) => ({ ...current, bannerType: next }));
    setPage(1);
  }

  function handleFilterChange(next: Partial<WishFilters>) {
    setFilters((current) => ({ ...current, ...next }));
    setPage(1);
  }

  function resetFilters() {
    setFilters((current) => ({
      ...DEFAULT_FILTERS,
      bannerType: current.bannerType,
    }));
    setPage(1);
  }

  if (loading) {
    return <RecordsSkeleton />;
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-3 px-3 pb-8 pt-1 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#c9a45c]/20 bg-warp-900/45 px-3 py-2 text-[0.6875rem] text-warp-gold-soft/75 backdrop-blur-sm sm:text-xs">
        <span className="inline-flex items-center gap-1.5">
          <Info aria-hidden className="size-3.5" />
          Data dari riwayat lokal.
        </span>
        <span className="inline-flex items-center gap-1.5 text-paper-50/45">
          <Database aria-hidden className="size-3.5" />
          {lastSync ? `Import terakhir ${lastSync}` : "Penyimpanan lokal"}
        </span>
      </div>

      {!hasWishes ? (
        <section className="paper-sheet page-enter rounded-2xl px-6 py-14 text-center sm:rounded-3xl sm:px-10 sm:py-16">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-[#c9a45c]/40 bg-paper-100 text-rarity-5-deep">
            <ScrollText aria-hidden className="size-6" />
          </span>
          <p className="mt-5 text-[0.6875rem] font-semibold uppercase tracking-[0.26em] text-rarity-5-deep/70">
            Wish Records
          </p>
          <h2 className="mt-2 font-sans font-semibold text-3xl text-ink-900 sm:text-4xl">
            {accounts.length === 0
              ? "Belum ada riwayat wish"
              : "Belum ada wish di akun ini"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-500">
            Import wish history melalui URL authkey, atau tambahkan wish
            manual untuk mulai mencatat.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <Button onClick={openImport}>
              <CloudDownload aria-hidden className="size-4" />
              Import wish history
            </Button>
            <Button variant="secondary" onClick={openManual}>
              <Plus aria-hidden className="size-4" />
              Tambah manual
            </Button>
          </div>
          <p className="mt-6 inline-flex items-center gap-2 text-[0.6875rem] text-ink-300">
            <ShieldCheck aria-hidden className="size-3.5" />
            Authkey hanya diproses di memori dan tidak disimpan.
          </p>
        </section>
      ) : (
        <>
          <RecentFiveStars wishes={recent} />

          <section className="paper-sheet rounded-2xl sm:rounded-3xl">
            <div className="sticky top-16 z-30 rounded-t-2xl border-b border-line bg-paper-50/95 px-2 backdrop-blur-sm sm:rounded-t-3xl sm:px-5">
              <BannerTabs value={activeBanner} onChange={handleTabChange} />
            </div>

            <div className="space-y-4 px-3 pb-5 pt-4 sm:px-5 lg:px-7">
              <SummaryStrip
                summary={summary}
                currentPity={currentPity}
                activeLabel={activeLabel}
              />

              <OrnamentDivider />

              <FiveStarRecords records={fiveStarRecords} />

              <OrnamentDivider />

              <WishToolbar
                filters={filters}
                onChange={handleFilterChange}
                onReset={resetFilters}
                hasActiveFilters={hasActiveFilters}
              />

              <WishList
                items={pageData.items}
                total={pageData.total}
                page={pageData.page}
                totalPages={pageData.totalPages}
                start={pageData.start}
                end={pageData.end}
                bannerLabel={activeBannerLabel}
                tabWishCount={tabWishes.length}
                hasActiveFilters={hasActiveFilters}
                onPageChange={setPage}
                onResetFilters={resetFilters}
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export { RecordsView };
