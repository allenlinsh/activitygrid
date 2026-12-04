import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ActivityGrid } from '../dist/index.js';
import { calendar, intensity } from '../dist/calendar.js';

test('places leap day in its weekday column and fills missing dates with zero', () => {
  const { days, offset, weeks } = calendar([], '2024-02-29', '2024-03-03');
  assert.equal(offset, 4);
  assert.equal(weeks, 2);
  assert.deepEqual(days.map(d => d.date), ['2024-02-29', '2024-03-01', '2024-03-02', '2024-03-03']);
  assert.ok(days.every(d => d.count === 0));
});

test('adds repeated entries, ignoring out-of-range counts for the color scale', () => {
  const sameDay = { date: '2025-12-31', count: 2 };
  const { days, max } = calendar([sameDay, sameDay, { date: '2025-01-01', count: 100 }], '2025-12-31', '2026-01-01');
  assert.deepEqual(days.map(d => d.count), [4, 0]);
  assert.equal(max, 4);
  assert.deepEqual([0, 1, 2, 3, 4].map(n => intensity(n, max)), [0, 1, 2, 3, 4]);
});

test('handles a trailing year and rejects inverted ranges or invalid dates', () => {
  const { days } = calendar([], undefined, '2026-03-08');
  assert.equal(days.length, 365);
  assert.equal(days.at(-1).date, '2026-03-08');
  assert.throws(() => calendar([], '2025-10-10', '2025-10-01'), RangeError);
  assert.throws(() => calendar([], '2025-02-29', '2025-03-01'), RangeError);
  assert.throws(() => calendar([{ date: '2025-02-28', count: -1 }]), RangeError);
});

test('renders the visible range and one keyboard tab stop on the server', () => {
  const html = renderToStaticMarkup(createElement(ActivityGrid, {
    data: [{ date: '2026-12-04', count: 2 }], start: '2026-12-01', end: '2026-12-04',
    formatDay: ({ date, count }) => date + ': ' + count + ' papers',
  }));
  assert.equal((html.match(/<button /g) ?? []).length, 4);
  assert.equal((html.match(/tabindex="0"/gi) ?? []).length, 1);
  assert.match(html, /aria-label="2026-12-04: 2 papers"/);
});
