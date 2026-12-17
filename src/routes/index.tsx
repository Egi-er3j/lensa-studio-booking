import { createFileRoute, redirect } from "@tanstack/react-router";

// "/" has no content of its own: the app opens on the login screen, which forwards
// signed-in visitors to the catalog.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LensaStudio — Sistem Booking & Manajemen Studio Foto" },
      { name: "description", content: "Masuk ke LensaStudio untuk booking sesi foto, melihat invoice, dan membuka galeri digital Anda." },
      { property: "og:title", content: "LensaStudio — Sistem Booking & Manajemen Studio Foto" },
      { property: "og:description", content: "Booking studio foto di Makassar dengan jadwal real-time dan tarif dinamis otomatis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/login" });
  },
});
