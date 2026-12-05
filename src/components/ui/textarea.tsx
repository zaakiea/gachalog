import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: ComponentPropsWithoutRef<"textarea">) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full resize-y rounded-2xl border border-line bg-paper-50 px-4 py-3 text-sm leading-6 text-ink-900 placeholder:text-ink-300 transition-colors focus:border-[#c9a45c] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]/20 disabled:cursor-not-allowed disabled:bg-paper-100 disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
