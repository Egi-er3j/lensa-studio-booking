import type { Booking, BookingStatus, PaymentMethod, PhotoPackage, Room } from "@/types";
import { computePricing, sumAddons } from "./pricing";

export interface BookingDraft {
  id: string;
  userId: string;
  clientName: string;
  pkg: PhotoPackage;
  room: Room;
  date: string;
  slot: string;
  addonIds: string[];
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  notes: string;
  createdAt: string;
}

/** Builds a booking with pricing computed from its date, so the math is always consistent. */
export function buildBooking(d: BookingDraft): Booking {
  const addonsPrice = sumAddons(d.addonIds);
  const p = computePricing(d.pkg.price, addonsPrice, d.date);
  return {
    id: d.id,
    userId: d.userId,
    clientName: d.clientName,
    packageId: d.pkg.id,
    packageName: d.pkg.name,
    category: d.pkg.category,
    theme: d.pkg.theme,
    roomId: d.room.id,
    roomName: d.room.name,
    date: d.date,
    slot: d.slot,
    addonIds: d.addonIds,
    basePrice: d.pkg.price,
    addonsPrice,
    strategyLabel: p.strategyLabel,
    strategyRate: p.strategyRate,
    strategyAmount: p.strategyAmount,
    totalPrice: p.totalPrice,
    paymentMethod: d.paymentMethod,
    status: d.status,
    notes: d.notes,
    galleryUrls: [],
    createdAt: d.createdAt,
  };
}
