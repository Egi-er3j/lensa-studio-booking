import type { AppState, Booking, BookingStatus, PaymentMethod, PhotoPackage, Room, User } from "@/types";
import { buildBooking } from "@/utils/booking";
import { addDays } from "@/utils/format";

export const SEED_USERS: User[] = [
  { id: "u-admin", name: "Admin Studio", email: "admin@lensastudio.id", password: "admin123", phone: "0811-4400-2200", role: "admin" },
  { id: "u-egi", name: "Egi Adrian", email: "egi@client.id", password: "client123", phone: "0812-5599-1058", role: "client" },
  { id: "u-nadia", name: "Nadia Putri", email: "nadia@client.id", password: "client123", phone: "0852-3311-8890", role: "client" },
  { id: "u-rizky", name: "Rizky Pratama", email: "rizky@client.id", password: "client123", phone: "0813-7744-2100", role: "client" },
  { id: "u-clara", name: "Clara Wijaya", email: "clara@client.id", password: "client123", phone: "0878-9021-3344", role: "client" },
  { id: "u-farhan", name: "Farhan Hakim", email: "farhan@client.id", password: "client123", phone: "0821-6004-7712", role: "client" },
];

export const SEED_ROOMS: Room[] = [
  { id: "room-a", name: "Studio A — Cyclorama", size: "8 × 6 meter", lighting: "Profoto Softbox + RGB", theme: "daylight", description: "Sweep putih tanpa sudut untuk lookbook, produk, dan portrait bersih." },
  { id: "room-b", name: "Studio B — Daylight Loft", size: "7 × 5 meter", lighting: "Jendela Utara + Sheer Curtain", theme: "warm", description: "Cahaya natural lembut dengan interior arch krem untuk pre-wedding & lifestyle." },
  { id: "room-c", name: "Studio C — Noir Chiaroscuro", size: "6 × 5 meter", lighting: "Fresnel + Snoot Dramatis", theme: "noir", description: "Latar gelap tekstur arang untuk portrait editorial, musik, dan branding premium." },
];

export const SEED_PACKAGES: PhotoPackage[] = [
  { id: "pkg-1", name: "Editorial Portrait Solo", category: "Portrait", price: 380000, duration: "60 menit", photos: "15 foto HD", theme: "noir", imageUrl: "", description: "Sesi personal branding, profil LinkedIn, atau potret artistik dengan pencahayaan studio dramatis." },
  { id: "pkg-2", name: "Intimate Pre-Wedding Loft", category: "Pre-Wedding", price: 1250000, duration: "150 menit", photos: "35 foto HD", theme: "rose", imageUrl: "", description: "Nuansa romantis hangat di ruang Daylight Loft, bebas ganti 3 kostum + cetak 2 bingkai." },
  { id: "pkg-3", name: "Catalog Product Lookbook", category: "Produk", price: 650000, duration: "120 menit", photos: "25 foto katalog", theme: "cobalt", imageUrl: "", description: "Pemotretan flatlay dan hero shot untuk UMKM, skincare, kuliner, atau busana e-commerce." },
  { id: "pkg-4", name: "Graduation & Bestie Set", category: "Grup & Wisuda", price: 550000, duration: "90 menit", photos: "20 foto HD", theme: "warm", imageUrl: "", description: "Maksimal 6 orang lengkap dengan properti toga, buket editorial, dan backdrop krem elegan." },
  { id: "pkg-5", name: "Botanical Couple Session", category: "Pre-Wedding", price: 890000, duration: "120 menit", photos: "25 foto HD", theme: "sage", imageUrl: "", description: "Sesi pasangan estetik bertema dedaunan hijau minimalis dengan tone film hangat." },
  { id: "pkg-6", name: "Clean Headshot Executive", category: "Portrait", price: 320000, duration: "45 menit", photos: "10 foto retouch", theme: "daylight", imageUrl: "", description: "Potret bersih latar putih Cyclorama untuk keperluan korporat, CV, dan media publikasi." },
];

interface SeedRow {
  id: string;
  userId: string;
  packageId: string;
  roomId: string;
  offset: number;
  slot: string;
  addonIds: string[];
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  notes: string;
}

const QRIS: PaymentMethod = "QRIS Instant";
const VA: PaymentMethod = "Transfer Bank VA";

const SEED_ROWS: SeedRow[] = [
  { id: "LS-2026-1001", userId: "u-egi", packageId: "pkg-1", roomId: "room-c", offset: -5, slot: "15:00", addonIds: ["express"], paymentMethod: QRIS, status: "Selesai", notes: "Tone warm noir, untuk portofolio tugas akhir." },
  { id: "LS-2026-1002", userId: "u-egi", packageId: "pkg-4", roomId: "room-b", offset: 1, slot: "10:30", addonIds: ["print"], paymentMethod: QRIS, status: "Editing", notes: "Bersama 4 teman sekelas, bawa selempang kampus." },
  { id: "LS-2026-1003", userId: "u-nadia", packageId: "pkg-2", roomId: "room-b", offset: -2, slot: "13:30", addonIds: ["mua", "raw"], paymentMethod: VA, status: "Selesai", notes: "Konsep minimalis putih & krem." },
  { id: "LS-2026-1004", userId: "u-rizky", packageId: "pkg-3", roomId: "room-a", offset: 1, slot: "13:30", addonIds: ["raw"], paymentMethod: QRIS, status: "Paid", notes: "12 SKU parfum lokal + flatlay bahan botanical." },
  { id: "LS-2026-1005", userId: "u-clara", packageId: "pkg-5", roomId: "room-b", offset: 2, slot: "16:30", addonIds: ["mua"], paymentMethod: VA, status: "Paid", notes: "Tambahkan properti bunga segar putih." },
  { id: "LS-2026-1006", userId: "u-farhan", packageId: "pkg-6", roomId: "room-a", offset: 3, slot: "09:00", addonIds: [], paymentMethod: QRIS, status: "Pending", notes: "Set jas navy & kemeja putih." },
  { id: "LS-2026-1007", userId: "u-nadia", packageId: "pkg-3", roomId: "room-a", offset: 0, slot: "15:00", addonIds: ["express"], paymentMethod: QRIS, status: "Editing", notes: "Sesi ulang untuk koleksi pashmina terbaru." },
  { id: "LS-2026-1008", userId: "u-egi", packageId: "pkg-6", roomId: "room-a", offset: 2, slot: "10:30", addonIds: [], paymentMethod: VA, status: "Pending", notes: "Foto formal magang." },
];

/** Fresh demo data; booking dates are relative to `today` (YYYY-MM-DD, WITA). */
export function createSeedState(today: string): AppState {
  const bookings: Booking[] = [];
  SEED_ROWS.forEach((row, index) => {
    const user = SEED_USERS.find((u) => u.id === row.userId);
    const pkg = SEED_PACKAGES.find((p) => p.id === row.packageId);
    const room = SEED_ROOMS.find((r) => r.id === row.roomId);
    if (!user || !pkg || !room) return;
    bookings.push(
      buildBooking({
        id: row.id,
        userId: user.id,
        clientName: user.name,
        pkg,
        room,
        date: addDays(today, row.offset),
        slot: row.slot,
        addonIds: row.addonIds,
        paymentMethod: row.paymentMethod,
        status: row.status,
        notes: row.notes,
        // Later rows are newer, so the list sorts newest first by invoice order.
        createdAt: `${addDays(today, -8 + index)}T02:00:00.000Z`,
      }),
    );
  });
  return {
    users: SEED_USERS.map((u) => ({ ...u })),
    rooms: SEED_ROOMS.map((r) => ({ ...r })),
    packages: SEED_PACKAGES.map((p) => ({ ...p })),
    bookings,
  };
}
