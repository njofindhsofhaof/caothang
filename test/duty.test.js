import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextDuty, lastBefore, isDutySession } from '../api/_lib/duty.js';
import { nameKey } from '../api/_lib/alias.js';

const make = (...names) => names.map((n, i) => ({ stt: i + 1, mssv: String(100000001 + i), ho: n.split(' ').slice(0, -1).join(' '), ten: n.split(' ').at(-1) }));
const roster = make('Trần Văn An', 'Lê Thị Bình', 'Phạm Văn Cường', 'Võ Minh Duy', 'Đỗ Thị Em');
const none = new Set();
const stts = (picks) => picks.map((p) => p.stt);

test('starts with the last two students, walks up the list, then wraps around', () => {
  const d1 = nextDuty(roster, null, none);
  const d2 = nextDuty(roster, d1, none);
  const d3 = nextDuty(roster, d2, none);
  assert.deepEqual([d1, d2, d3, nextDuty(roster, d3, none)].map(stts), [[5, 4], [3, 2], [1, 5], [4, 3]]);
});

test('an even list wraps back to the last two students', () => {
  const four = roster.slice(0, 4);
  assert.deepEqual(stts(nextDuty(four, [{ mssv: '100000002', stt: 2 }, { mssv: '100000001', stt: 1 }], none)), [4, 3]);
});

test('skips excluded students, with or without diacritics', () => {
  const skipped = new Set([nameKey('minh duy')]);
  assert.deepEqual(stts(nextDuty(roster, null, skipped)), [5, 3]);
});

test('continues from the old position when the last student has left the class', () => {
  const left = roster.filter((s) => s.stt !== 3).map((s, i) => ({ ...s, stt: i + 1 }));
  assert.deepEqual(nextDuty(left, [{ mssv: '100000004', stt: 4 }, { mssv: '100000003', stt: 3 }], none).map((p) => p.mssv), ['100000002', '100000001']);
});

test('handles tiny and empty rosters', () => {
  assert.deepEqual(nextDuty([], null, none), []);
  assert.deepEqual(stts(nextDuty(roster.slice(0, 1), null, none)), [1]);
});

test('lastBefore picks the most recent earlier day', () => {
  const t = { '2026-12-14': ['a'], '2026-12-16': ['b'], '2026-12-18': ['c'] };
  assert.deepEqual(lastBefore(t, '2026-12-18'), ['b']);
  assert.equal(lastBefore(t, '2026-12-14'), null);
});

test('only theory subjects make a duty day', () => {
  assert.equal(isDutySession({ label: 'LT mạch' }), true);
  assert.equal(isDutySession({ label: 'Đo lường điện' }), true);
  assert.equal(isDutySession({ label: 'Thực hành điện tử cơ bản' }), false);
  assert.equal(isDutySession({ label: 'Sinh hoạt chủ nhiệm' }), true);
  assert.equal(isDutySession({ label: 'Họp lớp' }), false);
});
