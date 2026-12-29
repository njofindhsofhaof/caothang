import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('../assets/nhapmon-data.js', import.meta.url), 'utf8'), ctx);
const sets = ctx.window.CTR_SETS;

test('question bank has every set with the expected number of questions', () => {
  const counts = Object.fromEntries(sets.map((s) => [s.id, s.qs.length]));
  assert.deepEqual(counts, { hoctap: 81, giaotiep: 30, chuong7: 15, tonghop: 126 });
});

test('every question has 4 distinct options, a valid answer and a named group', () => {
  for (const s of sets) {
    for (const q of s.qs) {
      assert.ok(q.q, `${s.id}: câu trống`);
      assert.equal(new Set(q.o).size, 4, q.q);
      assert.ok(q.o.every(Boolean), q.q);
      assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < 4, q.q);
      assert.ok(s.groups[q.b], q.q);
    }
  }
});
