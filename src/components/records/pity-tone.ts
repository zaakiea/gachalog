import type { PityTone } from "@/lib/wish/stats";

const pityToneClass: Record<PityTone, string> = {
  safe: "text-pity-safe",
  warning: "text-pity-warning",
  danger: "text-pity-danger",
};

const pityToneLabel: Record<PityTone, string> = {
  safe: "aman",
  warning: "waspada",
  danger: "kritis",
};

export { pityToneClass, pityToneLabel };
