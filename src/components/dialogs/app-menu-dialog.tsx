"use client";

import { useRef, useState, type ChangeEvent } from "react";
import {
  Check,
  CloudDownload,
  Download,
  Info,
  LoaderCircle,
  Plus,
  Trash,
  Upload,
  UserRound,
} from "lucide-react";
import { useAccounts } from "@/components/providers/account-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { downloadJson } from "@/lib/download";
import { getStorageErrorMessage } from "@/lib/wish/errors";
import {
  getBackupData,
  importBackupText,
} from "@/lib/wish/repository";

type AppMenuDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenImport: () => void;
  onOpenManual: () => void;
  onOpenClear: () => void;
};

type BusyState = "export" | "import" | null;

function formatAccountDate(timestamp?: number): string {
  if (!timestamp) {
    return "Belum pernah import";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(timestamp));
}

function AppMenuDialog({
  open,
  onOpenChange,
  onOpenImport,
  onOpenManual,
  onOpenClear,
}: AppMenuDialogProps) {
  const { accounts, selectedUid, setSelectedUid } = useAccounts();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState<BusyState>(null);

  async function handleSelectAccount(uid: string) {
    await setSelectedUid(uid);
    onOpenChange(false);
  }

  async function handleExport() {
    setBusy("export");

    try {
      const data = await getBackupData();

      if (data.accounts.length === 0 && data.wishes.length === 0) {
        showToast({
          title: "Belum ada data",
          description: "Import wish history terlebih dahulu.",
        });
        return;
      }

      const date = new Date().toISOString().slice(0, 10);
      downloadJson(`pity-count-backup-${date}.json`, data);
      showToast({
        title: "Backup dibuat",
        description: `${data.wishes.length.toLocaleString("id-ID")} wish dari ${data.accounts.length} akun.`,
        variant: "success",
      });
      onOpenChange(false);
    } catch (error) {
      showToast({
        title: "Backup gagal",
        description:
          getStorageErrorMessage(error) ??
          "Coba lagi beberapa saat lagi.",
        variant: "error",
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      showToast({
        title: "File terlalu besar",
        description: "Ukuran backup maksimal 25 MB.",
        variant: "error",
      });
      return;
    }

    setBusy("import");

    try {
      const text = await file.text();
      const result = await importBackupText(text);

      showToast({
        title: "Backup dipulihkan",
        description: `${result.wishes.toLocaleString("id-ID")} wish dari ${result.accounts} akun digabung.`,
        variant: "success",
      });
      onOpenChange(false);
    } catch (error) {
      showToast({
        title: "Backup tidak valid",
        description:
          getStorageErrorMessage(error) ??
          (error instanceof Error
            ? error.message
            : "File backup tidak dapat dibaca."),
        variant: "error",
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Akun & data</DialogTitle>
          <DialogDescription>
            Pilih akun, import wish, atau kelola backup lokal.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-rarity-5-deep/75">
              Akun
            </p>
            <span className="text-[0.6875rem] text-ink-300">
              {accounts.length} UID
            </span>
          </div>

          <div className="scrollbar-slim mt-2 max-h-52 space-y-1.5 overflow-y-auto pr-1">
            {accounts.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line bg-paper-50/70 px-4 py-4 text-center text-xs text-ink-500">
                Belum ada akun. Import wish history untuk memulai.
              </p>
            ) : (
              accounts.map((account) => {
                const active = account.uid === selectedUid;

                return (
                  <button
                    key={account.uid}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      void handleSelectAccount(account.uid);
                    }}
                    className={
                      active
                        ? "flex w-full items-center gap-3 rounded-xl border border-[#c9a45c]/60 bg-[#f5ead0] px-3 py-2.5 text-left"
                        : "flex w-full items-center gap-3 rounded-xl border border-line bg-paper-50 px-3 py-2.5 text-left transition-colors hover:border-[#c9a45c]/40 hover:bg-paper-100"
                    }
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#c9a45c]/35 bg-paper-100 text-rarity-5-deep">
                      <UserRound aria-hidden className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium tabular-nums text-ink-900">
                        UID {account.uid}
                      </span>
                      <span className="mt-0.5 block truncate text-[0.6875rem] text-ink-500">
                        {account.server} ·{" "}
                        {formatAccountDate(account.lastSyncedAt)}
                      </span>
                    </span>
                    {active ? (
                      <Check
                        aria-hidden
                        className="size-4 shrink-0 text-rarity-5-deep"
                      />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="mt-4 space-y-2 border-t border-line pt-4">
          <Button
            type="button"
            variant="secondary"
            className="h-auto w-full justify-start gap-3 px-4 py-3 text-left"
            onClick={onOpenImport}
            disabled={busy !== null}
          >
            <CloudDownload
              aria-hidden
              className="size-4 text-rarity-5-deep"
            />
            <span className="flex-1">
              <span className="block text-sm">Import wish</span>
              <span className="mt-0.5 block text-[0.6875rem] font-normal text-ink-500">
                Ambil riwayat dari URL authkey
              </span>
            </span>
          </Button>

          <Button
            type="button"
            variant="secondary"
            className="h-auto w-full justify-start gap-3 px-4 py-3 text-left"
            onClick={onOpenManual}
            disabled={busy !== null}
          >
            <Plus aria-hidden className="size-4 text-rarity-5-deep" />
            <span className="flex-1">
              <span className="block text-sm">Tambah wish manual</span>
              <span className="mt-0.5 block text-[0.6875rem] font-normal text-ink-500">
                Catat wish tanpa URL authkey
              </span>
            </span>
          </Button>

          <Button
            type="button"
            variant="secondary"
            className="h-auto w-full justify-start gap-3 px-4 py-3 text-left"
            onClick={handleExport}
            disabled={busy !== null}
          >
            {busy === "export" ? (
              <LoaderCircle
                aria-hidden
                className="size-4 animate-spin text-rarity-5-deep"
              />
            ) : (
              <Download
                aria-hidden
                className="size-4 text-rarity-5-deep"
              />
            )}
            <span className="flex-1">
              <span className="block text-sm">Export backup</span>
              <span className="mt-0.5 block text-[0.6875rem] font-normal text-ink-500">
                Simpan seluruh akun dan riwayat ke JSON
              </span>
            </span>
          </Button>

          <Button
            type="button"
            variant="secondary"
            className="h-auto w-full justify-start gap-3 px-4 py-3 text-left"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy !== null}
          >
            {busy === "import" ? (
              <LoaderCircle
                aria-hidden
                className="size-4 animate-spin text-rarity-5-deep"
              />
            ) : (
              <Upload
                aria-hidden
                className="size-4 text-rarity-5-deep"
              />
            )}
            <span className="flex-1">
              <span className="block text-sm">Import backup</span>
              <span className="mt-0.5 block text-[0.6875rem] font-normal text-ink-500">
                Gabungkan data dari file JSON
              </span>
            </span>
          </Button>

          <Button
            type="button"
            variant="danger"
            className="h-auto w-full justify-start gap-3 px-4 py-3 text-left"
            onClick={onOpenClear}
            disabled={busy !== null}
          >
            <Trash aria-hidden className="size-4" />
            <span className="flex-1">
              <span className="block text-sm">Hapus semua data</span>
              <span className="mt-0.5 block text-[0.6875rem] font-normal text-rose-600/70">
                Menghapus akun dan riwayat dari browser
              </span>
            </span>
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            aria-label="Pilih file backup JSON"
            className="sr-only"
            onChange={handleImportFile}
          />
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-line bg-paper-100/70 px-4 py-3 text-[0.6875rem] leading-5 text-ink-500">
          <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          <p>
            Backup tidak menyertakan authkey. Gambar karakter berasal dari
            Prydwen, ikon weapon dari Enka Network, dan metadata dari Yatta.
            Semua aset game tetap milik HoYoverse. Pity Count v0.3.0 ·
            fan-made.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { AppMenuDialog };
