const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(
  /\/$/,
  '',
);

export function resolvePhotoUrl(photoUrl: string | null | undefined): string | null {
  if (!photoUrl) {
    return null;
  }

  if (/^https?:\/\//i.test(photoUrl)) {
    return photoUrl;
  }

  const path = photoUrl.startsWith('/') ? photoUrl : `/${photoUrl}`;
  return `${API_BASE_URL}${path}`;
}
