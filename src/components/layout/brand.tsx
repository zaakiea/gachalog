import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandProps = {
  compact?: boolean;
  className?: string;
};

function Brand({ compact = false, className }: BrandProps) {
  return (
    <Link
      href="/"
      aria-label="Pity Count — kembali ke beranda"
      className={cn(
        "group inline-flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/70 focus-visible:ring-offset-4 focus-visible:ring-offset-abyss-950",
        className,
      )}
    >
      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-gold-400/25 bg-gold-400/10 text-gold-300 transition-colors group-hover:border-gold-300/50 group-hover:text-gold-200">
        <span
          aria-hidden
          className="absolute inset-1 rounded-full border border-gold-400/10"
        />
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="relative size-4"
          fill="currentColor"
        >
          <path d="M12 2.5 14.1 9l6.4 1.6-5.2 4.3 1.6 6.6-4.9-3.7-4.9 3.7 1.6-6.6-5.2-4.3L10 9 12 2.5Z" />
        </svg>
      </span>
      <span className={cn(compact ? "hidden sm:block" : "block")}>
        <span className="block font-sans font-semibold text-xl leading-none tracking-wide text-parchment-50">
          Pity Count
        </span>
        {compact ? null : (
          <span className="mt-1 block text-[0.625rem] uppercase tracking-[0.3em] text-parchment-100/35">
            Genshin wish history
          </span>
        )}
      </span>
    </Link>
  );
}

export { Brand };
