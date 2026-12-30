import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis;
await import('../assets/opamp-calc.js');
await import('../assets/opamp-data.js');
const C = globalThis.OPAMP_CALC;
const problems = globalThis.OPAMP_PROBLEMS;

test('ví dụ 1 của bài lý thuyết', () => {
  const p = { r1: 1, r2: 15, r5: 1, r6: 10, vcc: 15 };
  const a = C.twoStage(p, 100);
  assert.deepEqual([a.a1, a.a2, a.o1, a.raw2, a.o2, a.sat], [-15, 11, -1.5, -16.5, -15, true]);
  const b = C.twoStage(p, -50);
  assert.deepEqual([b.o1, b.o2, b.sat], [0.75, 8.25, false]);
  assert.deepEqual([C.twoStage(p, 50).raw2, C.twoStage(p, 50).peak], [-8.25, 8.25]);
});

test('ví dụ 2 của bài lý thuyết', () => {
  const p = { r1: 1, r2: 15, r3: 1, r4: 20, vcc: 12 };
  const run = (x, y) => { const r = C.compare(p, x, y); return [r.o1, r.o2, r.mode]; };
  assert.deepEqual(run({ dc: -100 }, { dc: 50 }), [1.5, 1.05, 'pos']);
  assert.deepEqual(run({ sin: -50 }, { dc: 100 }), [0.75, 2.1, 'neg']);
  assert.deepEqual(run({ dc: 200 }, { sin: 50 }), [-3, 1.05, 'neg']);
  assert.deepEqual(run({ sin: 200 }, { dc: 50 }), [-3, 1.05, 'pulse']);
  const x = C.compare(p, { sin: 200 }, { dc: 50 });
  assert.deepEqual([x.cross.k, x.cross.t1, x.cross.t2, x.first], [-0.35, 11.14, 18.86, -1]);
});

test('8 bài: 4 bài hai tầng, 4 bài so sánh, đủ số trường hợp như ví dụ', () => {
  assert.deepEqual(problems.map((p) => p.id), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(problems.map((p) => p.type), ['amp', 'amp', 'amp', 'amp', 'cmp', 'cmp', 'cmp', 'cmp']);
  for (const p of problems) assert.equal(p.cases.length, p.type === 'amp' ? 3 : 4);
});

test('tầng khuếch đại đầu không bão hoà; mỗi bài hai tầng có câu bão hoà và câu một chiều không bão hoà', () => {
  for (const p of problems.filter((q) => q.type === 'amp')) {
    const rs = p.cases.map((c) => C.twoStage(p, c.sin ?? c.dc));
    assert.ok(rs.every((r) => Math.abs(r.o1) < p.vcc), 'bài ' + p.id);
    assert.ok(rs.some((r) => r.sat), 'bài ' + p.id);
    assert.ok(p.cases.some((c, i) => c.dc !== undefined && !rs[i].sat), 'bài ' + p.id);
  }
});

/* Do lai bang cach lay mau tung 0,001 ms, doc lap voi cong thuc arcsin. */
test('mạch so sánh: mức V_o3 và mốc t1, t2 khớp khi dò theo thời gian', () => {
  for (const p of problems.filter((q) => q.type === 'cmp')) {
    p.cases.forEach(([x, y], i) => {
      const r = C.compare(p, x, y), name = `bài ${p.id} trường hợp ${i + 1}`;
      const at = (s, t) => (s.dc ?? s.sin * Math.sin(Math.PI * t / 10)) / 1000;
      const sign = (t) => ((-p.r2 / p.r1) * at(x, t) >= (1 + p.r4 / p.r3) * at(y, t) ? 1 : -1);
      const flips = [];
      for (let k = 1; k < 20000; k++) if (sign(k / 1000) !== sign((k - 1) / 1000)) flips.push(k / 1000);
      assert.equal(sign(0), r.first, name);
      assert.ok(Math.abs(r.o1) < p.vcc && Math.abs(r.o2) < p.vcc, name);
      if (!r.cross) return assert.deepEqual([flips.length, r.mode], [0, sign(0) > 0 ? 'pos' : 'neg'], name);
      assert.equal(flips.length, 2, name);
      assert.ok(Math.abs(flips[0] - r.cross.t1) < 0.01 && Math.abs(flips[1] - r.cross.t2) < 0.01, name);
    });
    assert.deepEqual(p.cases.map(([x, y]) => C.compare(p, x, y).mode === 'pulse'), [false, false, false, true]);
  }
});
