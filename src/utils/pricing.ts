import { ADDONS } from "@/data/constants";
import type { AddOn, Booking } from "@/types";
import { dayOfWeek } from "./format";

export const WEEKDAY_RATE = -0.1;
export const WEEKEND_RATE = 0.15;
export const WEEKDAY_LABEL = "Diskon Weekday (-10%)";
export const WEEKEND_LABEL = "Biaya Akhir Pekan (+15%)";

export interface Pricing {
  subtotal: number;
  weekend: boolean;
  strategyRate: number;
  strategyLabel: string;
  strategyAmount: number;
  totalPrice: number;
}

/** Sabtu atau Minggu. */
export function isWeekend(isoDate: string): boolean {
  const day = dayOfWeek(isoDate);
  return day === 0 || day === 6;
}

/**
 * subtotal = basePrice + addonsPrice
 * rate = weekend ? +0.15 : -0.10
 * strategyAmount = Math.round(subtotal * rate)
 * totalPrice = subtotal + strategyAmount
 */
export function computePricing(basePrice: number, addonsPrice: number, isoDate: string): Pricing {
  const subtotal = basePrice + addonsPrice;
  const weekend = isWeekend(isoDate);
  const strategyRate = weekend ? WEEKEND_RATE : WEEKDAY_RATE;
  const strategyAmount = Math.round(subtotal * strategyRate);
  return {
    subtotal,
    weekend,
    strategyRate,
    strategyLabel: weekend ? WEEKEND_LABEL : WEEKDAY_LABEL,
    strategyAmount,
    totalPrice: subtotal + strategyAmount,
  };
}

export function getAddons(ids: string[]): AddOn[] {
  return ADDONS.filter((a) => ids.includes(a.id));
}

export function sumAddons(ids: string[]): number {
  return getAddons(ids).reduce((sum, a) => sum + a.price, 0);
}

/** Anti-double booking: same room + date + slot, and not cancelled. */
export function isSlotTaken(
  bookings: Booking[],
  roomId: string,
  date: string,
  slot: string,
  ignoreBookingId?: string,
): boolean {
  return bookings.some(
    (b) =>
      b.roomId === roomId &&
      b.date === date &&
      b.slot === slot &&
      b.status !== "Dibatalkan" &&
      b.id !== ignoreBookingId,
  );
}

const ID_PREFIX = "LS-2026-";

/** Next unique invoice id in the LS-2026-XXXX format. */
export function nextInvoiceId(bookings: Booking[]): string {
  const max = bookings.reduce((m, b) => {
    const n = Number(b.id.slice(ID_PREFIX.length));
    return b.id.startsWith(ID_PREFIX) && Number.isFinite(n) ? Math.max(m, n) : m;
  }, 1000);
  return `${ID_PREFIX}${String(max + 1).padStart(4, "0")}`;
}
