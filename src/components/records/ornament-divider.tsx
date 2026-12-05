import { cn } from "@/lib/utils";

type OrnamentDividerProps = {
  className?: string;
};

function OrnamentDivider({ className }: OrnamentDividerProps) {
  return (
    <div
      aria-hidden
      className={cn("flex items-center gap-3 py-2", className)}
    >
      <span className="h-px flex-1 bg-linear-to-r from-transparent to-[#c9a45c]/50" />
      <span className="size-1.5 rotate-45 border border-[#c9a45c]/80 bg-paper-50" />
      <span className="size-1 rotate-45 bg-[#c9a45c]/60" />
      <span className="size-1.5 rotate-45 border border-[#c9a45c]/80 bg-paper-50" />
      <span className="h-px flex-1 bg-linear-to-l from-transparent to-[#c9a45c]/50" />
    </div>
  );
}

export { OrnamentDivider };
