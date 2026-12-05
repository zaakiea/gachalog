"use client";

import type { ButtonHTMLAttributes, ElementType } from "react";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border border-[#b08b4d] bg-linear-to-b from-[#f3e2b2] to-[#d4b06c] text-[#2c2417] shadow-[0_10px_24px_-14px_rgba(120,90,35,0.8)] hover:brightness-[1.03]",
  secondary:
    "border border-line bg-paper-50 text-ink-900 hover:border-[#c9a45c]/60 hover:bg-paper-100",
  ghost:
    "border border-transparent text-ink-500 hover:bg-ink-900/5 hover:text-ink-900",
  outline:
    "border border-[#c9a45c]/55 bg-transparent text-rarity-5-deep hover:bg-[#c9a45c]/10",
  danger:
    "border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 gap-2 rounded-xl px-3.5 text-xs",
  md: "h-10 gap-2 rounded-xl px-4 text-sm",
  lg: "h-11 gap-2.5 rounded-2xl px-5 text-sm",
  icon: "size-10 rounded-xl",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
};

function Button({
  className,
  variant = "primary",
  size = "md",
  asChild = false,
  type,
  ...props
}: ButtonProps) {
  const Comp: ElementType = asChild ? Slot.Root : "button";

  return (
    <Comp
      {...props}
      type={asChild ? undefined : (type ?? "button")}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-medium transition-[background,color,border-color,filter] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] disabled:pointer-events-none disabled:opacity-45",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
    />
  );
}

export { Button, type ButtonProps, type ButtonSize, type ButtonVariant };
