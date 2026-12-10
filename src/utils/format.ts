const pad = (value: number) => String(value).padStart(2, "0");

/** 2026-07-18 — stable, locale-independent and sortable. */
export function isoDate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** 07-18, used where the year is already shown by a group heading. */
export function monthDay(date: Date): string {
  return `${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function year(date: Date): number {
  return date.getUTCFullYear();
}
