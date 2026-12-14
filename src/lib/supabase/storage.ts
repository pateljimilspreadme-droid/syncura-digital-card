import { getPublicEnv } from "@/lib/env";

export const CARD_MEDIA_BUCKET = "card-media";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_GALLERY_ITEMS = 10;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export function getExtensionForMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return "bin";
  }
}

export function validateImageFile(file: File): string | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return "Only JPG, PNG, and WebP images are allowed.";
  }

  if (file.size <= 0) {
    return "Selected file is empty.";
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return "Image size must be 5 MB or less.";
  }

  return null;
}

export function getPublicMediaUrl(imagePath: string): string {
  const { NEXT_PUBLIC_SUPABASE_URL } = getPublicEnv();
  const cleanPath = imagePath.replace(/^\/+/, "");
  return `${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${CARD_MEDIA_BUCKET}/${cleanPath}`;
}
