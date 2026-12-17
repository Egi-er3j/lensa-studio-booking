import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Lightbulb, Ruler, Search, SearchX } from "lucide-react";
import { useMemo, useState } from "react";

import { Artwork } from "@/components/Artwork";
import { Btn, btnClass, cardClass, EmptyState, inputClass, Pill, SectionTitle } from "@/components/kit";
import { PackageCard } from "@/components/PackageCard";
import { Protected } from "@/components/Protected";
import { useStore } from "@/context/StoreContext";
import { CATEGORIES } from "@/data/constants";
import { cn } from "@/lib/utils";

interface KatalogSearch {
  kategori?: string;
  q?: string;
}

export const Route = createFileRoute("/katalog")({
  validateSearch: (search: Record<string, unknown>): KatalogSearch => {
    const out: KatalogSearch = {};
    const kategori = search["kategori"];
    const q = search["q"];
    if (typeof kategori === "string" && kategori) out.kategori = kategori;
    if (typeof q === "string" && q) out.q = q;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Katalog Studio & Paket — LensaStudio" },
      { name: "description", content: "Jelajahi 3 ruang studio dan paket pemotretan portrait, pre-wedding, produk, serta grup & wisuda di LensaStudio Makassar." },
      { property: "og:title", content: "Katalog Studio & Paket — LensaStudio" },
      { property: "og:description", content: "Ruang Cyclorama, Daylight Loft, dan Noir Chiaroscuro dengan paket pemotretan editorial." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <Protected>
      <KatalogPage />
    </Protected>
  ),
});

function KatalogPage() {
  const { state, currentUser } = useStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(search.q ?? "");
  const kategori = CATEGORIES.find((c) => c === search.kategori) ?? "Semua";

  const updateSearch = (patch: { kategori?: string; q?: string }) => {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: (prev) => {
        const merged = { ...prev, ...patch };
        const out: KatalogSearch = {};
        if (merged.kategori) out.kategori = merged.kategori;
        if (merged.q) out.q = merged.q;
        return out;
      },
    });
  };

  const onQuery = (value: string) => {
    setQuery(value);
    updateSearch({ q: value.trim() });
  };

  const reset = () => {
    setQuery("");
    updateSearch({ kategori: "", q: "" });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.packages.filter((p) => {
      if (kategori !== "Semua" && p.category !== kategori) return false;
      if (!q) return true;
      return [p.name, p.category, p.description].some((v) => v.toLowerCase().includes(q));
    });
  }, [state.packages, kategori, query]);

  const firstName = currentUser?.name.split(" ")[0] ?? "";

  return (
    <div className="space-y-14">
      <section className="relative isolate overflow-hidden rounded-3xl text-primary-foreground">
        <Artwork theme="noir" priority className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-foreground/90 via-foreground/60 to-foreground/10" />
        <div className="max-w-2xl px-6 py-12 sm:px-10 sm:py-16">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-primary-foreground/75 uppercase">Halo, {firstName}</p>
          <h1 className="mt-3 font-display text-3xl leading-tight font-semibold text-balance sm:text-5xl">
            Sesi foto yang tenang, hasil yang layak dibingkai.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-foreground/80">
            Pilih ruang, tentukan paket, dan kunci jadwal Anda di LensaStudio — tim kami menyiapkan cahaya dan set sebelum Anda tiba.
          </p>
          <p className="mt-6 text-xs font-semibold tracking-wide text-primary-foreground/85">
            {state.rooms.length} Ruang Studio • {state.packages.length} Paket Aktif • Slot Real-time
          </p>
          <Link to="/booking" className={btnClass("bronze", "lg", "mt-6")}>
            Booking Sekarang <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <section className="space-y-6">
        <SectionTitle eyebrow="Ruang" title="Ruang Studio Kami" description="Tiga karakter cahaya berbeda — dari sweep putih bersih sampai chiaroscuro dramatis." />
        <div className="grid gap-5 md:grid-cols-3">
          {state.rooms.map((room) => (
            <article key={room.id} className={cn(cardClass, "card-lift flex flex-col overflow-hidden")}>
              <div className="aspect-[16/10] overflow-hidden bg-secondary">
                <Artwork theme={room.theme} title={room.name.split("—")[1]?.trim() ?? room.name} subtitle={room.name.split("—")[0]?.trim() ?? ""} alt={`Artwork ${room.name}`} className="size-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-lg font-semibold">{room.name}</h3>
                <div className="mt-3 space-y-1.5 text-xs font-medium text-muted-foreground">
                  <p className="flex items-center gap-1.5">
                    <Ruler className="size-3.5 shrink-0 text-bronze" /> {room.size}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Lightbulb className="size-3.5 shrink-0 text-bronze" /> {room.lighting}
                  </p>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{room.description}</p>
                <Link to="/booking" search={{ ruang: room.id }} className={btnClass("outline", "sm", "mt-4 self-start")}>
                  Booking di Ruang Ini <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <SectionTitle eyebrow="Paket" title="Paket Pemotretan" description="Harga dasar per sesi. Tarif akhir menyesuaikan hari: lebih hemat di hari kerja." />
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {(["Semua", ...CATEGORIES] as const).map((c) => (
              <Pill key={c} active={kategori === c} onClick={() => updateSearch({ kategori: c === "Semua" ? "" : c })}>
                {c}
              </Pill>
            ))}
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              aria-label="Cari paket"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder="Cari nama, kategori, atau deskripsi…"
              className={cn(inputClass, "pl-10")}
              maxLength={60}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-6" />}
            title="Paket tidak ditemukan"
            description="Tidak ada paket yang cocok dengan filter atau kata kunci Anda. Coba kata lain atau tampilkan semua paket."
            action={<Btn onClick={reset}>Reset Filter</Btn>}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                actions={
                  <Link to="/booking" search={{ paket: pkg.id }} className={btnClass("ink", "md")}>
                    Pilih & Booking
                  </Link>
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
