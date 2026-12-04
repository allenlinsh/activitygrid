export interface ActivityDay {
  date: string;
  count: number;
}

const dayMs = 86_400_000;
const monthName = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

function midnight(date: string) {
  const time = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== date) {
    throw new RangeError('Expected a calendar date in YYYY-MM-DD format: ' + date);
  }
  return time;
}

export function dayLabel(day: ActivityDay) {
  const noun = day.count === 1 ? 'activity' : 'activities';
  return day.count + ' ' + noun + ' on ' + fullDate.format(midnight(day.date));
}

export function calendar(entries: readonly ActivityDay[], start?: string, end?: string) {
  const last = midnight(end ?? new Date().toISOString().slice(0, 10));
  const first = start === undefined ? last - 364 * dayMs : midnight(start);
  if (first > last) throw new RangeError('start must be on or before end');

  const totals = new Map<string, number>();
  for (const { date, count } of entries) {
    const time = midnight(date);
    if (!Number.isSafeInteger(count) || count < 0) throw new RangeError('Expected a nonnegative integer count');
    if (time >= first && time <= last) totals.set(date, (totals.get(date) ?? 0) + count);
  }

  const offset = new Date(first).getUTCDay();
  const weeks = Math.ceil((offset + 1 + (last - first) / dayMs) / 7);
  const months: { label: string; column: number }[] = [];
  const days: ActivityDay[] = [];
  let max = 0;
  for (let time = first; time <= last; time += dayMs) {
    const date = new Date(time);
    const key = date.toISOString().slice(0, 10);
    const column = Math.floor((offset + days.length) / 7) + 1;
    if (time === first || date.getUTCDate() === 1) {
      // Leave room for the next month label when either end has a partial week.
      if (months.length && column - months[months.length - 1].column < 3) months.pop();
      if (weeks - column >= 2 || !months.length) months.push({ label: monthName.format(time), column });
    }
    const count = totals.get(key) ?? 0;
    days.push({ date: key, count });
    max = Math.max(max, count);
  }
  return { days, max, offset, weeks, months };
}

export function intensity(count: number, max: number) {
  return count === 0 ? 0 : Math.ceil(4 * count / max);
}
