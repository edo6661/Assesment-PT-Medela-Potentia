import { mkdirSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';

const DEFAULT_UPLOAD_DIR = 'uploads';
const DEFAULT_MAX_UPLOAD_BYTES = 2_097_152;

const ALLOWED_PHOTO_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const PHOTO_EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export function getUploadDir(): string {
  const configured = process.env.UPLOAD_DIR ?? DEFAULT_UPLOAD_DIR;
  const absolute = isAbsolute(configured)
    ? configured
    : resolve(process.cwd(), configured);
  mkdirSync(absolute, { recursive: true });
  return absolute;
}

export function getMaxUploadBytes(): number {
  const raw = process.env.MAX_UPLOAD_BYTES;
  if (!raw) {
    return DEFAULT_MAX_UPLOAD_BYTES;
  }

  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0
    ? parsed
    : DEFAULT_MAX_UPLOAD_BYTES;
}

export function isAllowedPhotoMimeType(mimeType: string): boolean {
  return ALLOWED_PHOTO_MIME_TYPES.has(mimeType);
}

export function extensionForPhotoMime(mimeType: string): string | null {
  return PHOTO_EXTENSION_BY_MIME[mimeType] ?? null;
}

export function toPublicPhotoUrl(filename: string): string {
  return `/uploads/${filename}`;
}
