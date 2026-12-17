import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CalendarCheck, Eye, EyeOff, Images, ShieldCheck, Sparkles, TrendingUp, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { BrandMark } from "@/components/AppHeader";
import { Artwork } from "@/components/Artwork";
import { Btn, Field, inputClass } from "@/components/kit";
import { Splash } from "@/components/Protected";
import { useStore } from "@/context/StoreContext";
import { DEMO_ADMIN_ID, DEMO_CLIENT_ID, STUDIO } from "@/data/constants";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Masuk — LensaStudio" },
      { name: "description", content: "Masuk atau daftar akun LensaStudio untuk booking sesi foto, membayar invoice, dan membuka galeri digital." },
      { property: "og:title", content: "Masuk — LensaStudio" },
      { property: "og:description", content: "Kelola sesi & momen terbaik dalam satu ruang: anti-double booking, tarif dinamis, dan galeri digital klien." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

const HIGHLIGHTS = [
  { icon: CalendarCheck, title: "Anti-Double Booking", text: "Slot ruang terkunci real-time begitu dipesan." },
  { icon: TrendingUp, title: "Tarif Dinamis Otomatis", text: "Diskon weekday & biaya akhir pekan dihitung sendiri." },
  { icon: Images, title: "Galeri Digital Klien", text: "Hasil edit dikirim langsung ke halaman pesanan." },
] as const;

function LoginPage() {
  const { ready, currentUser, login, loginAs, register } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"masuk" | "daftar">("masuk");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && currentUser) void navigate({ to: "/katalog", replace: true });
  }, [ready, currentUser, navigate]);

  if (!ready || currentUser) return <Splash />;

  const fail = (message: string) => {
    setError(message);
    toast.error(message);
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return fail("Email dan password wajib diisi.");
    const res = login(email, password);
    if (!res.ok) return fail(res.error);
    toast.success("Selamat datang kembali di LensaStudio.");
  };

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return fail("Nama lengkap wajib diisi.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return fail("Format email belum benar.");
    if (phone.replace(/\D/g, "").length < 9) return fail("No. WhatsApp belum valid.");
    if (password.length < 6) return fail("Password minimal 6 karakter.");
    const res = register({ name, email, phone, password });
    if (!res.ok) return fail(res.error);
    toast.success("Akun berhasil dibuat. Selamat datang!");
  };

  const quick = (id: string, label: string) => {
    const res = loginAs(id);
    if (!res.ok) return fail(res.error);
    toast.success(`Masuk sebagai ${label}.`);
  };

  const switchTab = (next: "masuk" | "daftar") => {
    setTab(next);
    setError("");
  };

  return (
    <div className="animate-fade-in grid min-h-screen lg:grid-cols-2">
      <section className="relative isolate flex min-h-[340px] flex-col justify-between overflow-hidden p-6 text-primary-foreground sm:p-10 lg:min-h-screen lg:p-14">
        <Artwork theme="warm" priority className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-foreground/85 via-foreground/45 to-foreground/30" />
        <div className="flex items-center gap-3">
          <BrandMark className="bg-primary-foreground/15 backdrop-blur" />
          <div>
            <p className="font-display text-xl leading-tight font-semibold">{STUDIO.name}</p>
            <p className="text-[11px] text-primary-foreground/75">{STUDIO.address}</p>
          </div>
        </div>
        <div className="mt-10 max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] uppercase backdrop-blur">
            <Sparkles className="size-3" /> Editorial Studio System
          </span>
          <h1 className="mt-5 font-display text-4xl leading-[1.1] font-semibold text-balance sm:text-5xl lg:text-6xl">
            Kelola Sesi & Momen Terbaik dalam Satu Ruang.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-primary-foreground/80">
            Pesan ruang studio, pantau status pesanan, bayar invoice, dan buka galeri hasil edit — semuanya dari satu tempat.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-3">
            {HIGHLIGHTS.map((h) => (
              <li key={h.title} className="rounded-2xl border border-primary-foreground/20 bg-primary-foreground/10 p-3.5 backdrop-blur">
                <h.icon className="size-4" />
                <p className="mt-2 text-xs font-semibold">{h.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-primary-foreground/75">{h.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flex items-center justify-center bg-background px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
            <h2 className="font-display text-2xl font-semibold">{tab === "masuk" ? "Selamat datang kembali" : "Buat akun klien"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {tab === "masuk" ? "Masuk untuk mengelola sesi foto Anda." : "Daftar gratis dan langsung booking sesi pertama."}
            </p>

            <div role="tablist" aria-label="Pilih form" className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-secondary p-1">
              {(["masuk", "daftar"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => switchTab(t)}
                  className={cn(
                    "h-9 rounded-full text-xs font-semibold transition-colors",
                    tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t === "masuk" ? "Masuk" : "Daftar Akun"}
                </button>
              ))}
            </div>

            <form onSubmit={tab === "masuk" ? handleLogin : handleRegister} className="mt-6 space-y-4" noValidate>
              {tab === "daftar" ? (
                <Field label="Nama Lengkap" htmlFor="reg-name">
                  <input id="reg-name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama sesuai identitas" autoComplete="name" maxLength={80} />
                </Field>
              ) : null}
              <Field label="Email" htmlFor="auth-email">
                <input id="auth-email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" autoComplete="email" maxLength={120} />
              </Field>
              {tab === "daftar" ? (
                <Field label="No. WhatsApp" htmlFor="reg-phone">
                  <input id="reg-phone" type="tel" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0812-xxxx-xxxx" autoComplete="tel" maxLength={20} />
                </Field>
              ) : null}
              <Field label="Password" htmlFor="auth-password" {...(tab === "daftar" ? { hint: "Minimal 6 karakter." } : {})}>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    className={cn(inputClass, "pr-11")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={tab === "masuk" ? "current-password" : "new-password"}
                    maxLength={72}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                    className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </Field>
              {error ? (
                <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive">
                  {error}
                </p>
              ) : null}
              <Btn type="submit" size="lg" className="w-full">
                {tab === "masuk" ? "Masuk ke Studio" : "Daftar & Masuk"}
              </Btn>
            </form>

            <div className="mt-6 rounded-2xl border border-bronze/25 bg-secondary/60 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-foreground">
                <Sparkles className="size-3.5 text-bronze" /> Akses Cepat Demo (1-Klik)
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Btn variant="ink" onClick={() => quick(DEMO_ADMIN_ID, "Admin Studio")}>
                  <ShieldCheck className="size-4" /> Login Admin
                </Btn>
                <Btn variant="bronze" onClick={() => quick(DEMO_CLIENT_ID, "Egi Adrian")}>
                  <UserRound className="size-4" /> Login Client
                </Btn>
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-1 text-center text-[11px] leading-relaxed text-muted-foreground">
            <p>
              Demo: admin@lensastudio.id / admin123 · egi@client.id / client123
            </p>
            <p>Mode lokal — data tersimpan hanya di browser ini.</p>
            <p className="font-semibold tracking-wide text-foreground/80">{STUDIO.credit}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
