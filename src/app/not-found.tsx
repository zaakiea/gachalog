import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="page-enter w-full max-w-xl p-8 text-center sm:p-10">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-[#c9a45c]/40 bg-paper-100 text-rarity-5-deep">
          <Compass aria-hidden className="size-5" />
        </span>
        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.3em] text-rarity-5-deep/75">
          404
        </p>
        <h1 className="mt-2 font-sans font-semibold text-3xl text-ink-900">
          Halaman tidak ditemukan
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-ink-500">
          Halaman yang Anda tuju tidak tersedia. Aplikasi ini hanya memiliki
          satu halaman Wish History.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">
            Kembali ke Wish History
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </Button>
      </Card>
    </div>
  );
}
