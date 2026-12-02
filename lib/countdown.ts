export type Countdown =
  | { state: "before"; days: number; hours: number; minutes: number; seconds: number }
  | { state: "today" }
  | { state: "after" };

const IST_OFFSET = 5.5 * 3_600_000;
const istDay = (ms: number) => Math.floor((ms + IST_OFFSET) / 86_400_000);

export function countdownTo(startIso: string, now: number): Countdown {
  const start = new Date(startIso).getTime();
  if (istDay(now) > istDay(start)) return { state: "after" };
  if (now >= start) return { state: "today" };
  const total = Math.floor((start - now) / 1000);
  return {
    state: "before",
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

/** Weeks of a month, Sunday first; 0 marks an empty cell. */
export function monthGrid(year: number, month: number): number[] {
  const lead = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = [...Array<number>(lead).fill(0), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(0);
  return cells;
}

/** Calendar date of an ISO timestamp as written, i.e. in the venue's own time zone. */
export function dateParts(iso: string): { year: number; month: number; day: number } {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return { year, month, day };
}
