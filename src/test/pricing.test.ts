import { describe, expect, it } from "vitest";

import { createSeedState } from "@/data/seed";
import { formatRupiah, formatTanggal } from "@/utils/format";
import { computePricing, isSlotTaken, nextInvoiceId } from "@/utils/pricing";

describe("harga dinamis", () => {
  it("memberi diskon 10% pada hari kerja", () => {
    // 2026-12-17 adalah Kamis
    const p = computePricing(380000, 150000, "2026-12-17");
    expect(p.subtotal).toBe(530000);
    expect(p.strategyAmount).toBe(-53000);
    expect(p.totalPrice).toBe(477000);
    expect(p.strategyLabel).toBe("Diskon Weekday (-10%)");
  });

  it("menambah biaya 15% pada Sabtu dan Minggu", () => {
    for (const date of ["2026-12-19", "2026-12-20"]) {
      const p = computePricing(1250000, 370000, date);
      expect(p.strategyAmount).toBe(Math.round(1620000 * 0.15));
      expect(p.totalPrice).toBe(1863000);
      expect(p.strategyLabel).toBe("Biaya Akhir Pekan (+15%)");
    }
  });
});

describe("anti-double booking", () => {
  const state = createSeedState("2026-12-17");

  it("menandai slot terisi untuk ruang, tanggal, dan jam yang sama", () => {
    expect(isSlotTaken(state.bookings, "room-a", "2026-12-17", "15:00")).toBe(true);
    expect(isSlotTaken(state.bookings, "room-b", "2026-12-17", "15:00")).toBe(false);
    expect(isSlotTaken(state.bookings, "room-a", "2026-12-17", "16:30")).toBe(false);
  });

  it("membuka kembali slot dari pesanan yang dibatalkan", () => {
    const cancelled = state.bookings.map((b) =>
      b.id === "LS-2026-1007" ? { ...b, status: "Dibatalkan" as const } : b,
    );
    expect(isSlotTaken(cancelled, "room-a", "2026-12-17", "15:00")).toBe(false);
  });
});

describe("data awal & format", () => {
  it("menghitung total setiap booking seed secara konsisten", () => {
    const state = createSeedState("2026-12-17");
    expect(state.bookings).toHaveLength(8);
    for (const b of state.bookings) {
      expect(b.totalPrice).toBe(b.basePrice + b.addonsPrice + b.strategyAmount);
    }
    expect(nextInvoiceId(state.bookings)).toBe("LS-2026-1009");
  });

  it("memformat Rupiah dan tanggal Indonesia", () => {
    expect(formatRupiah(1250000)).toBe("Rp 1.250.000");
    expect(formatTanggal("2026-12-17")).toBe("Kamis, 17 Des 2026");
  });
});
