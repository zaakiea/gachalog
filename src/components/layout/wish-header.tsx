"use client";

import { CloudDownload, UserRound } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { useAccounts } from "@/components/providers/account-provider";
import { useWishUi } from "@/components/providers/wish-ui-provider";
import { Button } from "@/components/ui/button";

function WishHeader() {
  const { openImport, openMenu } = useWishUi();
  const { selectedUid } = useAccounts();

  return (
    <header className="sticky top-0 z-40 border-b border-[#c9a45c]/20 bg-warp-950/85 backdrop-blur-xl">
      <div className="mx-auto grid h-16 w-full max-w-[1440px] grid-cols-[auto_1fr_auto] items-center gap-2 px-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center">
          <Brand compact />
        </div>

        <h1 className="truncate text-center font-sans font-semibold text-base tracking-[0.06em] text-paper-50 sm:text-xl">
          Wish Records Statistics
        </h1>

        <div className="flex items-center justify-end gap-1.5 sm:gap-2">
          <Button
            onClick={openImport}
            size="sm"
            className="hidden sm:inline-flex"
          >
            <CloudDownload aria-hidden className="size-4" />
            Import
          </Button>

          <Button
            onClick={openImport}
            size="icon"
            className="sm:hidden"
            aria-label="Import wish history"
          >
            <CloudDownload aria-hidden className="size-4" />
          </Button>

          <button
            type="button"
            onClick={openMenu}
            aria-label="Akun dan menu data"
            className="flex items-center gap-2 rounded-full border border-[#c9a45c]/35 bg-warp-800/70 p-1 transition-colors hover:border-[#c9a45c]/60 hover:bg-warp-700/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] sm:pr-3"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-linear-to-br from-[#f0ddae] to-[#bf9a55] text-[#2c2417]">
              <UserRound aria-hidden className="size-4" />
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-[0.5625rem] uppercase tracking-[0.18em] text-paper-50/45">
                Akun
              </span>
              <span className="block max-w-28 truncate text-[0.75rem] text-paper-50/85">
                {selectedUid ? `UID ${selectedUid}` : "Belum ada"}
              </span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

export { WishHeader };
