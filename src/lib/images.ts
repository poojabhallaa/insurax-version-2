import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Every photo position on the site. Save a file as public/images/<id>.png
 * (or .webp / .jpg) and it replaces the placeholder automatically.
 *
 * person / object: cut-out with a transparent background (PNG or WebP)
 * photo:           ordinary rectangular photo
 */
export const slots = {
  "hero-health": { kind: "person", alt: "Woman looking ahead confidently" },
  "hero-claims": { kind: "person", alt: "Smiling Insurax claims advisor" },
  "expert-avatar": { kind: "person", alt: "Insurax insurance expert" },
  "auto-car": { kind: "object", alt: "Car seen from above" },
  "business-worker": { kind: "person", alt: "Site worker wearing a hard hat" },
  "trust-building": { kind: "object", alt: "Modern apartment building" },
  "trust-agent": { kind: "person", alt: "Support agent wearing a headset" },
  "client-1": { kind: "person", alt: "" },
  "client-2": { kind: "person", alt: "" },
  "client-3": { kind: "person", alt: "" },
  "life-doctor": { kind: "person", alt: "Smiling doctor in blue scrubs" },
  "health-heart": { kind: "object", alt: "Illustration of a human heart" },
  "property-house": { kind: "object", alt: "Contemporary house with timber panels" },
  "claims-advisor": { kind: "person", alt: "Advisor holding a clipboard" },
  "home-house": { kind: "object", alt: "Family house" },
  "serve-avatar": { kind: "person", alt: "Insurax team member" },
  "advice-meeting": { kind: "photo", alt: "Advisor and clients reviewing a policy together" },
  "review-avatar": { kind: "person", alt: "Insurax consultant" },
  "business-tower": { kind: "object", alt: "Modern office building" },
  "family-nurse": { kind: "person", alt: "Nurse holding a clipboard" },
  "family-portrait": { kind: "person", alt: "Couple holding their baby" },
} as const satisfies Record<string, { kind: "person" | "object" | "photo"; alt: string }>;

export type SlotId = keyof typeof slots;

export function findImage(id: SlotId): string | null {
  for (const ext of ["webp", "png", "jpg", "jpeg"]) {
    const file = `${id}.${ext}`;
    if (existsSync(join(process.cwd(), "public", "images", file))) return `/images/${file}`;
  }
  return null;
}
