/**
 * The demo runs on a simulated clock: `db.now` is an offset in hours from this
 * origin, and the "skip ahead 24 hours" control moves it forward.
 */
export const ORIGIN = Date.UTC(2026, 10, 30, 9);

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function hoursToDate(h: number): Date {
  return new Date(ORIGIN + h * 3_600_000);
}

export function fmtDate(h: number): string {
  const d = hoursToDate(h);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function fmtDateTime(h: number): string {
  const d = hoursToDate(h);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  return `${fmtDate(h)}, ${hh}:00`;
}

export function fmtRange(start: number, end: number): string {
  return `${fmtDate(start)} to ${fmtDate(end)}`;
}

export function money(n: number): string {
  return `฿${Math.round(n).toLocaleString("en-US")}`;
}

export function compact(n: number): string {
  const v = Math.round(n);
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 10_000) return `${(v / 1_000).toFixed(1)}k`;
  return v.toLocaleString("en-US");
}

/** Hours left on a 48-hour offer, never below zero. */
export function hoursLeft(sentAt: number | null, now: number): number {
  if (sentAt === null) return 0;
  return Math.max(0, Math.ceil(48 - (now - sentAt)));
}

export function daysLeft(end: number, now: number): number {
  return Math.max(0, Math.ceil((end - now) / 24));
}

/** Simulated hours → the value a `<input type="date">` expects. */
export function toDateInput(h: number): string {
  return hoursToDate(h).toISOString().slice(0, 10);
}

/** A picked calendar date → simulated hours, at 09:00 on that day. */
export function fromDateInput(value: string): number {
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return 0;
  return (Date.UTC(y, m - 1, d, 9) - ORIGIN) / 3_600_000;
}

/** "overdue by 2 days", "due today", "3 days left" — for a step deadline. */
export function dueLabel(due: number, now: number): { text: string; late: boolean } {
  const days = Math.ceil((due - now) / 24);
  if (days < 0) return { text: `overdue by ${Math.abs(days)}d`, late: true };
  if (days === 0) return { text: "due today", late: false };
  return { text: `${days}d left`, late: false };
}
