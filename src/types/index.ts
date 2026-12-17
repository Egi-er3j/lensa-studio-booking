export type Role = "admin" | "client";
export type ThemeKey = "warm" | "noir" | "daylight" | "sage" | "rose" | "cobalt";
export type Category = "Portrait" | "Pre-Wedding" | "Produk" | "Grup & Wisuda";
export type BookingStatus = "Pending" | "Paid" | "Editing" | "Selesai" | "Dibatalkan";
export type PaymentMethod = "QRIS Instant" | "Transfer Bank VA";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  role: Role;
}

export interface Room {
  id: string;
  name: string;
  size: string;
  lighting: string;
  theme: ThemeKey;
  description: string;
}

export interface PhotoPackage {
  id: string;
  name: string;
  category: Category;
  price: number;
  duration: string;
  photos: string;
  theme: ThemeKey;
  /** Optional custom image; empty string uses the SVG artwork. */
  imageUrl: string;
  description: string;
}

export interface AddOn {
  id: string;
  name: string;
  description: string;
  price: number;
}

export interface Booking {
  id: string;
  userId: string;
  clientName: string;
  packageId: string;
  packageName: string;
  category: Category;
  theme: ThemeKey;
  roomId: string;
  roomName: string;
  /** ISO date (YYYY-MM-DD), WITA calendar day. */
  date: string;
  slot: string;
  addonIds: string[];
  basePrice: number;
  addonsPrice: number;
  strategyLabel: string;
  strategyRate: number;
  strategyAmount: number;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  notes: string;
  galleryUrls: string[];
  createdAt: string;
}

export interface AppState {
  users: User[];
  rooms: Room[];
  packages: PhotoPackage[];
  bookings: Booking[];
}

export interface Session {
  userId: string;
}

export type Result = { ok: true } | { ok: false; error: string };
