const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"] as const;

const WITA_OFFSET_MS = 8 * 60 * 60 * 1000;

/** Rp 1.250.000 */
export function formatRupiah(value: number): string {
  const rounded = Math.round(Number.isFinite(value) ? value : 0);
  const digits = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${rounded < 0 ? "-" : ""}Rp ${digits}`;
}

/** Signed variant for adjustments: "+Rp 150.000" / "-Rp 50.000". */
export function formatRupiahSigned(value: number): string {
  return value >= 0 ? `+${formatRupiah(value)}` : formatRupiah(value);
}

/** Compact axis label: Rp 500k, Rp 1,5jt */
export function formatRupiahShort(value: number): string {
  const v = Math.round(value);
  if (Math.abs(v) >= 1_000_000) {
    const jt = (v / 1_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",");
    return `Rp ${jt}jt`;
  }
  if (Math.abs(v) >= 1000) return `Rp ${Math.round(v / 1000)}k`;
  return `Rp ${v}`;
}

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
}

/** Today's calendar date in WITA (UTC+8) as YYYY-MM-DD. */
export function todayWITA(now: Date = new Date()): string {
  return new Date(now.getTime() + WITA_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const d = parseIso(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 0 = Minggu … 6 = Sabtu */
export function dayOfWeek(iso: string): number {
  return parseIso(iso).getUTCDay();
}

export function isValidIsoDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = parseIso(iso);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}

/** Kamis, 17 Des 2026 */
export function formatTanggal(iso: string): string {
  if (!isValidIsoDate(iso)) return "-";
  const d = parseIso(iso);
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** Kamis, 17 Des 2026 • 15:00 WITA */
export function formatJadwal(iso: string, slot: string): string {
  return `${formatTanggal(iso)} • ${slot} WITA`;
}
