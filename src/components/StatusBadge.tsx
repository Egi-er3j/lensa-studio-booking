import type { BookingStatus } from "@/types";
import { cn } from "@/lib/utils";

// Status colors are fixed by the brand spec, so they are named here once and reused everywhere.
const STYLES: Record<BookingStatus, string> = {
  Pending: "bg-amber-50 text-amber-800 border-amber-200",
  Paid: "bg-blue-50 text-blue-800 border-blue-200",
  Editing: "bg-purple-50 text-purple-800 border-purple-200",
  Selesai: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Dibatalkan: "bg-stone-100 text-stone-500 border-stone-200",
};

export function StatusBadge({ status, className }: { status: BookingStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        STYLES[status],
        className,
      )}
    >
      {status}
    </span>
  );
}

export function StrategyBadge({ weekend, label }: { weekend: boolean; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        weekend ? "border-amber-200 bg-amber-50 text-amber-800" : "border-emerald-200 bg-emerald-50 text-emerald-800",
      )}
    >
      {label}
    </span>
  );
}
