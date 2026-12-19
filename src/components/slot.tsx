import Image from "next/image";
import { findImage, slots, type SlotId } from "@/lib/images";

type Props = { id: SlotId; className?: string; sizes?: string; priority?: boolean; avatar?: boolean };

/** A positioned image. Shows a labelled placeholder until the file exists. */
export function Slot({ id, className = "", sizes = "400px", priority, avatar }: Props) {
  const { kind, alt } = slots[id];
  const src = findImage(id);
  const position = className.includes("absolute") ? "" : "relative";
  const fit = avatar || kind === "photo" ? "object-cover object-top" : "object-contain object-bottom";

  if (src) {
    return (
      <div className={`${position} ${className}`}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={fit} />
      </div>
    );
  }

  return (
    <div className={`${position} ${className}`} aria-hidden>
      {kind === "person" ? (
        <svg viewBox="0 0 200 220" preserveAspectRatio="xMidYMax meet" className="absolute inset-0 size-full text-ink/25">
          <path fill="currentColor" d="M100 8c27 0 45 20 45 48 0 20-9 38-23 46v14c4 10 60 16 68 50 4 16 6 34 6 54H4c0-20 2-38 6-54 8-34 64-40 68-50v-14C64 94 55 76 55 56 55 28 73 8 100 8Z" />
        </svg>
      ) : (
        <div className="absolute inset-0 rounded-lg border-2 border-dashed border-ink/30 bg-white/25" />
      )}
      {!avatar && (
        <span className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium leading-none text-ink ${kind === "person" ? "bottom-4" : "top-1/2 -translate-y-1/2"}`}>
          {id}
        </span>
      )}
    </div>
  );
}

export function Avatar({ id, className = "" }: { id: SlotId; className?: string }) {
  return (
    <div className={`shrink-0 overflow-hidden rounded-full ${className}`}>
      <Slot id={id} avatar sizes="96px" className="size-full" />
    </div>
  );
}
