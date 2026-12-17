import { Building2, CalendarDays, Check, CreditCard, FileText, Images, NotebookPen, Sparkles, UserRound } from "lucide-react";

import { Btn, cardClass } from "@/components/kit";
import { StatusBadge } from "@/components/StatusBadge";
import { cn } from "@/lib/utils";
import type { Booking, BookingStatus } from "@/types";
import { formatJadwal, formatRupiah } from "@/utils/format";
import { getAddons } from "@/utils/pricing";

const STEPS: BookingStatus[] = ["Pending", "Paid", "Editing", "Selesai"];

export function ProgressTracker({ status }: { status: BookingStatus }) {
  if (status === "Dibatalkan") {
    return (
      <p className="rounded-xl border border-stone-200 bg-stone-100 px-4 py-2.5 text-xs font-medium text-stone-500">
        Pesanan dibatalkan — slot jadwal telah dibuka kembali.
      </p>
    );
  }
  const current = STEPS.indexOf(status);
  return (
    <ol className="flex items-start" aria-label={`Progres pesanan: ${status}`}>
      {STEPS.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step} className="relative flex flex-1 flex-col items-center">
            {i > 0 ? (
              <span className={cn("absolute top-3.5 right-1/2 h-0.5 w-full -translate-y-1/2", done ? "bg-bronze" : "bg-border")} aria-hidden="true" />
            ) : null}
            <span
              className={cn(
                "relative z-10 flex size-7 items-center justify-center rounded-full border-2 text-[11px] font-bold",
                i < current && "border-bronze bg-bronze text-bronze-foreground",
                i === current && "border-primary bg-primary text-primary-foreground",
                i > current && "border-border bg-card text-muted-foreground",
              )}
            >
              {i < current ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
            </span>
            <span className={cn("mt-1.5 text-[11px] font-semibold", done ? "text-foreground" : "text-muted-foreground")}>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Info({ icon: Icon, label, value }: { icon: typeof UserRound; label: string; value: string }) {
  return (
    <div className="flex min-w-0 gap-2.5">
      <Icon className="mt-0.5 size-4 shrink-0 text-bronze" />
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p className="text-sm font-medium break-words">{value}</p>
      </div>
    </div>
  );
}

interface OrderCardProps {
  booking: Booking;
  onPay: () => void;
  onCancel: () => void;
  onGallery: () => void;
  onInvoice: () => void;
}

export function OrderCard({ booking, onPay, onCancel, onGallery, onInvoice }: OrderCardProps) {
  const addons = getAddons(booking.addonIds);
  return (
    <article data-testid={`order-${booking.id}`} className={cn(cardClass, "card-lift overflow-hidden")}>
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 border-b border-border bg-secondary/40 px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-muted-foreground">{booking.id}</span>
            <StatusBadge status={booking.status} />
          </div>
          <h3 className="mt-1 truncate font-display text-xl font-semibold">{booking.packageName}</h3>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[11px] text-muted-foreground">Total</p>
          <p className="font-display text-xl font-semibold">{formatRupiah(booking.totalPrice)}</p>
        </div>
      </header>

      <div className="space-y-5 p-5">
        <ProgressTracker status={booking.status} />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Info icon={UserRound} label="Klien" value={booking.clientName} />
          <Info icon={Building2} label="Ruang Studio" value={booking.roomName} />
          <Info icon={CalendarDays} label="Jadwal" value={formatJadwal(booking.date, booking.slot)} />
          <Info icon={CreditCard} label="Metode Bayar" value={booking.paymentMethod} />
          <Info icon={Sparkles} label="Add-On" value={addons.length ? addons.map((a) => a.name).join(", ") : "Tanpa add-on"} />
          <Info icon={NotebookPen} label="Catatan Sesi" value={booking.notes || "—"} />
        </div>

        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          {booking.status === "Pending" ? (
            <>
              <Btn variant="bronze" onClick={onPay}>
                Bayar Sekarang
              </Btn>
              <Btn variant="danger" onClick={onCancel}>
                Batalkan
              </Btn>
            </>
          ) : null}
          {booking.status === "Selesai" ? (
            <Btn variant="ink" onClick={onGallery}>
              <Images className="size-4" /> Lihat Galeri
            </Btn>
          ) : null}
          <Btn variant="outline" onClick={onInvoice}>
            <FileText className="size-4" /> Invoice
          </Btn>
        </div>
      </div>
    </article>
  );
}
