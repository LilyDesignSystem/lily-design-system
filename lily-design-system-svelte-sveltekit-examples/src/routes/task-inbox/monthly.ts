// The nth monthly occurrence of a series, from its first date (docs/patterns/recurring-dates). Always counted from the
// first date, never from the previous occurrence, so a short month does not move every later date.

/** Days in a month; `month` is 1 to 12. */
const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

export function monthlyOccurrence(first: string, n: number): string {
    const [year, month, day] = first.split("-").map(Number);
    const total = month - 1 + n;
    const y = year + Math.floor(total / 12);
    const m = (total % 12) + 1;
    // A series that starts on the last day of its month stays on the last day.
    const d = day === daysIn(year, month) ? daysIn(y, m) : Math.min(day, daysIn(y, m));
    return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
