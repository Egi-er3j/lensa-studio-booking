import { SESSION_KEY, STATE_KEY } from "@/data/constants";
import type { AppState, Session } from "@/types";

function read(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (private mode): the app keeps working in memory.
  }
}

function remove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

export function loadState(): AppState | null {
  const data = read(STATE_KEY);
  if (!isRecord(data)) return null;
  const { users, rooms, packages, bookings } = data;
  if (!Array.isArray(users) || !Array.isArray(rooms) || !Array.isArray(packages) || !Array.isArray(bookings)) {
    return null;
  }
  if (users.length === 0 || rooms.length === 0) return null;
  return data as unknown as AppState;
}

export function saveState(state: AppState): void {
  write(STATE_KEY, state);
}

export function loadSession(): Session | null {
  const data = read(SESSION_KEY);
  if (!isRecord(data)) return null;
  const userId = data["userId"];
  return typeof userId === "string" ? { userId } : null;
}

export function saveSession(session: Session | null): void {
  if (session) write(SESSION_KEY, session);
  else remove(SESSION_KEY);
}
