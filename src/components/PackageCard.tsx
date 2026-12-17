import { Clock, Images } from "lucide-react";
import type { ReactNode } from "react";

import type { PhotoPackage } from "@/types";
import { formatRupiah } from "@/utils/format";
import { SmartImage } from "./Artwork";
import { cardClass } from "./kit";

export function PackageCard({ pkg, actions }: { pkg: PhotoPackage; actions: ReactNode }) {
  return (
    <article className={`${cardClass} card-lift flex flex-col overflow-hidden`}>
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <SmartImage src={pkg.imageUrl} theme={pkg.theme} title={pkg.name} subtitle={pkg.category} alt={`Artwork paket ${pkg.name}`} className="size-full object-cover" />
        <span className="absolute top-3 left-3 rounded-full bg-card/95 px-3 py-1 text-[11px] font-semibold text-foreground shadow-card">
          {pkg.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl leading-snug font-semibold">{pkg.name}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{pkg.description}</p>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5 text-bronze" /> {pkg.duration}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Images className="size-3.5 text-bronze" /> {pkg.photos}
          </span>
        </div>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-4">
          <div>
            <p className="text-[11px] text-muted-foreground">Mulai dari</p>
            <p className="font-display text-2xl font-semibold text-foreground">{formatRupiah(pkg.price)}</p>
          </div>
          <div className="flex flex-wrap gap-2">{actions}</div>
        </div>
      </div>
    </article>
  );
}
