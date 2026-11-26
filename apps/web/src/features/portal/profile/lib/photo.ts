const ALLOWED_PHOTO_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const MAX_PROFILE_PHOTO_BYTES = 2_097_152;

export function validateProfilePhoto(file: File): string | null {
  if (!ALLOWED_PHOTO_MIME_TYPES.has(file.type)) {
    return 'Foto harus berformat JPEG, PNG, atau WebP';
  }

  if (file.size > MAX_PROFILE_PHOTO_BYTES) {
    return 'Ukuran foto maksimal 2MB';
  }

  return null;
}
