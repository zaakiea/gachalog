import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

function Input({ className, ...props }: ComponentPropsWithoutRef<"input">) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-xl border border-line bg-paper-50 px-3.5 text-sm text-ink-900 placeholder:text-ink-300 transition-colors focus:border-[#c9a45c] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]/20 disabled:cursor-not-allowed disabled:bg-paper-100 disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
