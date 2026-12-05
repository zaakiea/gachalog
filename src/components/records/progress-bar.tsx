import { cn } from "@/lib/utils";

type ProgressBarProps = {
  value: number;
  max: number;
  label: string;
  className?: string;
};

function ProgressBar({ value, max, label, className }: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const safeValue = Math.min(safeMax, Math.max(0, value));
  const percentage = (safeValue / safeMax) * 100;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={safeValue}
      aria-valuetext={`${safeValue} dari ${safeMax}`}
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-paper-200 shadow-[inset_0_1px_2px_rgba(58,45,25,0.12)]",
        className,
      )}
    >
      <div
        className="h-full rounded-full bg-linear-to-r from-[#b8924b] via-[#d0ad68] to-[#ead49c] transition-[width] duration-500"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export { ProgressBar };
