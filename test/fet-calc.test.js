import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis;
await import('../assets/phanap-calc.js');
await import('../assets/fet-calc.js');
await import('../assets/fet-data.js');
const C = globalThis.FET_CALC;
const { close } = globalThis.PA_CALC;
const problems = globalThis.FET_PROBLEMS;
const near = (got, want, msg) => assert.ok(close(got, want), `${msg}: ${got} khác ${want}`);

test('ví dụ 1, 2 của bài lý thuyết (JFET tự phân cực)', () => {
  const a = C.jfetQ({ idss: 8, vp: -6, vdd: 20, rd: 1.5, rs: 0.75 });
  assert.deepEqual([a.id, a.id2, a.vgs], [3.06, 20.94, -2.3]);
  near(a.vds, 13.12, 'V_DS');
  const b = C.jfetQ({ idss: 15, vp: -8, vdd: 12, rd: 1.5, rs: 0.68 });
  assert.deepEqual([b.id, b.id2, b.vgs, b.vds, b.vs, b.vd], [4.98, 27.77, -3.39, 1.14, 3.39, 4.53]);
  const r = C.jfetR({ idss: 15, vp: -8, vdd: 12, id: 10, vds: 4 });
  assert.deepEqual([r.vgs, r.vgs2, r.rs, r.rd, r.std], [-1.47, -14.53, 0.147, 0.653, { rs: 0.15, rd: 0.68 }]);
});

test('ví dụ 3 (E-MOSFET hồi tiếp)', () => {
  const a = C.fbQ({ vdd: 12, rd: 0.56, vt: 5, k: 0.3 });
  assert.deepEqual([a.id, a.vds], [5.12, 9.13]);
  const b = C.fbR({ vdd: 12, vt: 5, k: 0.3, id: 8 });
  assert.deepEqual([b.vgs, b.vgs2, b.rd, b.std.rd], [10.16, -0.16, 0.23, 0.22]);
});

test('ví dụ 4 (E-MOSFET cầu phân áp)', () => {
  const a = C.divQ({ vdd: 24, rg1: 15, rg2: 10, rd: 1.5, rs: 0.68, vt: 5, k: 0.3 });
  assert.deepEqual([a.vgg, a.rg, a.id, a.id2, a.vgs, a.vds, a.vs], [9.6, 6, 2.51, 18.23, 7.89, 18.53, 1.71]);
  const b = C.divR({ vdd: 24, rg1: 10, n: 1.5, vt: 5, k: 0.3, id: 15, vds: 6 });
  assert.deepEqual([b.rg2, b.vgg, b.vgs, b.rs, b.rd, b.std], [15, 14.4, 12.07, 0.155, 1.045, { rs: 0.15, rd: 1 }]);
});

test('đủ 12 bài, mỗi dạng 2 bài', () => {
  assert.deepEqual(problems.map((p) => p.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(problems.map((p) => p.type), ['jq', 'jq', 'jr', 'jr', 'fq', 'fq', 'fr', 'fr', 'dq', 'dq', 'dr', 'dr']);
});

/* Giai lai bang chia doi, khong lam tron, doc lap voi cong thuc nghiem trong fet-calc.js. */
function bisect(f, lo, hi) {
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
  return lo;
}

test('các bài tìm Q: đúng 1 nghiệm hợp lệ; học sinh giữ đủ chữ số vẫn được chấm đúng', () => {
  for (const p of problems) {
    if (p.type === 'jq') {
      const r = C.jfetQ(p);
      const v = bisect((x) => p.idss * (1 - x / p.vp) ** 2 + x / p.rs, p.vp, 0), id = -v / p.rs;
      near(id, r.id, 'I_D bài ' + p.id); near(v, r.vgs, 'V_GS bài ' + p.id);
      near(p.vdd - id * (p.rd + p.rs), r.vds, 'V_DS bài ' + p.id); near(p.vdd - id * p.rd, r.vd, 'V_D bài ' + p.id);
      assert.ok(r.vgs2 < p.vp && r.vds > 0);
    }
    if (p.type === 'fq' || p.type === 'dq') {
      const r = p.type === 'fq' ? C.fbQ(p) : C.divQ(p);
      const src = p.type === 'fq' ? p.vdd : r.vgg, rl = p.type === 'fq' ? p.rd : p.rs;
      const v = bisect((x) => p.k * (x - p.vt) ** 2 - (src - x) / rl, p.vt, src), id = (src - v) / rl;
      near(id, r.id, 'I_D bài ' + p.id); near(v, r.vgs, 'V_GS bài ' + p.id);
      near(p.vdd - id * (p.rd + (p.rs || 0)), r.vds, 'V_DS bài ' + p.id);
      if (p.rs) near(id * p.rs, r.vs, 'V_S bài ' + p.id);
      assert.ok(r.vgs2 < p.vt && r.vds > 0);
    }
  }
});

test('các bài chọn điện trở: thế ngược ra đúng Q, giá trị chuẩn cho Q lệch dưới 10%', () => {
  for (const p of problems) {
    const c = { ...p, id: p.iq };
    if (p.type === 'jr') {
      const r = C.jfetR(c), q = C.jfetQ({ ...p, rs: r.rs, rd: r.rd });
      near(q.id, p.iq, 'I_D bài ' + p.id); near(q.vds, p.vds, 'V_DS bài ' + p.id);
      assert.ok(Math.abs(r.check.id / p.iq - 1) < 0.1 && Math.abs(r.check.vds / p.vds - 1) < 0.1, 'bài ' + p.id);
    }
    if (p.type === 'fr') {
      const r = C.fbR(c);
      near(C.fbQ({ ...p, rd: r.rd }).id, p.iq, 'I_D bài ' + p.id);
      assert.ok(Math.abs(r.check.id / p.iq - 1) < 0.1, 'bài ' + p.id);
    }
    if (p.type === 'dr') {
      const r = C.divR(c), q = C.divQ({ ...p, rg2: r.rg2, rs: r.rs, rd: r.rd });
      near(q.id, p.iq, 'I_D bài ' + p.id); near(q.vds, p.vds, 'V_DS bài ' + p.id);
      assert.ok(Math.abs(r.check.id / p.iq - 1) < 0.1 && Math.abs(r.check.vds / p.vds - 1) < 0.1, 'bài ' + p.id);
    }
  }
});
