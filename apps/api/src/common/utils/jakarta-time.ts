const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;

export function toJakartaDateString(instant: Date = new Date()): string {
  return new Date(instant.getTime() + JAKARTA_OFFSET_MS)
    .toISOString()
    .slice(0, 10);
}

export function toJakartaMonthStart(instant: Date = new Date()): string {
  return `${toJakartaDateString(instant).slice(0, 7)}-01`;
}

export function toDateOnly(dateString: string): Date {
  return new Date(`${dateString}T00:00:00.000Z`);
}

export function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}
