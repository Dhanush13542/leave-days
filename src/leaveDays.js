const DAY = 24 * 60 * 60 * 1000;
const MAX_DAYS = 366;

/** The holidays that fall on the same date every year (month-day). */
const HOLIDAYS = {
  '01-26': 'Republic Day',
  '08-15': 'Independence Day',
  '10-02': 'Gandhi Jayanti',
  '12-25': 'Christmas Day',
};

/** 'YYYY-MM-DD' as a UTC time, or null when there is no such day (2026-02-30). */
const parse = (text) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text || '')) return null;
  const time = Date.parse(`${text}T00:00:00Z`);
  return Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== text ? null : time;
};

/**
 * Every day from `from` to `to` (both included) with its kind, and how many of them take a leave day.
 * Throws an Error with a message for the person when the dates cannot be used.
 */
const leaveDays = (from, to) => {
  const start = parse(from);
  const end = parse(to);
  if (start === null || end === null) throw new Error('Choose a first and a last day.');
  if (end < start) throw new Error('The last day is before the first day.');
  if ((end - start) / DAY >= MAX_DAYS) throw new Error('Choose at most one year.');

  const days = [];
  for (let time = start; time <= end; time += DAY) {
    const day = new Date(time);
    const date = day.toISOString().slice(0, 10);
    const name = HOLIDAYS[date.slice(5)];
    const weekend = day.getUTCDay() === 0 || day.getUTCDay() === 6;
    if (name) days.push({ date, kind: 'holiday', name });
    else days.push({ date, kind: weekend ? 'weekend' : 'working' });
  }
  return { from, to, total: days.length, leaveDays: days.filter((d) => d.kind === 'working').length, days };
};

module.exports = { leaveDays };
