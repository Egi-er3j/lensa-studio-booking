import type { AddOn, BookingStatus, Category, PaymentMethod, ThemeKey } from "@/types";

export const STUDIO = {
  name: "LensaStudio",
  tagline: "Manajemen Studio & Galeri Klien",
  address: "Jl. Boulevard Raya, Panakkukang, Makassar",
  credit: "EGI ADRIAN • NIM: 10584112292",
  timezone: "WITA",
} as const;

export const STATE_KEY = "lensastudio_state_v1";
export const SESSION_KEY = "lensastudio_session_v1";

export const SLOTS = ["09:00", "10:30", "12:00", "13:30", "15:00", "16:30", "18:00", "19:30"] as const;

export const CATEGORIES: Category[] = ["Portrait", "Pre-Wedding", "Produk", "Grup & Wisuda"];
export const STATUSES: BookingStatus[] = ["Pending", "Paid", "Editing", "Selesai", "Dibatalkan"];
export const THEMES: ThemeKey[] = ["warm", "noir", "daylight", "sage", "rose", "cobalt"];
export const PAYMENT_METHODS: PaymentMethod[] = ["QRIS Instant", "Transfer Bank VA"];

/** Statuses that count as revenue. */
export const REVENUE_STATUSES: BookingStatus[] = ["Paid", "Editing", "Selesai"];
/** Statuses that still need work from the studio. */
export const IN_PROGRESS_STATUSES: BookingStatus[] = ["Pending", "Paid", "Editing"];

export const ADDONS: AddOn[] = [
  { id: "mua", name: "Makeup & Hairdo Artist", description: "Touch-up editorial selama sesi", price: 250000 },
  { id: "print", name: "Cetak Kanvas 40×60 cm", description: "Kualitas museum + bingkai kayu", price: 185000 },
  { id: "express", name: "Express Editing 24 Jam", description: "Prioritas pengiriman hasil galeri", price: 150000 },
  { id: "raw", name: "Semua File RAW Unedited", description: "Via cloud link resolusi penuh", price: 120000 },
];

export const VA_NUMBER = "8801 2292 0014 8821";
export const VA_HOLDER = "LensaStudio Creative ID";

export const DEMO_ADMIN_ID = "u-admin";
export const DEMO_CLIENT_ID = "u-egi";
