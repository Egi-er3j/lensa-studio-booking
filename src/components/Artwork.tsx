import { useEffect, useState } from "react";

import type { ThemeKey } from "@/types";
import { artworkDataUri } from "@/utils/artwork";

interface ArtworkProps {
  theme: ThemeKey;
  title?: string;
  subtitle?: string;
  alt?: string;
  className?: string;
  /** Load at high priority (first image the visitor sees). */
  priority?: boolean;
}

/** Editorial SVG artwork rendered as an image; never breaks. */
export function Artwork({ theme, title = "", subtitle = "", alt = "", className, priority = false }: ArtworkProps) {
  return (
    <img
      src={artworkDataUri(theme, title, subtitle)}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
    />
  );
}

interface SmartImageProps extends ArtworkProps {
  /** Optional custom image URL; falls back to the themed artwork when empty or broken. */
  src?: string;
}

export function SmartImage({ src = "", theme, title = "", subtitle = "", alt = "", className, priority = false }: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const custom = src.trim();
  if (!custom || failed) {
    return <Artwork theme={theme} title={title} subtitle={subtitle} alt={alt} className={className ?? ""} priority={priority} />;
  }
  return (
    <img
      src={custom}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
