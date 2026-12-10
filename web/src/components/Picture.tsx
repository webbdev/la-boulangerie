import Image from "next/image";
import { imageUrl } from "@/lib/sanity";
import type { SanityImage } from "@/lib/types";

/** Shows the Sanity image when the editor uploaded one, otherwise the built-in illustration. */
export function Picture({
  image,
  fallback,
  alt,
  width = 1600,
  sizes = "100vw",
  priority = false,
}: {
  image?: SanityImage;
  fallback: React.ReactNode;
  alt: string;
  width?: number;
  sizes?: string;
  priority?: boolean;
}) {
  const src = imageUrl(image, width);
  if (!src) return <>{fallback}</>;
  return <Image src={src} alt={image?.alt ?? alt} fill sizes={sizes} priority={priority} className="object-cover" />;
}
