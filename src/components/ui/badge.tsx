import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "default"
  | "gold"
  | "success"
  | "warning"
  | "danger"
  | "rarity5"
  | "rarity4"
  | "rarity3"
  | "outline";

const variantClasses: Record<BadgeVariant, string> = {
  default: "border-line bg-paper-100 text-ink-500",
  gold: "border-[#c9a45c]/40 bg-[#f5ead0] text-rarity-5-deep",
  success: "border-emerald-300 bg-emerald-50 text-emerald-700",
  warning: "border-amber-300 bg-amber-50 text-amber-700",
  danger: "border-rose-300 bg-rose-50 text-rose-700",
  rarity5: "border-[#c9a45c]/45 bg-[#f5ead0] text-rarity-5-deep",
  rarity4: "border-[#b89adf]/45 bg-[#f1eafb] text-rarity-4-deep",
  rarity3: "border-[#9dc3de]/55 bg-[#eaf3fa] text-rarity-3-deep",
  outline: "border-line bg-transparent text-ink-500",
};

type BadgeProps = ComponentPropsWithoutRef<"span"> & {
  variant?: BadgeVariant;
};

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide whitespace-nowrap",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}

export { Badge, type BadgeProps, type BadgeVariant };
