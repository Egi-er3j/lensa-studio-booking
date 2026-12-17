import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, Hourglass, Users, Wallet } from "lucide-react";

import { cardClass } from "@/components/kit";
import { Protected } from "@/components/Protected";
import { useStore } from "@/context/StoreContext";
import { IN_PROGRESS_STATUSES, REVENUE_STATUSES } from "@/data/constants";
import { cn } from "@/lib/utils";
import { formatRupiah } from "@/utils/format";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Dashboard Admin — LensaStudio" },
      { name: "description", content: "Ringkasan pendapatan, booking, dan klien LensaStudio untuk admin studio." },
      { property: "og:title", content: "Dashboard Admin — LensaStudio" },
      { property: "og:description", content: "Pantau pendapatan, pesanan yang perlu diproses, dan klien terdaftar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <Protected adminOnly>
      <AdminPage />
    </Protected>
  ),
});

function AdminPage() {
  const { state } = useStore();
  const { bookings, users, packages } = state;
  const revenue = bookings.filter((b) => REVENUE_STATUSES.includes(b.status)).reduce((sum, b) => sum + b.totalPrice, 0);
  const cancelled = bookings.filter((b) => b.status === "Dibatalkan").length;
  const inProgress = bookings.filter((b) => IN_PROGRESS_STATUSES.includes(b.status)).length;
  const clients = users.filter((u) => u.role === "client").length;

  const kpis = [
    { icon: Wallet, label: "Total Pendapatan", value: formatRupiah(revenue), note: "Paid, Editing & Selesai" },
    { icon: CalendarCheck, label: "Total Booking", value: String(bookings.length), note: `${bookings.length - cancelled} aktif • ${cancelled} dibatalkan` },
    { icon: Hourglass, label: "Perlu Diproses", value: String(inProgress), note: "Pending, Paid & Editing" },
    { icon: Users, label: "Klien Terdaftar", value: String(clients), note: `${packages.length} paket aktif di katalog` },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="mb-2 text-[11px] font-semibold tracking-[0.22em] text-bronze uppercase">Admin</p>
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">Dashboard Admin</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Ringkasan kinerja studio yang diperbarui otomatis setiap ada perubahan pesanan.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className={cn(cardClass, "card-lift p-5")}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-muted-foreground">{k.label}</p>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-bronze">
                <k.icon className="size-4" />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-semibold">{k.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{k.note}</p>
          </div>
        ))}
      </div>

      <div className={cn(cardClass, "border-dashed p-6 text-sm leading-relaxed text-muted-foreground")}>
        Grafik, tabel pesanan, kelola paket, dan direktori klien belum tersedia di halaman ini.
      </div>
    </div>
  );
}
