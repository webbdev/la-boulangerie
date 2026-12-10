import { createClient, type SanityClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImage } from "./types";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
export const apiVersion = "2025-10-01";

/** null until NEXT_PUBLIC_SANITY_PROJECT_ID is set, so the site runs on seed content out of the box. */
export const sanity: SanityClient | null = projectId
  ? createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: "published" })
  : null;

const builder = projectId ? createImageUrlBuilder({ projectId, dataset }) : null;

/** Returns an optimised Sanity CDN URL, or null when the image is empty. */
export function imageUrl(img: SanityImage | undefined, width: number): string | null {
  if (!builder || !img?.asset) return null;
  return builder.image(img).width(width).auto("format").fit("max").url();
}
