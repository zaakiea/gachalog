"use client";

import { useRef, useState } from "react";
import {
  ChevronDown,
  CircleCheck,
  CircleExclamationPoint,
  CloudDownload,
  Download,
  LoaderCircle,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { getStorageErrorMessage } from "@/lib/wish/errors";
import {
  importWishHistory,
  WishImportError,
  type WishImportProgress,
} from "@/lib/wish/import";
import { saveImportedWishes } from "@/lib/wish/repository";

const HELPER_COMMAND =
  'powershell -ExecutionPolicy Bypass -File "$HOME/Downloads/get-wish-url.ps1"';

type ImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type ImportSummary = {
  uid: string;
  inserted: number;
  duplicates: number;
  total: number;
};

type ImportPhase = "idle" | "loading" | "success" | "error";

function ImportDialog({ open, onOpenChange }: ImportDialogProps) {
  const { showToast } = useToast();
  const abortRef = useRef<AbortController | null>(null);
  const [url, setUrl] = useState("");
  const [phase, setPhase] = useState<ImportPhase>("idle");
  const [progress, setProgress] = useState<WishImportProgress | null>(null);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isLoading = phase === "loading";

  function resetState() {
    setUrl("");
    setPhase("idle");
    setProgress(null);
    setSummary(null);
    setError(null);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      abortRef.current?.abort();
      abortRef.current = null;
      resetState();
    }

    onOpenChange(nextOpen);
  }

  async function handleImport() {
    const trimmedUrl = url.trim();

    if (!trimmedUrl) {
      setError("Tempel URL wish history terlebih dahulu.");
      setPhase("error");
      return;
    }

    if (!trimmedUrl.includes("authkey=")) {
      setError(
        "URL tidak mengandung authkey. Salin ulang URL lengkap dari game.",
      );
      setPhase("error");
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("loading");
    setError(null);
    setSummary(null);

    try {
      const result = await importWishHistory(trimmedUrl, {
        signal: controller.signal,
        onProgress: setProgress,
      });

      const saved = await saveImportedWishes(
        result.uid,
        result.region,
        result.records,
      );

      setSummary({
        uid: result.uid,
        inserted: saved.inserted,
        duplicates: saved.duplicates,
        total: saved.total,
      });
      setPhase("success");
      setUrl("");
      showToast({
        title: "Import selesai",
        description: `${saved.inserted} wish baru ditambahkan untuk UID ${result.uid}.`,
        variant: "success",
      });
    } catch (caughtError) {
      if (
        caughtError instanceof DOMException &&
        caughtError.name === "AbortError"
      ) {
        setPhase("idle");
        setProgress(null);
        showToast({
          title: "Import dibatalkan",
          description: "Tidak ada data yang disimpan.",
        });
        return;
      }

      setPhase("error");
      setError(
        getStorageErrorMessage(caughtError) ??
          (caughtError instanceof WishImportError ||
          caughtError instanceof Error
            ? caughtError.message
            : "Import gagal. Coba lagi beberapa saat lagi."),
      );
    } finally {
      abortRef.current = null;
    }
  }

  async function copyHelperCommand() {
    try {
      await navigator.clipboard.writeText(HELPER_COMMAND);
      showToast({
        title: "Perintah disalin",
        description: "Tempel di PowerShell untuk menjalankan helper.",
        variant: "success",
      });
    } catch {
      showToast({
        title: "Gagal menyalin",
        description: "Salin perintah dari kotak di bawah secara manual.",
        variant: "error",
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import wish history</DialogTitle>
          <DialogDescription>
            Tempel URL wish history dari game. Riwayat diambil per halaman,
            lalu disimpan secara lokal di browser.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="wish-history-url"
              className="text-xs font-medium text-ink-700"
            >
              URL wish history
            </label>
            <Textarea
              id="wish-history-url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              disabled={isLoading}
              aria-describedby="wish-history-help"
              placeholder="https://...getGachaLog?authkey=..."
              className="mt-2 min-h-24 text-xs"
              spellCheck={false}
            />
            <p
              id="wish-history-help"
              className="mt-2 flex items-start gap-2 text-[0.6875rem] leading-5 text-ink-500"
            >
              <ShieldCheck
                aria-hidden
                className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
              />
              Authkey hanya diproses di memori dan tidak disimpan.
            </p>
          </div>

          <details className="group rounded-2xl border border-line bg-paper-50/70">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs font-medium text-ink-700 transition-colors hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                <Terminal
                  aria-hidden
                  className="size-4 text-rarity-5-deep"
                />
                Belum punya URL? Cara mendapatkan
              </span>
              <ChevronDown
                aria-hidden
                className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180"
              />
            </summary>

            <div className="border-t border-line p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-rarity-5-deep/75">
                  Langkah
                </p>
                <Badge variant="outline">Windows PC</Badge>
              </div>
              <ol className="mt-2 space-y-1.5 text-xs leading-5 text-ink-500">
                <li>
                  1. Buka Wish History di Genshin Impact dan tunggu riwayat
                  tampil.
                </li>
                <li>
                  2. Unduh helper, lalu jalankan perintah di PowerShell.
                </li>
                <li>3. URL otomatis tersalin. Tempel di kolom atas.</li>
              </ol>

              <div className="mt-3 flex flex-wrap gap-2">
                <Button asChild variant="secondary" size="sm">
                  <a href="/tools/get-wish-url.ps1" download>
                    <Download aria-hidden className="size-4" />
                    Unduh helper
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={copyHelperCommand}
                >
                  <Terminal aria-hidden className="size-4" />
                  Salin perintah
                </Button>
              </div>

              <p className="mt-3 text-[0.6875rem] text-ink-500">
                Jalankan di PowerShell:
              </p>
              <code className="mt-1 block overflow-x-auto rounded-lg border border-warp-700 bg-warp-950 px-3 py-2 font-mono text-[0.6875rem] leading-5 text-paper-50/75">
                {HELPER_COMMAND}
              </code>
              <p className="mt-2 text-[0.6875rem] leading-5 text-ink-500">
                Jika folder unduhan berbeda, sesuaikan path pada perintah.
              </p>
              <p className="mt-2 text-[0.6875rem] leading-5 text-ink-500">
                Jika Windows memblokir script, jalankan{" "}
                <code className="text-ink-700">
                  Unblock-File &quot;$HOME/Downloads/get-wish-url.ps1&quot;
                </code>
                .
              </p>
              <p className="mt-2 flex items-start gap-2 text-[0.6875rem] leading-5 text-ink-500">
                <ShieldCheck
                  aria-hidden
                  className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                />
                Helper hanya membaca cache lokal dan memvalidasi URL ke
                server resmi HoYoverse. Tidak ada data yang diunggah ke pihak
                ketiga.
              </p>
            </div>
          </details>

          {isLoading ? (
            <div
              role="status"
              className="flex items-center gap-3 rounded-2xl border border-[#c9a45c]/30 bg-[#f5ead0]/60 px-4 py-3"
            >
              <LoaderCircle
                aria-hidden
                className="size-4 shrink-0 animate-spin text-rarity-5-deep"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-ink-900">
                  Mengambil {progress?.label ?? "riwayat"}...
                </p>
                <p className="mt-0.5 text-[0.6875rem] text-ink-500">
                  Halaman {progress?.page ?? 1} · {progress?.fetched ?? 0} wish
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => abortRef.current?.abort()}
              >
                Batal
              </Button>
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-700"
            >
              <CircleExclamationPoint
                aria-hidden
                className="mt-0.5 size-4 shrink-0"
              />
              <p>{error}</p>
            </div>
          ) : null}

          {summary ? (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-emerald-700">
                <CircleCheck aria-hidden className="size-4" />
                <p className="text-sm font-medium">Import selesai</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="success">
                  {summary.inserted.toLocaleString("id-ID")} baru
                </Badge>
                <Badge variant="outline">
                  {summary.duplicates.toLocaleString("id-ID")} duplikat
                </Badge>
                <Badge variant="gold">
                  UID {summary.uid}
                </Badge>
              </div>
              <p className="mt-3 text-[0.6875rem] leading-5 text-ink-500">
                Total {summary.total.toLocaleString("id-ID")} wish diproses.
                Riwayat tersimpan di browser ini.
              </p>
            </div>
          ) : null}
        </div>

        <DialogFooter>
          {phase === "success" ? (
            <Button onClick={() => handleOpenChange(false)}>Selesai</Button>
          ) : (
            <>
              <Button
                variant="secondary"
                onClick={() => handleOpenChange(false)}
                disabled={isLoading}
              >
                Tutup
              </Button>
              <Button onClick={handleImport} disabled={isLoading}>
                {isLoading ? (
                  <LoaderCircle
                    aria-hidden
                    className="size-4 animate-spin"
                  />
                ) : (
                  <CloudDownload aria-hidden className="size-4" />
                )}
                {isLoading ? "Mengimport..." : "Import"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { ImportDialog };
