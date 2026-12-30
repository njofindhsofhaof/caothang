import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ctx = { window: {} };
vm.runInNewContext(read('assets/onthidld-data.js'), ctx);
const bank = ctx.window.CT_QUIZ;
const exams = [...read('dethithudoluongdien.html').matchAll(/data-q="([^"]+)"/g)].map((m) => m[1].split(',').map(Number));

test('5 mock exams use 10 questions each, none repeated across exams', () => {
  assert.equal(exams.length, 5);
  assert.ok(exams.every((e) => e.length === 10));
  assert.equal(new Set(exams.flat()).size, 50);
  assert.ok(exams.flat().every((n) => bank[n - 1]));
});

test('each exam covers 4 chapters as 3-2-3-2', () => {
  const starts = [...bank].flatMap((q, i) => (q.sec ? [i + 1] : []));
  for (const e of exams) {
    const perChapter = starts.map((s, k) => e.filter((n) => n >= s && n < (starts[k + 1] ?? Infinity)).length);
    assert.deepEqual(perChapter, [3, 2, 3, 2]);
  }
});
