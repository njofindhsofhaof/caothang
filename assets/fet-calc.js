/* Tinh toan cho trang /baitapfet: JFET tu phan cuc, E-MOSFET hoi tiep va cau phan ap (Chuong 5 Dien tu co ban).
   Don vi: V, mA, kohm (mA x kohm = V). Lam tron tung buoc nhu vi du mau cua bai ly thuyet:
   I_D, V_GS 2 chu so sau dau phay, dien tro tinh toi 1 ohm.
   Dung chung cho assets/fet.js va test/fet-calc.test.js. */
(function (root) {
  "use strict";

  var E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];

  function round(x, d) { var p = Math.pow(10, d); return Math.round((x + (x < 0 ? -1e-9 : 1e-9)) * p) / p; }
  function r2(x) { return round(x, 2); }
  function r3(x) { return round(x, 3); }

  /** Gia tri E12 gan nhat, x va ket qua tinh bang kohm. */
  function e12Nearest(x) {
    var best = null;
    for (var e = -4; e <= 3; e++) E12.forEach(function (m) {
      var v = Number((m * Math.pow(10, e)).toPrecision(3));
      if (best === null || Math.abs(v - x) < Math.abs(best - x)) best = v;
    });
    return best;
  }

  /** a.x^2 - b.x + c = 0 -> [nghiem nho, nghiem lon]. */
  function roots(a, b, c) {
    var s = Math.sqrt(b * b - 4 * a * c);
    return [(b - s) / (2 * a), (b + s) / (2 * a)];
  }

  /** JFET: I_D = I_DSS(1 - m.I_D)^2 voi m = R_S/|V_P|. */
  function jfetEq(c) {
    var m = c.rs / -c.vp;
    return { m: m, a: c.idss * m * m, b: 2 * c.idss * m + 1, c: c.idss };
  }
  /** E-MOSFET: I_D = k(u - r.I_D)^2 voi u = V_nguon - V_T, r = R_D (hoi tiep) hoac R_S (cau phan ap). */
  function mosEq(k, u, r) { return { u: u, r: r, a: k * r * r, b: 2 * k * u * r + 1, c: k * u * u }; }

  /** Dang 1: @param {{idss:number, vp:number, vdd:number, rd:number, rs:number}} c */
  function jfetQ(c) {
    var eq = jfetEq(c), x = roots(eq.a, eq.b, eq.c), id = r2(x[0]), id2 = r2(x[1]);
    return {
      eq: eq, id: id, id2: id2, vgs: r2(-id * c.rs), vgs2: r2(-id2 * c.rs),
      vds: r2(c.vdd - id * (c.rd + c.rs)), vs: r2(id * c.rs), vd: r2(c.vdd - id * c.rd)
    };
  }
  /** Dang 2: cho Q(id; vds). */
  function jfetR(c) {
    var s = Math.sqrt(c.id / c.idss);
    var vgs = r2(c.vp * (1 - s)), vgs2 = r2(c.vp * (1 + s));
    var rs = r3(-vgs / c.id), rd = r3((c.vdd - c.vds) / c.id - rs);
    var std = { rs: e12Nearest(rs), rd: e12Nearest(rd) };
    return { vgs: vgs, vgs2: vgs2, rs: rs, rd: rd, std: std,
      check: jfetQ({ idss: c.idss, vp: c.vp, vdd: c.vdd, rd: std.rd, rs: std.rs }) };
  }

  /** Dang 3: @param {{vdd:number, rd:number, vt:number, k:number}} c */
  function fbQ(c) {
    var eq = mosEq(c.k, c.vdd - c.vt, c.rd), x = roots(eq.a, eq.b, eq.c), id = r2(x[0]), id2 = r2(x[1]);
    var v = r2(c.vdd - id * c.rd);
    return { eq: eq, id: id, id2: id2, vgs: v, vgs2: r2(c.vdd - id2 * c.rd), vds: v, vd: v };
  }
  function mosVgs(c) {
    var s = Math.sqrt(c.id / c.k);
    return { vgs: r2(c.vt + s), vgs2: r2(c.vt - s) };
  }
  /** Dang 4: cho I_D. */
  function fbR(c) {
    var g = mosVgs(c), rd = r3((c.vdd - g.vgs) / c.id), std = { rd: e12Nearest(rd) };
    return { vgs: g.vgs, vgs2: g.vgs2, vds: g.vgs, rd: rd, std: std,
      check: fbQ({ vdd: c.vdd, rd: std.rd, vt: c.vt, k: c.k }) };
  }

  /** Dang 5: rg1, rg2 tinh bang Mohm. @param {{vdd:number, rg1:number, rg2:number, rd:number, rs:number, vt:number, k:number}} c */
  function divQ(c) {
    var vgg = r2(c.vdd * c.rg2 / (c.rg1 + c.rg2)), rg = r2(c.rg1 * c.rg2 / (c.rg1 + c.rg2));
    var eq = mosEq(c.k, vgg - c.vt, c.rs), x = roots(eq.a, eq.b, eq.c), id = r2(x[0]), id2 = r2(x[1]);
    return {
      vgg: vgg, rg: rg, eq: eq, id: id, id2: id2, vgs: r2(vgg - id * c.rs), vgs2: r2(vgg - id2 * c.rs),
      vds: r2(c.vdd - id * (c.rd + c.rs)), vs: r2(id * c.rs), vg: vgg, vd: r2(c.vdd - id * c.rd)
    };
  }
  /** Dang 6: cho Q(id; vds), R_G1 va R_G2 = n.R_G1. */
  function divR(c) {
    var rg2 = r2(c.n * c.rg1), vgg = r2(c.vdd * rg2 / (c.rg1 + rg2)), g = mosVgs(c);
    var rs = r3((vgg - g.vgs) / c.id), rd = r3((c.vdd - c.vds) / c.id - rs);
    var std = { rs: e12Nearest(rs), rd: e12Nearest(rd) };
    return { rg2: rg2, vgg: vgg, vgs: g.vgs, vgs2: g.vgs2, rs: rs, rd: rd, std: std,
      check: divQ({ vdd: c.vdd, rg1: c.rg1, rg2: rg2, rd: std.rd, rs: std.rs, vt: c.vt, k: c.k }) };
  }

  root.FET_CALC = {
    e12Nearest: e12Nearest, roots: roots, jfetQ: jfetQ, jfetR: jfetR, fbQ: fbQ, fbR: fbR, divQ: divQ, divR: divR
  };
})(typeof window !== "undefined" ? window : globalThis);
