import { useNavigate } from "@tanstack/react-router";
import { Aperture } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";

import { useStore } from "@/context/StoreContext";

export function Splash() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-muted-foreground" role="status">
      <Aperture className="size-7 animate-spin text-bronze [animation-duration:2.4s]" />
      <p className="text-sm">Menyiapkan studio…</p>
    </div>
  );
}

/** Client-side route guard: requires a session, and the admin role when adminOnly. */
export function Protected({ adminOnly = false, children }: { adminOnly?: boolean; children: ReactNode }) {
  const { ready, currentUser } = useStore();
  const navigate = useNavigate();
  const denied = adminOnly && currentUser !== null && currentUser.role !== "admin";

  useEffect(() => {
    if (!ready) return;
    if (!currentUser) {
      void navigate({ to: "/login", replace: true });
    } else if (denied) {
      toast.error("Halaman ini khusus Admin.", { id: "admin-only" });
      void navigate({ to: "/katalog", replace: true });
    }
  }, [ready, currentUser, denied, navigate]);

  if (!ready || !currentUser || denied) return <Splash />;
  return <div className="animate-fade-in mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">{children}</div>;
}
