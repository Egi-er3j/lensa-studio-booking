import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Aperture, LogOut } from "lucide-react";
import { toast } from "sonner";

import { useStore } from "@/context/StoreContext";
import { STUDIO } from "@/data/constants";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/katalog", label: "Katalog", adminOnly: false },
  { to: "/booking", label: "Booking", adminOnly: false },
  { to: "/pesanan", label: "Pesanan & Galeri", adminOnly: false },
  { to: "/admin", label: "Dashboard Admin", adminOnly: true },
] as const;

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground", className)}>
      <Aperture className="size-5" strokeWidth={1.75} />
    </span>
  );
}

export function AppHeader() {
  const { ready, currentUser, logout } = useStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (!ready || !currentUser || pathname === "/login") return null;

  const items = NAV.filter((n) => !n.adminOnly || currentUser.role === "admin");

  const handleLogout = () => {
    logout();
    toast("Anda telah keluar dari studio.");
    void navigate({ to: "/login" });
  };

  const navLinks = (compact: boolean) =>
    items.map((item) => {
      const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
      return (
        <Link
          key={item.to}
          to={item.to}
          aria-current={active ? "page" : undefined}
          className={cn(
            "shrink-0 rounded-full font-semibold whitespace-nowrap transition-colors",
            compact ? "px-3.5 py-1.5 text-xs" : "px-4 py-2 text-[13px]",
            active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {item.label}
        </Link>
      );
    });

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/katalog" className="flex min-w-0 items-center gap-3">
          <BrandMark />
          <span className="min-w-0">
            <span className="block truncate font-display text-lg leading-tight font-semibold">{STUDIO.name}</span>
            <span className="hidden truncate text-[11px] text-muted-foreground sm:block">{STUDIO.tagline}</span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 rounded-full bg-secondary/70 p-1 lg:flex">
          {navLinks(false)}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground md:inline-flex">
            <span className="size-1.5 rounded-full bg-amber-studio" />
            Mode Lokal
          </span>
          <div className="hidden min-w-0 text-right sm:block">
            <p className="max-w-36 truncate text-xs font-semibold text-foreground">{currentUser.name}</p>
            <p className="text-[11px] text-muted-foreground capitalize">{currentUser.role === "admin" ? "Admin" : "Client"}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            <LogOut className="size-3.5" />
            Keluar
          </button>
        </div>
      </div>

      <nav
        aria-label="Navigasi utama (mobile)"
        className="no-scrollbar flex gap-1 overflow-x-auto border-t border-border bg-secondary/50 px-4 py-2 sm:px-6 lg:hidden"
      >
        {navLinks(true)}
      </nav>
    </header>
  );
}

export function AppFooter() {
  const { ready, currentUser } = useStore();
  const { pathname } = useLocation();
  if (!ready || !currentUser || pathname === "/login") return null;
  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>
          <span className="font-display text-sm font-semibold text-foreground">{STUDIO.name}</span> · {STUDIO.address}
        </p>
        <p className="font-semibold tracking-wide">{STUDIO.credit}</p>
      </div>
    </footer>
  );
}
