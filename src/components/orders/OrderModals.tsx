import { Check, Copy, Download, ExternalLink, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";

import { Artwork, SmartImage } from "@/components/Artwork";
import { Btn } from "@/components/kit";
import { Modal } from "@/components/Modal";
import { QrArt } from "@/components/QrArt";
import { useStore } from "@/context/StoreContext";
import { THEMES, VA_HOLDER, VA_NUMBER } from "@/data/constants";
import type { Booking, ThemeKey } from "@/types";
import { downloadArtworkJpg } from "@/utils/download";
import { formatJadwal, formatRupiah } from "@/utils/format";
import { InvoiceDocument } from "./InvoiceDocument";

interface BaseProps {
  booking: Booking | null;
  onClose: () => void;
}

export function PaymentModal({ booking, onClose }: BaseProps) {
  const { setBookingStatus } = useStore();
  if (!booking) return null;

  const copyVa = async () => {
    try {
      await navigator.clipboard.writeText(VA_NUMBER.replace(/\s/g, ""));
      toast.success("Nomor VA disalin.");
    } catch {
      toast.error("Gagal menyalin. Salin nomor secara manual.");
    }
  };

  const confirmPayment = () => {
    if (booking.status !== "Pending") {
      toast.error("Pesanan ini sudah tidak menunggu pembayaran.");
      return onClose();
    }
    const res = setBookingStatus(booking.id, "Paid");
    if (!res.ok) return void toast.error(res.error);
    toast.success(`Pembayaran ${booking.id} berhasil dikonfirmasi.`);
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Simulasi Pembayaran"
      subtitle="Mode demo — tidak ada dana yang benar-benar berpindah."
      footer={
        <>
          <Btn variant="outline" onClick={onClose}>
            Nanti Saja
          </Btn>
          <Btn variant="bronze" onClick={confirmPayment}>
            <Check className="size-4" /> Konfirmasi Pembayaran Berhasil
          </Btn>
        </>
      }
    >
      <dl className="grid grid-cols-2 gap-3 rounded-xl bg-secondary p-4 text-sm">
        <div>
          <dt className="text-[11px] text-muted-foreground">ID Invoice</dt>
          <dd className="font-mono font-semibold">{booking.id}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted-foreground">Metode</dt>
          <dd className="font-semibold">{booking.paymentMethod}</dd>
        </div>
        <div className="col-span-2 border-t border-border pt-3">
          <dt className="text-[11px] text-muted-foreground">Nominal Total</dt>
          <dd className="font-display text-3xl font-semibold">{formatRupiah(booking.totalPrice)}</dd>
        </div>
      </dl>

      {booking.paymentMethod === "QRIS Instant" ? (
        <div className="mt-5 flex flex-col items-center">
          <div className="rounded-2xl border border-border bg-card p-3 shadow-card">
            <QrArt value={`${booking.id}-${booking.totalPrice}`} className="size-52" />
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">Scan dengan aplikasi e-wallet atau m-banking Anda.</p>
        </div>
      ) : (
        <div className="mt-5 rounded-2xl bg-primary p-5 text-primary-foreground">
          <p className="text-[11px] tracking-[0.18em] text-primary-foreground/70 uppercase">Virtual Account</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xl font-semibold tracking-wider sm:text-2xl">{VA_NUMBER}</p>
            <button
              type="button"
              onClick={() => void copyVa()}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 text-xs font-semibold transition-colors hover:bg-primary-foreground/25"
            >
              <Copy className="size-3.5" /> Salin
            </button>
          </div>
          <p className="mt-3 text-xs text-primary-foreground/75">a.n. {VA_HOLDER}</p>
        </div>
      )}
    </Modal>
  );
}

export function InvoiceModal({ booking, onClose }: BaseProps) {
  const { state } = useStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!booking) return null;
  const client = state.users.find((u) => u.id === booking.userId);

  return (
    <>
      <Modal
        open
        onClose={onClose}
        title="Invoice Resmi"
        subtitle={booking.id}
        size="lg"
        footer={
          <>
            <Btn variant="outline" onClick={onClose}>
              Tutup
            </Btn>
            <Btn onClick={() => window.print()}>
              <Printer className="size-4" /> Cetak / Simpan PDF
            </Btn>
          </>
        }
      >
        <InvoiceDocument booking={booking} client={client} />
      </Modal>
      {mounted
        ? createPortal(
            <div className="print-root">
              <InvoiceDocument booking={booking} client={client} />
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

export function GalleryModal({ booking, onClose }: BaseProps) {
  if (!booking) return null;
  const code = booking.id.slice(-4);
  const custom = booking.galleryUrls;
  const themeAt = (i: number): ThemeKey => THEMES[i % THEMES.length] ?? "warm";

  const download = (theme: ThemeKey, filename: string) => {
    void downloadArtworkJpg(theme, booking.packageName, booking.clientName, filename).then(() =>
      toast.success(`${filename} diunduh.`),
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Galeri Digital"
      subtitle={`${booking.packageName} • ${formatJadwal(booking.date, booking.slot)}`}
      size="xl"
      footer={
        <Btn variant="outline" onClick={onClose}>
          Tutup
        </Btn>
      }
    >
      {custom.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {custom.map((url, i) => (
            <figure key={`${url}-${i}`} className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="aspect-[4/3] bg-secondary">
                <SmartImage src={url} theme={themeAt(i)} title={booking.packageName} subtitle={`Foto ${i + 1}`} alt={`Foto galeri ${i + 1}`} className="size-full object-cover" />
              </div>
              <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                <span className="truncate font-mono text-muted-foreground">Foto {String(i + 1).padStart(2, "0")}</span>
                <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 font-semibold text-bronze hover:text-bronze-hover">
                  Buka Link → <ExternalLink className="size-3" />
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {(["warm", "noir", "daylight", "rose", "sage", "cobalt"] as const).map((theme, i) => {
            const filename = `IMG_${code}_${String(i + 1).padStart(2, "0")}.JPG`;
            return (
              <figure key={theme} className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="aspect-[4/3] bg-secondary">
                  <Artwork theme={theme} title={booking.packageName} subtitle={booking.clientName} alt={`Hasil edit ${filename}`} className="size-full object-cover" />
                </div>
                <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                  <span className="truncate font-mono text-muted-foreground">{filename}</span>
                  <button type="button" onClick={() => download(theme, filename)} className="inline-flex shrink-0 items-center gap-1 font-semibold text-bronze hover:text-bronze-hover">
                    <Download className="size-3" /> Unduh
                  </button>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
