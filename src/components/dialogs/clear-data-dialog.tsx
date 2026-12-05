"use client";

import { useState } from "react";
import { LoaderCircle, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { getStorageErrorMessage } from "@/lib/wish/errors";
import { clearAllData } from "@/lib/wish/repository";

type ClearDataDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function ClearDataDialog({ open, onOpenChange }: ClearDataDialogProps) {
  const { showToast } = useToast();
  const [clearing, setClearing] = useState(false);

  async function handleClear() {
    setClearing(true);

    try {
      await clearAllData();
      showToast({
        title: "Data dihapus",
        description: "Seluruh akun dan riwayat wish telah dihapus.",
        variant: "success",
      });
      onOpenChange(false);
    } catch (error) {
      showToast({
        title: "Gagal menghapus data",
        description:
          getStorageErrorMessage(error) ??
          "Coba lagi beberapa saat lagi.",
        variant: "error",
      });
    } finally {
      setClearing(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus semua data?</DialogTitle>
          <DialogDescription>
            Seluruh akun dan riwayat wish yang tersimpan di browser ini akan
            dihapus permanen.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs leading-5 text-rose-700">
          Pastikan Anda sudah membuat backup JSON dari menu data. Tindakan ini
          tidak dapat dibatalkan.
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary" disabled={clearing}>
              Batal
            </Button>
          </DialogClose>
          <Button
            variant="danger"
            onClick={handleClear}
            disabled={clearing}
          >
            {clearing ? (
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
            ) : (
              <Trash aria-hidden className="size-4" />
            )}
            {clearing ? "Menghapus..." : "Hapus semua data"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { ClearDataDialog };
