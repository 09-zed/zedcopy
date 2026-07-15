import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold", className)}>
      <span className="relative flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-brand/60 text-brand-foreground shadow-premium">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-4"
          aria-hidden="true"
        >
          <path
            d="M4 12L10 6M4 12L10 18M4 12H20"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-[15px] tracking-tight">Zedcopy</span>
    </span>
  );
}
