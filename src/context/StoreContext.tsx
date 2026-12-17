import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { SLOTS } from "@/data/constants";
import { createSeedState } from "@/data/seed";
import type { AppState, Booking, BookingStatus, PaymentMethod, PhotoPackage, Result, User } from "@/types";
import { buildBooking } from "@/utils/booking";
import { todayWITA } from "@/utils/format";
import { isSlotTaken, nextInvoiceId } from "@/utils/pricing";
import { loadSession, loadState, saveSession, saveState } from "@/utils/storage";

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface NewBookingInput {
  clientName: string;
  packageId: string;
  roomId: string;
  date: string;
  slot: string;
  addonIds: string[];
  paymentMethod: PaymentMethod;
  notes: string;
}

export type PackageInput = Omit<PhotoPackage, "id"> & { id?: string };

interface StoreValue {
  /** False until localStorage has been read in the browser. */
  ready: boolean;
  state: AppState;
  currentUser: User | null;
  login: (email: string, password: string) => Result;
  loginAs: (userId: string) => Result;
  register: (input: RegisterInput) => Result;
  logout: () => void;
  createBooking: (input: NewBookingInput) => { ok: true; booking: Booking } | { ok: false; error: string };
  setBookingStatus: (id: string, status: BookingStatus) => Result;
  setGallery: (id: string, urls: string[]) => Result;
  savePackage: (input: PackageInput) => void;
  deletePackage: (id: string) => void;
  resetDemo: () => void;
}

const EMPTY: AppState = { users: [], rooms: [], packages: [], bookings: [] };

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(EMPTY);
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const stateRef = useRef<AppState>(EMPTY);
  const userIdRef = useRef<string | null>(null);

  const commit = useCallback((next: AppState) => {
    stateRef.current = next;
    setState(next);
    saveState(next);
  }, []);

  const setSession = useCallback((id: string | null) => {
    userIdRef.current = id;
    setUserId(id);
    saveSession(id ? { userId: id } : null);
  }, []);

  // Browser storage is read after hydration so server and client markup match.
  useEffect(() => {
    let initial = loadState();
    if (!initial) {
      initial = createSeedState(todayWITA());
      saveState(initial);
    }
    stateRef.current = initial;
    setState(initial);
    const session = loadSession();
    if (session && initial.users.some((u) => u.id === session.userId)) {
      userIdRef.current = session.userId;
      setUserId(session.userId);
    }
    setReady(true);
  }, []);

  const login = useCallback(
    (email: string, password: string): Result => {
      const user = stateRef.current.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!user || user.password !== password) return { ok: false, error: "Email atau password salah." };
      setSession(user.id);
      return { ok: true };
    },
    [setSession],
  );

  const loginAs = useCallback(
    (id: string): Result => {
      if (!stateRef.current.users.some((u) => u.id === id)) {
        return { ok: false, error: "Akun demo tidak ditemukan. Coba reset data demo." };
      }
      setSession(id);
      return { ok: true };
    },
    [setSession],
  );

  const register = useCallback(
    (input: RegisterInput): Result => {
      const email = input.email.trim().toLowerCase();
      const current = stateRef.current;
      if (current.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: "Email sudah terdaftar. Silakan masuk." };
      }
      const user: User = {
        id: `u-${Date.now().toString(36)}`,
        name: input.name.trim(),
        email,
        phone: input.phone.trim(),
        password: input.password,
        role: "client",
      };
      commit({ ...current, users: [...current.users, user] });
      setSession(user.id);
      return { ok: true };
    },
    [commit, setSession],
  );

  const logout = useCallback(() => setSession(null), [setSession]);

  const createBooking = useCallback<StoreValue["createBooking"]>(
    (input) => {
      const current = stateRef.current;
      const user = current.users.find((u) => u.id === userIdRef.current);
      if (!user) return { ok: false, error: "Sesi login berakhir. Silakan masuk kembali." };
      const pkg = current.packages.find((p) => p.id === input.packageId);
      const room = current.rooms.find((r) => r.id === input.roomId);
      if (!pkg) return { ok: false, error: "Paket tidak ditemukan. Pilih paket lain." };
      if (!room) return { ok: false, error: "Ruang studio tidak ditemukan." };
      if (!input.clientName.trim()) return { ok: false, error: "Nama pemesan wajib diisi." };
      if (!(SLOTS as readonly string[]).includes(input.slot)) return { ok: false, error: "Pilih jam sesi terlebih dahulu." };
      if (input.date < todayWITA()) return { ok: false, error: "Tanggal sesi tidak boleh di masa lalu." };
      if (isSlotTaken(current.bookings, room.id, input.date, input.slot)) {
        return { ok: false, error: "Slot ini baru saja terisi. Silakan pilih jam lain." };
      }
      const booking = buildBooking({
        id: nextInvoiceId(current.bookings),
        userId: user.id,
        clientName: input.clientName.trim(),
        pkg,
        room,
        date: input.date,
        slot: input.slot,
        addonIds: input.addonIds,
        paymentMethod: input.paymentMethod,
        status: "Pending",
        notes: input.notes.trim(),
        createdAt: new Date().toISOString(),
      });
      commit({ ...current, bookings: [...current.bookings, booking] });
      return { ok: true, booking };
    },
    [commit],
  );

  const setBookingStatus = useCallback(
    (id: string, status: BookingStatus): Result => {
      const current = stateRef.current;
      const booking = current.bookings.find((b) => b.id === id);
      if (!booking) return { ok: false, error: "Pesanan tidak ditemukan." };
      // Re-activating a cancelled order must not collide with a newer booking in the same slot.
      if (
        booking.status === "Dibatalkan" &&
        status !== "Dibatalkan" &&
        isSlotTaken(current.bookings, booking.roomId, booking.date, booking.slot, booking.id)
      ) {
        return { ok: false, error: "Slot jadwal pesanan ini sudah dipakai pesanan lain." };
      }
      commit({ ...current, bookings: current.bookings.map((b) => (b.id === id ? { ...b, status } : b)) });
      return { ok: true };
    },
    [commit],
  );

  const setGallery = useCallback(
    (id: string, urls: string[]): Result => {
      const current = stateRef.current;
      const booking = current.bookings.find((b) => b.id === id);
      if (!booking) return { ok: false, error: "Pesanan tidak ditemukan." };
      if (booking.status === "Dibatalkan") return { ok: false, error: "Pesanan yang dibatalkan tidak bisa dikirimi galeri." };
      commit({
        ...current,
        bookings: current.bookings.map((b) => (b.id === id ? { ...b, galleryUrls: urls, status: "Selesai" } : b)),
      });
      return { ok: true };
    },
    [commit],
  );

  const savePackage = useCallback(
    (input: PackageInput) => {
      const current = stateRef.current;
      const { id, ...rest } = input;
      if (id && current.packages.some((p) => p.id === id)) {
        commit({ ...current, packages: current.packages.map((p) => (p.id === id ? { ...rest, id } : p)) });
      } else {
        commit({ ...current, packages: [...current.packages, { ...rest, id: `pkg-${Date.now().toString(36)}` }] });
      }
    },
    [commit],
  );

  const deletePackage = useCallback(
    (id: string) => {
      const current = stateRef.current;
      commit({ ...current, packages: current.packages.filter((p) => p.id !== id) });
    },
    [commit],
  );

  const resetDemo = useCallback(() => {
    const seed = createSeedState(todayWITA());
    commit(seed);
    if (userIdRef.current && !seed.users.some((u) => u.id === userIdRef.current)) setSession(null);
  }, [commit, setSession]);

  const currentUser = useMemo(() => state.users.find((u) => u.id === userId) ?? null, [state.users, userId]);

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      state,
      currentUser,
      login,
      loginAs,
      register,
      logout,
      createBooking,
      setBookingStatus,
      setGallery,
      savePackage,
      deletePackage,
      resetDemo,
    }),
    [ready, state, currentUser, login, loginAs, register, logout, createBooking, setBookingStatus, setGallery, savePackage, deletePackage, resetDemo],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore harus dipakai di dalam StoreProvider");
  return ctx;
}
