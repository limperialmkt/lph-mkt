import { galleryImages } from "./drive";

export function photoUploadKey(id: string): string {
  return `u:${id}`;
}

export function photoLinkKey(id: string): string {
  return `l:${id}`;
}

export function photoPendingKey(index: number): string {
  return `p:${index}`;
}

export function defaultPhotoOrder(uploadIds: string[], imageLinks: string): string[] {
  return [...uploadIds.map(photoUploadKey), ...galleryImages(imageLinks).map((image) => photoLinkKey(image.id))];
}

export function normalizePhotoOrder(order: string[], uploadIds: string[], imageLinks: string): string[] {
  const fallback = defaultPhotoOrder(uploadIds, imageLinks);
  const allowed = new Set(fallback);
  const next = order.filter((key) => allowed.has(key));
  for (const key of fallback) {
    if (!next.includes(key)) next.push(key);
  }
  return next;
}

export function removeImageLink(imageLinks: string, id: string): string {
  return imageLinks
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line && !line.includes(id) && line !== id)
    .join("\n");
}

export function mapPhotoOrder(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === "string" && /^(u|l):.{1,400}$/.test(item)).slice(0, 40);
}
