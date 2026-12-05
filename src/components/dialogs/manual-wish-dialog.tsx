"use client";

import { useState, type FormEvent } from "react";
import { CircleExclamationPoint, LoaderCircle, Plus } from "lucide-react";
import { useAccounts } from "@/components/providers/account-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import {
  BANNER_LABELS,
  isBannerType,
  isRarity,
} from "@/lib/wish/constants";
import { getStorageErrorMessage } from "@/lib/wish/errors";
import { getDateTimeLocalValue, toGameTime } from "@/lib/wish/format";
import { addManualWish } from "@/lib/wish/repository";
import {
  BANNER_TYPES,
  type BannerType,
  type ItemType,
  type Rarity,
} from "@/lib/wish/types";

type ManualWishDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function ManualWishDialog({ open, onOpenChange }: ManualWishDialogProps) {
  const { selectedUid } = useAccounts();
  const { showToast } = useToast();
  const [bannerType, setBannerType] = useState<BannerType>("character");
  const [rarity, setRarity] = useState<Rarity>(5);
  const [itemType, setItemType] = useState<ItemType>("Character");
  const [name, setName] = useState("");
  const [uidInput, setUidInput] = useState("");
  const [dateValue, setDateValue] = useState(getDateTimeLocalValue);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function resetState() {
    setBannerType("character");
    setRarity(5);
    setItemType("Character");
    setName("");
    setUidInput("");
    setDateValue(getDateTimeLocalValue());
    setError(null);
    setSubmitting(false);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetState();
    }

    onOpenChange(nextOpen);
  }

  function handleBannerChange(value: string) {
    if (!isBannerType(value)) {
      return;
    }

    setBannerType(value);

    if (value === "character") {
      setItemType("Character");
    } else if (value === "weapon") {
      setItemType("Weapon");
    }
  }

  function handleRarityChange(value: string) {
    const parsed = Number(value);

    if (isRarity(parsed)) {
      setRarity(parsed);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Nama item wajib diisi.");
      return;
    }

    const parsedDate = new Date(dateValue);

    if (Number.isNaN(parsedDate.getTime())) {
      setError("Tanggal dan waktu tidak valid.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const targetUid = selectedUid ?? (uidInput.trim() || undefined);

      await addManualWish({
        uid: targetUid,
        bannerType,
        rarity,
        itemType,
        name: trimmedName,
        time: toGameTime(parsedDate),
      });

      showToast({
        title: "Wish manual ditambahkan",
        description: `${trimmedName} · ${BANNER_LABELS[bannerType]}`,
        variant: "success",
      });

      resetState();
      onOpenChange(false);
    } catch (caughtError) {
      setError(
        getStorageErrorMessage(caughtError) ??
          "Wish manual gagal disimpan. Coba lagi.",
      );
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah wish manual</DialogTitle>
          <DialogDescription>
            Catat wish yang tidak bisa diimpor. Data disimpan lokal di browser.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {selectedUid ? (
            <div className="rounded-2xl border border-line bg-paper-100/70 px-4 py-3 text-xs text-ink-500">
              Disimpan ke akun{" "}
              <span className="font-medium tabular-nums text-ink-900">
                UID {selectedUid}
              </span>
              .
            </div>
          ) : (
            <div>
              <label
                htmlFor="manual-uid"
                className="text-xs font-medium text-ink-700"
              >
                UID (opsional)
              </label>
              <Input
                id="manual-uid"
                value={uidInput}
                onChange={(event) => setUidInput(event.target.value)}
                placeholder="800000000"
                inputMode="numeric"
                className="mt-2"
              />
              <p className="mt-1.5 text-[0.6875rem] leading-5 text-ink-500">
                Kosongkan untuk menyimpan ke akun manual.
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="manual-banner"
                className="text-xs font-medium text-ink-700"
              >
                Banner
              </label>
              <Select
                value={bannerType}
                onValueChange={handleBannerChange}
              >
                <SelectTrigger id="manual-banner" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BANNER_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {BANNER_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label
                htmlFor="manual-rarity"
                className="text-xs font-medium text-ink-700"
              >
                Rarity
              </label>
              <Select
                value={String(rarity)}
                onValueChange={handleRarityChange}
              >
                <SelectTrigger id="manual-rarity" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5★</SelectItem>
                  <SelectItem value="4">4★</SelectItem>
                  <SelectItem value="3">3★</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="manual-item-type"
                className="text-xs font-medium text-ink-700"
              >
                Tipe item
              </label>
              <Select
                value={itemType}
                onValueChange={(value) =>
                  setItemType(value === "Character" ? "Character" : "Weapon")
                }
              >
                <SelectTrigger id="manual-item-type" className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Character">Character</SelectItem>
                  <SelectItem value="Weapon">Weapon</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label
                htmlFor="manual-name"
                className="text-xs font-medium text-ink-700"
              >
                Nama item
              </label>
              <Input
                id="manual-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Furina"
                autoComplete="off"
                className="mt-2"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="manual-date"
              className="text-xs font-medium text-ink-700"
            >
              Tanggal dan waktu
            </label>
            <Input
              id="manual-date"
              type="datetime-local"
              value={dateValue}
              onChange={(event) => setDateValue(event.target.value)}
              className="mt-2"
            />
          </div>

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

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleOpenChange(false)}
              disabled={submitting}
            >
              Batal
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <LoaderCircle aria-hidden className="size-4 animate-spin" />
              ) : (
                <Plus aria-hidden className="size-4" />
              )}
              {submitting ? "Menyimpan..." : "Tambah wish"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export { ManualWishDialog };
