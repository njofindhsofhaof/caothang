import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis;
await import('../assets/saiso-calc.js');
await import('../assets/saiso-data.js');
const C = globalThis.SAISO_CALC;
const byId = (id) => globalThis.SAISO_PROBLEMS.find((p) => p.id === id);

test('check problems: absolute error, relative error, accuracy class', () => {
  const expected = { 4: ['5', '2,27', '2'], 5: ['35', '9,21', '3,5'], 10: ['6', '4', '2,4'], 11: ['3,7', '2,43', '1,23'], 12: ['0,2', '0,4', '0,2'] };
  for (const [id, want] of Object.entries(expected)) {
    const p = byId(+id);
    const dx = C.absError(p.measured, p.actual);
    assert.deepEqual([dx, C.relError(dx, p.actual), C.accuracyClass(dx, p.max)].map(C.fmt), want, 'cau ' + id);
  }
});

test('limit problems: largest error, relative error, interval', () => {
  const expected = { 7: ['0,2', '4', '4,8', '5,2'], 8: ['0,3', '2,5', '11,7', '12,3'], 9: ['2,5', '1,45', '169,5', '174,5'], 14: ['8', '5,33', '142', '158'] };
  for (const [id, want] of Object.entries(expected)) {
    const p = byId(+id);
    const dx = C.maxError(p.cls, p.max);
    const r = C.interval(p.value, dx);
    assert.deepEqual([dx, C.relError(dx, p.value), r.lo, r.hi].map(C.fmt), want, 'cau ' + id);
  }
});

test('answers are graded to the rounding, not to 1%', () => {
  assert.ok(C.isCorrect('5,33', 16 / 3));
  assert.ok(C.isCorrect('5.33', 16 / 3));
  assert.ok(C.isCorrect(' 0,2 ', 0.2));
  assert.ok(!C.isCorrect('5,3', 16 / 3));
  assert.ok(!C.isCorrect('158,5', 158));
  assert.ok(!C.isCorrect('', 0));
  assert.ok(!C.isCorrect('abc', 1));
});

test('7 quiz questions and 14 written problems, in order', () => {
  assert.equal(globalThis.CT_QUIZ.map((q) => 'ABCD'[q.a]).join(''), 'ADBDACB');
  globalThis.CT_QUIZ.forEach((q) => assert.equal(q.opts.length, 4));
  assert.deepEqual(globalThis.SAISO_PROBLEMS.map((p) => p.id), Array.from({ length: 14 }, (_, i) => i + 1));
});
