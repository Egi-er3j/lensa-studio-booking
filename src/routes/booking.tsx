import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Building2, CalendarDays, Check, Clock, CreditCard, PackageOpen, QrCode, ReceiptText } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Btn, btnClass, cardClass, EmptyState, Field, inputClass, textareaClass } from "@/components/kit";
import { Protected } from "@/components/Protected";
import { StrategyBadge } from "@/components/StatusBadge";
import { useStore } from "@/context/StoreContext";
import { ADDONS, PAYMENT_METHODS, SLOTS } from "@/data/constants";
import { cn } from "@/lib/utils";
import type { PaymentMethod } from "@/types";
import { addDays, formatRupiah, formatRupiahSigned, formatTanggal, isValidIsoDate, todayWITA } from "@/utils/format";
import { computePricing, isSlotTaken, sumAddons } from "@/utils/pricing";

interface BookingSearch {
  paket?: string;
  ruang?: string;
}

export const Route = createFileRoute("/booking")({
  validateSearch: (search: Record<string, unknown>): BookingSearch => {
    const out: BookingSearch = {};
    const paket = search["paket"];
    const ruang = search["ruang"];
    if (typeof paket === "string" && paket) out.paket = paket;
    if (typeof ruang === "string" && ruang) out.ruang = ruang;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Booking Sesi — LensaStudio" },
      { name: "description", content: "Pilih paket, ruang studio, tanggal, dan jam sesi foto dengan slot real-time serta ringkasan invoice otomatis." },
      { property: "og:title", content: "Booking Sesi — LensaStudio" },
      { property: "og:description", content: "Booking engine LensaStudio: anti-double booking dan tarif dinamis weekday/akhir pekan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <Protected>
      <BookingPage />
    </Protected>
  ),
});

const PAYMENT_INFO: Record<PaymentMethod, { icon: typeof QrCode; text: string }> = {
  "QRIS Instant": { icon: QrCode, text: "Scan dari e-wallet atau m-banking apa pun." },
  "Transfer Bank VA": { icon: CreditCard, text: "Transfer ke nomor Virtual Account studio." },
};

function StepCard({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  return (
    <section className={cn(cardClass, "p-5 sm:p-6")}>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {step}
        </span>
        <h2 className="font-display text-lg font-semibold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function BookingPage() {
  const { state, currentUser, createBooking } = useStore();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const today = todayWITA();

  const [clientName, setClientName] = useState(currentUser?.name ?? "");
  const [packageId, setPackageId] = useState(
    () => state.packages.find((p) => p.id === search.paket)?.id ?? state.packages[0]?.id ?? "",
  );
  const [roomId, setRoomId] = useState(() => state.rooms.find((r) => r.id === search.ruang)?.id ?? state.rooms[0]?.id ?? "");
  const [date, setDate] = useState(() => addDays(today, 1));
  const [slot, setSlot] = useState("");
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [payment, setPayment] = useState<PaymentMethod>("QRIS Instant");
  const [notes, setNotes] = useState("");

  // Follow the catalog's "Pilih & Booking" / "Booking di Ruang Ini" links.
  useEffect(() => {
    if (search.paket && state.packages.some((p) => p.id === search.paket)) setPackageId(search.paket);
  }, [search.paket, state.packages]);
  useEffect(() => {
    if (search.ruang && state.rooms.some((r) => r.id === search.ruang)) setRoomId(search.ruang);
  }, [search.ruang, state.rooms]);

  const pkg = state.packages.find((p) => p.id === packageId) ?? state.packages[0];
  const room = state.rooms.find((r) => r.id === roomId) ?? state.rooms[0];
  const dateValid = isValidIsoDate(date) && date >= today;

  const takenSlots = useMemo(
    () => new Set(room && dateValid ? SLOTS.filter((s) => isSlotTaken(state.bookings, room.id, date, s)) : []),
    [state.bookings, room, date, dateValid],
  );

  // Changing room or date can make the chosen slot unavailable: clear it.
  useEffect(() => {
    if (slot && (takenSlots.has(slot as (typeof SLOTS)[number]) || !dateValid)) setSlot("");
  }, [slot, takenSlots, dateValid]);

  if (!pkg || !room) {
    return (
      <EmptyState
        icon={<PackageOpen className="size-6" />}
        title="Belum ada paket tersedia"
        description="Katalog paket sedang kosong. Silakan hubungi admin studio atau kembali lagi nanti."
        action={
          <Link to="/katalog" className={btnClass("ink")}>
            Kembali ke Katalog
          </Link>
        }
      />
    );
  }

  const addonsPrice = sumAddons(addonIds);
  const pricing = computePricing(pkg.price, addonsPrice, dateValid ? date : today);

  const toggleAddon = (id: string) =>
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return void toast.error("Nama pemesan wajib diisi.");
    if (!dateValid) return void toast.error("Pilih tanggal sesi mulai hari ini atau setelahnya.");
    if (!slot) return void toast.error("Pilih jam sesi terlebih dahulu.");
    const res = createBooking({ clientName, packageId: pkg.id, roomId: room.id, date, slot, addonIds, paymentMethod: payment, notes });
    if (!res.ok) {
      setSlot("");
      return void toast.error(res.error);
    }
    toast.success(`Pesanan ${res.booking.id} berhasil dibuat.`, { description: "Lanjutkan pembayaran di halaman Pesanan." });
    setNotes("");
    setSlot("");
    void navigate({ to: "/pesanan" });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-8">
        <p className="mb-2 text-[11px] font-semibold tracking-[0.22em] text-bronze uppercase">Booking Engine</p>
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Atur Sesi Pemotretan Anda</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Slot diperbarui real-time. Jam yang sudah dipesan klien lain otomatis terkunci.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-7 xl:col-span-8">
          <StepCard step={1} title="Informasi Klien">
            <Field label="Nama Pemesan" htmlFor="bk-name">
              <input id="bk-name" className={inputClass} value={clientName} onChange={(e) => setClientName(e.target.value)} maxLength={80} placeholder="Nama pemesan" />
            </Field>
          </StepCard>

          <StepCard step={2} title="Paket & Ruang Studio">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Paket Pemotretan" htmlFor="bk-package" hint={`${pkg.duration} • ${pkg.photos}`}>
                <select id="bk-package" className={inputClass} value={pkg.id} onChange={(e) => setPackageId(e.target.value)}>
                  {state.packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatRupiah(p.price)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Ruang Studio" htmlFor="bk-room" hint={`${room.size} • ${room.lighting}`}>
                <select id="bk-room" className={inputClass} value={room.id} onChange={(e) => setRoomId(e.target.value)}>
                  {state.rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </StepCard>

          <StepCard step={3} title="Jadwal Sesi">
            <Field
              label="Tanggal Sesi"
              htmlFor="bk-date"
              aside={dateValid ? <StrategyBadge weekend={pricing.weekend} label={pricing.strategyLabel} /> : null}
              hint={dateValid ? `${formatTanggal(date)} • zona waktu WITA` : "Tanggal tidak boleh di masa lalu."}
            >
              <input id="bk-date" type="date" className={inputClass} value={date} min={today} onChange={(e) => setDate(e.target.value)} />
            </Field>

            <p className="mt-5 mb-2 text-xs font-semibold tracking-wide">Pilihan Jam (WITA)</p>
            <div role="group" aria-label="Pilihan jam sesi" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SLOTS.map((s) => {
                const taken = takenSlots.has(s);
                const selected = slot === s;
                return (
                  <button
                    key={s}
                    type="button"
                    disabled={taken || !dateValid}
                    aria-pressed={selected}
                    onClick={() => setSlot(s)}
                    className={cn(
                      "flex h-12 items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold transition-colors",
                      taken
                        ? "cursor-not-allowed border-border bg-secondary/60 text-muted-foreground/60 line-through"
                        : selected
                          ? "border-bronze bg-bronze text-bronze-foreground"
                          : "border-border bg-card text-foreground hover:border-bronze/50 hover:bg-secondary disabled:opacity-50",
                    )}
                  >
                    <Clock className="size-3.5" />
                    {s}
                    {taken ? <span className="text-[11px] font-medium">• Penuh</span> : null}
                  </button>
                );
              })}
            </div>
          </StepCard>

          <StepCard step={4} title="Layanan Tambahan (Opsional)">
            <div className="grid gap-3 sm:grid-cols-2">
              {ADDONS.map((a) => {
                const checked = addonIds.includes(a.id);
                return (
                  <label
                    key={a.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                      checked ? "border-bronze bg-bronze/5" : "border-border bg-card hover:bg-secondary/60",
                    )}
                  >
                    <input type="checkbox" className="peer sr-only" checked={checked} onChange={() => toggleAddon(a.id)} />
                    <span
                      className={cn(
                        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border peer-focus-visible:ring-3 peer-focus-visible:ring-bronze/30",
                        checked ? "border-bronze bg-bronze text-bronze-foreground" : "border-input bg-card",
                      )}
                    >
                      {checked ? <Check className="size-3.5" strokeWidth={3} /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{a.name}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{a.description}</span>
                      <span className="mt-2 block text-sm font-semibold text-bronze">+{formatRupiah(a.price)}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </StepCard>

          <StepCard step={5} title="Metode Pembayaran">
            <div role="radiogroup" aria-label="Metode pembayaran" className="grid gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((m) => {
                const info = PAYMENT_INFO[m];
                const checked = payment === m;
                return (
                  <label
                    key={m}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors",
                      checked ? "border-primary bg-secondary/70" : "border-border bg-card hover:bg-secondary/60",
                    )}
                  >
                    <input type="radio" name="payment" className="peer sr-only" checked={checked} onChange={() => setPayment(m)} />
                    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", checked ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground")}>
                      <info.icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{m}</span>
                      <span className="block text-xs text-muted-foreground">{info.text}</span>
                    </span>
                    <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-full border peer-focus-visible:ring-3 peer-focus-visible:ring-bronze/30", checked ? "border-primary" : "border-input")}>
                      {checked ? <span className="size-2 rounded-full bg-primary" /> : null}
                    </span>
                  </label>
                );
              })}
            </div>
          </StepCard>

          <StepCard step={6} title="Catatan Sesi">
            <Field label="Catatan untuk tim studio (opsional)" htmlFor="bk-notes">
              <textarea
                id="bk-notes"
                className={textareaClass}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={400}
                placeholder="Contoh: konsep foto, warna backdrop, jumlah orang."
              />
            </Field>
          </StepCard>
        </div>

        <aside className="lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
          <div className={cn(cardClass, "overflow-hidden")}>
            <div className="flex items-center gap-2 border-b border-border bg-secondary/60 px-5 py-4">
              <ReceiptText className="size-4 text-bronze" />
              <h2 className="font-display text-lg font-semibold">Ringkasan Invoice</h2>
            </div>
            <div className="space-y-4 p-5">
              <div className="space-y-3 text-sm">
                <div className="flex gap-3">
                  <PackageOpen className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="font-semibold">{pkg.name}</p>
                    <p className="text-xs text-muted-foreground">{pkg.category} • {pkg.duration}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Building2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <p className="min-w-0 font-medium">{room.name}</p>
                </div>
                <div className="flex gap-3">
                  <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <p className="min-w-0 font-medium">
                    {dateValid ? formatTanggal(date) : "Tanggal belum valid"} • {slot ? `${slot} WITA` : <span className="text-muted-foreground">jam belum dipilih</span>}
                  </p>
                </div>
              </div>

              <dl className="space-y-2.5 border-t border-border pt-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Harga Paket</dt>
                  <dd className="font-medium">{formatRupiah(pkg.price)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Subtotal Add-On ({addonIds.length})</dt>
                  <dd className="font-medium">{formatRupiah(addonsPrice)}</dd>
                </div>
                <div className={cn("flex justify-between gap-4 font-semibold", pricing.weekend ? "text-amber-700" : "text-emerald-700")}>
                  <dt>{pricing.strategyLabel}</dt>
                  <dd data-testid="strategy-amount">{formatRupiahSigned(pricing.strategyAmount)}</dd>
                </div>
              </dl>

              <div className="rounded-xl bg-secondary p-4">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground">Total Pembayaran</p>
                <p data-testid="total-price" className="mt-1 font-display text-3xl font-semibold">{formatRupiah(pricing.totalPrice)}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">via {payment}</p>
              </div>

              <Btn type="submit" variant="bronze" size="lg" className="w-full">
                Buat Pesanan & Invoice
              </Btn>
              <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
                Pesanan dibuat berstatus Pending. Slot Anda terkunci sampai pesanan dibatalkan.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
