import type { ThemeKey } from "@/types";
import { artworkDataUri, artworkSvg } from "./artwork";

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadJson(data: unknown, filename: string): void {
  downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), filename);
}

/** Renders the SVG artwork to a 1600×1200 JPEG and downloads it. */
export function downloadArtworkJpg(theme: ThemeKey, title: string, subtitle: string, filename: string): Promise<void> {
  return new Promise((resolve) => {
    const fallback = () => {
      downloadBlob(new Blob([artworkSvg(theme, title, subtitle)], { type: "image/svg+xml" }), filename.replace(/\.jpg$/i, ".svg"));
      resolve();
    };
    try {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 1600;
        canvas.height = 1200;
        const ctx = canvas.getContext("2d");
        if (!ctx) return fallback();
        ctx.drawImage(img, 0, 0, 1600, 1200);
        canvas.toBlob(
          (blob) => {
            if (!blob) return fallback();
            downloadBlob(blob, filename);
            resolve();
          },
          "image/jpeg",
          0.92,
        );
      };
      img.onerror = fallback;
      img.src = artworkDataUri(theme, title, subtitle);
    } catch {
      fallback();
    }
  });
}
