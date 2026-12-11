import Image, { type StaticImageData } from "next/image";
import { imageUrl } from "@/lib/sanity";
import type { SanityImage } from "@/lib/types";

/** Shows the Sanity image when the editor uploaded one, otherwise the built-in default photo. */
export function Picture({
  image,
  fallback,
  alt,
  width = 1600,
  sizes = "100vw",
  priority = false,
}: {
  image?: SanityImage;
  fallback: { src: StaticImageData; alt: string };
  alt: string;
  width?: number;
  sizes?: string;
  priority?: boolean;
}) {
  const src = imageUrl(image, width);
  if (!src) return <Image src={fallback.src} alt={fallback.alt} fill sizes={sizes} priority={priority} placeholder="blur" className="object-cover" />;
  return <Image src={src} alt={image?.alt ?? alt} fill sizes={sizes} priority={priority} className="object-cover" />;
}
