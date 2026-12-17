import { Aperture } from "lucide-react";

import { StatusBadge } from "@/components/StatusBadge";
import { STUDIO } from "@/data/constants";
import type { Booking, User } from "@/types";
import { formatRupiah, formatRupiahSigned, formatTanggal } from "@/utils/format";
import { getAddons } from "@/utils/pricing";

/** The printable invoice. Rendered inside the modal and again in the print-only root. */
export function InvoiceDocument({ booking, client }: { booking: Booking; client: User | undefined }) {
  const addons = getAddons(booking.addonIds);
  const weekend = booking.strategyAmount >= 0;
  return (
    <div className="bg-card text-foreground">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Aperture className="size-5" strokeWidth={1.75} />
          </span>
          <div>
            <p className="font-display text-2xl leading-tight font-semibold">{STUDIO.name}</p>
            <p className="text-xs text-muted-foreground">{STUDIO.address}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">Invoice</p>
          <p className="font-mono text-sm font-semibold">{booking.id}</p>
          <StatusBadge status={booking.status} className="mt-1.5" />
        </div>
      </div>

      <div className="grid gap-5 py-5 sm:grid-cols-2">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">Ditagihkan Kepada</p>
          <p className="mt-1.5 text-sm font-semibold">{booking.clientName}</p>
          {client ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              {client.email}
              <br />
              {client.phone}
            </p>
          ) : null}
        </div>
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">Detail Sesi</p>
          <p className="mt-1.5 text-sm font-semibold">{booking.roomName}</p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {formatTanggal(booking.date)}
            <br />
            {booking.slot} WITA • {booking.paymentMethod}
          </p>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-y border-border text-left text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            <th className="py-2.5 font-semibold">Rincian</th>
            <th className="py-2.5 text-right font-semibold">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-border">
            <td className="py-3">
              <p className="font-semibold">{booking.packageName}</p>
              <p className="text-xs text-muted-foreground">Paket {booking.category}</p>
            </td>
            <td className="py-3 text-right font-medium">{formatRupiah(booking.basePrice)}</td>
          </tr>
          {addons.map((a) => (
            <tr key={a.id} className="border-b border-border">
              <td className="py-3">
                <p className="font-medium">{a.name}</p>
                <p className="text-xs text-muted-foreground">Add-on • {a.description}</p>
              </td>
              <td className="py-3 text-right font-medium">{formatRupiah(a.price)}</td>
            </tr>
          ))}
          <tr className="border-b border-border">
            <td className={`py-3 font-semibold ${weekend ? "text-amber-700" : "text-emerald-700"}`}>{booking.strategyLabel}</td>
            <td className={`py-3 text-right font-semibold ${weekend ? "text-amber-700" : "text-emerald-700"}`}>
              {formatRupiahSigned(booking.strategyAmount)}
            </td>
          </tr>
        </tbody>
      </table>

      <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-secondary px-5 py-4">
        <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Total Pembayaran</p>
        <p className="font-display text-3xl font-semibold">{formatRupiah(booking.totalPrice)}</p>
      </div>

      {booking.notes ? (
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">Catatan sesi:</span> {booking.notes}
        </p>
      ) : null}

      <div className="mt-6 border-t border-border pt-4 text-center">
        <p className="font-display text-base italic">Terima kasih telah mempercayakan momen Anda kepada {STUDIO.name}.</p>
        <p className="mt-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground">{STUDIO.credit}</p>
      </div>
    </div>
  );
}
