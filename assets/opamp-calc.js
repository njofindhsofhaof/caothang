/* Tinh toan cho trang /baitapopamp: mach khuech dai hai tang va mach khuech dai roi so sanh (Chuong 6 Dien tu co ban).
   Don vi: dien tro kohm, ngo vao mV, ngo ra V, thoi gian ms. Tin hieu sin deu la A.sin(100.pi.t), chu ky 20 ms.
   Dung chung cho assets/opamp.js va test/opamp-calc.test.js. */
(function (root) {
  "use strict";

  var T = 20;

  function round(x, d) { var p = Math.pow(10, d); return Math.round((x + (x < 0 ? -1e-9 : 1e-9)) * p) / p; }
  function r4(x) { return round(x, 4); }
  function clamp(v, vcc) { return Math.max(-vcc, Math.min(vcc, v)); }

  function gainInv(rf, ri) { return r4(-rf / ri); }
  function gainNon(rf, ri) { return r4(1 + rf / ri); }

  /** Vi du 1. v = tri so mot chieu hoac he so truoc sin (mV). Ngo ra tinh bang V; raw2 = V_o2 chua xet bao hoa. */
  function twoStage(p, v) {
    var a1 = gainInv(p.r2, p.r1), a2 = gainNon(p.r6, p.r5);
    var o1 = r4(a1 * v / 1000), raw2 = r4(a2 * o1);
    return { a1: a1, a2: a2, o1: o1, raw2: raw2, o2: clamp(raw2, p.vcc), sat: Math.abs(raw2) > p.vcc, peak: Math.min(Math.abs(raw2), p.vcc) };
  }

  /**
   * Hai thoi diem dau tien A.sin(100.pi.t) = level.
   * @returns {{k:number, alpha:number, t1:number, t2:number}|null} null neu khong cat; alpha = arcsin|k| (rad), t tinh bang ms
   */
  function crossings(A, level) {
    var k = level / A;
    if (Math.abs(k) >= 1) return null;
    var alpha = Math.asin(Math.abs(k)), start = k >= 0 ? 0 : Math.PI;
    return {
      k: r4(k), alpha: r4(alpha),
      t1: round((start + alpha) / (2 * Math.PI) * T, 2),
      t2: round((start + Math.PI - alpha) / (2 * Math.PI) * T, 2)
    };
  }

  /**
   * Vi du 2. in1, in2: {dc: mV} hoac {sin: mV}, nhieu nhat mot ngo vao la sin.
   * mode: "pos" = +V_CC suot, "neg" = -V_CC suot, "pulse" = doi muc; first = dau cua V_o3 trong khoang 0 - t1.
   */
  function compare(p, in1, in2) {
    var a1 = gainInv(p.r2, p.r1), a2 = gainNon(p.r4, p.r3);
    var ac1 = in1.sin !== undefined, ac2 = in2.sin !== undefined;
    var o1 = r4(a1 * (ac1 ? in1.sin : in1.dc) / 1000), o2 = r4(a2 * (ac2 ? in2.sin : in2.dc) / 1000);
    var x = ac1 ? crossings(o1, o2) : ac2 ? crossings(o2, o1) : null;
    var at0 = (ac1 ? 0 : o1) >= (ac2 ? 0 : o2) ? 1 : -1;
    return { a1: a1, a2: a2, o1: o1, o2: o2, ac: ac1 ? 1 : ac2 ? 2 : 0, cross: x, first: at0,
      mode: x ? "pulse" : at0 > 0 ? "pos" : "neg" };
  }

  root.OPAMP_CALC = { T: T, clamp: clamp, twoStage: twoStage, compare: compare, crossings: crossings };
})(typeof window !== "undefined" ? window : globalThis);
