import { SERVICE_CATALOG } from "@/lib/catalog";
import { SERVICE_LOGOS } from "@/lib/service-logos";
import { cn } from "@/lib/format";

/** Raster marks for services without an SVG in the CC0 set. Served from /public/logos. */
const IMG_LOGOS: Record<string, string> = { nodemailer: "/logos/nodemailer.png" };

/**
 * A service's real logo on a white tile. Falls back to coloured initials for custom
 * services (or anything not in the catalog).
 */
export function ServiceLogo({ catalogId, name, size = 32, className }: { catalogId: string; name?: string; size?: number; className?: string }) {
  const svc = SERVICE_CATALOG.find((x) => x.id === catalogId);
  const svg = SERVICE_LOGOS[catalogId];
  const img = IMG_LOGOS[catalogId];
  const inner = Math.round(size * 0.62);
  const box = { width: size, height: size };

  if (!svg && !img) {
    return (
      <span className={cn("flex flex-none items-center justify-center rounded-lg text-[11px] font-extrabold text-white", className)} style={{ ...box, background: svc?.c ?? "#64748B" }} aria-hidden>
        {svc?.short ?? (name ?? "?").slice(0, 2).toUpperCase()}
      </span>
    );
  }

  return (
    <span className={cn("flex flex-none items-center justify-center rounded-lg border border-line bg-white", className)} style={box} aria-hidden>
      {svg ? (
        <svg width={inner} height={inner} viewBox={`0 0 ${svg.w} ${svg.h}`} preserveAspectRatio="xMidYMid meet" dangerouslySetInnerHTML={{ __html: svg.body }} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt="" width={inner} height={inner} style={{ objectFit: "contain", width: inner, height: inner }} />
      )}
    </span>
  );
}
