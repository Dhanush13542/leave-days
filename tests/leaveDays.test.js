const { test } = require('node:test');
const assert = require('node:assert/strict');
const { leaveDays } = require('../src/leaveDays');

test('weekends do not take leave days', () => {
  const r = leaveDays('2026-12-10', '2026-12-13'); // Thursday to Sunday
  assert.equal(r.total, 4);
  assert.equal(r.leaveDays, 2);
  assert.deepEqual(r.days.map((d) => d.kind), ['working', 'working', 'weekend', 'weekend']);
});

test('one day, a whole weekend, and a change of year', () => {
  assert.equal(leaveDays('2026-12-10', '2026-12-10').leaveDays, 1);
  assert.equal(leaveDays('2026-12-12', '2026-12-13').leaveDays, 0);
  assert.equal(leaveDays('2026-12-30', '2027-01-04').leaveDays, 4);
});

test('dates that cannot be used are refused with a clear message', () => {
  assert.throws(() => leaveDays('', '2026-12-13'), /first and a last day/);
  assert.throws(() => leaveDays('2026-02-30', '2026-03-02'), /first and a last day/);
  assert.throws(() => leaveDays('2026-12-13', '2026-12-10'), /before the first day/);
  assert.throws(() => leaveDays('2026-01-01', '2027-01-02'), /at most one year/);
  assert.equal(leaveDays('2026-01-01', '2027-01-01').total, 366);
});

test('a public holiday does not take a leave day, and is named', () => {
  const r = leaveDays('2026-12-24', '2026-12-28'); // Thursday to Monday, with Christmas on the Friday
  assert.equal(r.leaveDays, 2);
  assert.deepEqual(r.days[1], { date: '2026-12-25', kind: 'holiday', name: 'Christmas Day' });
  assert.equal(leaveDays('2027-01-26', '2027-01-26').leaveDays, 0);
});

test('a holiday on a weekend is still named, and is not counted twice', () => {
  const r = leaveDays('2026-08-14', '2026-08-17'); // 15 August 2026 is a Saturday
  assert.equal(r.leaveDays, 2);
  assert.equal(r.days[1].name, 'Independence Day');
});
