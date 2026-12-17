import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarPlus, Inbox } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { useConfirm } from "@/components/ConfirmProvider";
import { Btn, btnClass, EmptyState, Pill } from "@/components/kit";
import { OrderCard } from "@/components/orders/OrderCard";
import { GalleryModal, InvoiceModal, PaymentModal } from "@/components/orders/OrderModals";
import { Protected } from "@/components/Protected";
import { useStore } from "@/context/StoreContext";
import { STATUSES } from "@/data/constants";

interface PesananSearch {
  status?: string;
}

export const Route = createFileRoute("/pesanan")({
  validateSearch: (search: Record<string, unknown>): PesananSearch => {
    const status = search["status"];
    return typeof status === "string" && status ? { status } : {};
  },
  head: () => ({
    meta: [
      { title: "Pesanan & Galeri — LensaStudio" },
      { name: "description", content: "Pantau status pesanan, bayar invoice, cetak invoice resmi, dan buka galeri digital sesi foto Anda." },
      { property: "og:title", content: "Pesanan & Galeri — LensaStudio" },
      { property: "og:description", content: "Lacak sesi dari Pending sampai Selesai dan unduh hasil edit dari galeri digital." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <Protected>
      <PesananPage />
    </Protected>
  ),
});

type ModalState = { type: "pay" | "invoice" | "gallery"; id: string } | null;

function PesananPage() {
  const { state, currentUser, setBookingStatus } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const confirm = useConfirm();
  const [modal, setModal] = useState<ModalState>(null);
  const isAdmin = currentUser?.role === "admin";
  const status = STATUSES.find((s) => s === search.status) ?? "Semua";

  const mine = useMemo(
    () =>
      state.bookings
        .filter((b) => isAdmin || b.userId === currentUser?.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)),
    [state.bookings, isAdmin, currentUser?.id],
  );
  const visible = status === "Semua" ? mine : mine.filter((b) => b.status === status);
  const active = modal ? (state.bookings.find((b) => b.id === modal.id) ?? null) : null;

  const setStatus = (next: string) =>
    void navigate({ to: ".", replace: true, resetScroll: false, search: next === "Semua" ? {} : { status: next } });

  const cancel = async (id: string) => {
    const ok = await confirm({
      title: "Batalkan pesanan ini?",
      description: `Pesanan ${id} akan dibatalkan dan slot jadwalnya dibuka kembali untuk klien lain.`,
      confirmLabel: "Ya, batalkan",
    });
    if (!ok) return;
    const res = setBookingStatus(id, "Dibatalkan");
    if (res.ok) toast.success(`Pesanan ${id} dibatalkan. Slot jadwal dibuka kembali.`);
    else toast.error(res.error);
  };

  const close = () => setModal(null);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.22em] text-bronze uppercase">{isAdmin ? "Semua Pesanan" : "Pesanan Saya"}</p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">Pesanan & Galeri</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {isAdmin
              ? "Seluruh pesanan studio. Kelola status dan kirim galeri dari Dashboard Admin."
              : "Pantau progres sesi Anda, selesaikan pembayaran, dan buka galeri saat hasil edit siap."}
          </p>
        </div>
        <Link to="/booking" className={btnClass("ink")}>
          <CalendarPlus className="size-4" /> Booking Baru
        </Link>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {(["Semua", ...STATUSES] as const).map((s) => (
          <Pill key={s} active={status === s} onClick={() => setStatus(s)}>
            {s}
            <span className="ml-1.5 opacity-70">{s === "Semua" ? mine.length : mine.filter((b) => b.status === s).length}</span>
          </Pill>
        ))}
      </div>

      {visible.length === 0 ? (
        mine.length === 0 ? (
          <EmptyState
            icon={<Inbox className="size-6" />}
            title="Belum ada pesanan"
            description="Sesi pertama Anda tinggal beberapa langkah lagi. Pilih paket dan kunci jadwal favorit Anda."
            action={
              <Link to="/booking" className={btnClass("bronze")}>
                Buat Booking Pertama
              </Link>
            }
          />
        ) : (
          <EmptyState
            icon={<Inbox className="size-6" />}
            title={`Tidak ada pesanan "${status}"`}
            description="Coba pilih status lain untuk melihat pesanan Anda."
            action={<Btn onClick={() => setStatus("Semua")}>Tampilkan Semua</Btn>}
          />
        )
      ) : (
        <div className="grid gap-5">
          {visible.map((b) => (
            <OrderCard
              key={b.id}
              booking={b}
              onPay={() => setModal({ type: "pay", id: b.id })}
              onCancel={() => void cancel(b.id)}
              onGallery={() => setModal({ type: "gallery", id: b.id })}
              onInvoice={() => setModal({ type: "invoice", id: b.id })}
            />
          ))}
        </div>
      )}

      <PaymentModal booking={modal?.type === "pay" ? active : null} onClose={close} />
      <InvoiceModal booking={modal?.type === "invoice" ? active : null} onClose={close} />
      <GalleryModal booking={modal?.type === "gallery" ? active : null} onClose={close} />
    </div>
  );
}
