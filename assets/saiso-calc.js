/* Tinh toan cho trang /baitapsaiso: sai so tuyet doi, sai so tuong doi, cap chinh xac, khoang ket qua do.
   Dung chung cho assets/saiso.js va test/saiso-calc.test.js. Phan tram ghi theo don vi % (2,5 nghia la 2,5%). */
(function (root) {
  "use strict";

  /* De yeu cau lam tron 2 chu so thap phan: chi cho lech nua don vi cuoi.
     Khong dung PA_CALC.close vi no cho lech 1%, qua rong voi bai sai so (158,5 V se tinh la dung thay cho 158 V). */
  var ROUNDING = 0.0051;

  function clean(x) { return parseFloat(Number(x).toPrecision(12)); }

  /** ΔX = |X_Đ − X_T| */
  function absError(measured, actual) { return clean(Math.abs(measured - actual)); }
  /** δ_X = ΔX / X_T · 100 (%) */
  function relError(dx, actual) { return clean(dx / actual * 100); }
  /** CCX = ΔX_max / X_max · 100 (%) */
  function accuracyClass(dx, max) { return clean(dx / max * 100); }
  /** ΔX_max = CCX · X_max / 100 */
  function maxError(cls, max) { return clean(cls * max / 100); }
  /** @returns {{lo:number, hi:number}} khoang x − dx … x + dx */
  function interval(x, dx) { return { lo: clean(x - dx), hi: clean(x + dx) }; }

  /** @param {string} raw so hoc sinh nhap, dau phay hay cham deu duoc @returns {number} NaN neu khong doc duoc */
  function parse(raw) {
    var s = String(raw).trim().replace(/\s+/g, "").replace(",", ".");
    return /^(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN;
  }
  /** @param {string} raw @param {number} want @returns {boolean} */
  function isCorrect(raw, want) { return Math.abs(parse(raw) - want) <= ROUNDING; }

  /** @param {number} x @returns {string} toi da 2 chu so thap phan, dau phay: 2,27 ; 0,2 ; 35 */
  function fmt(x) { return String(Math.round(clean(x * 100)) / 100).replace(".", ","); }

  root.SAISO_CALC = {
    absError: absError, relError: relError, accuracyClass: accuracyClass, maxError: maxError,
    interval: interval, parse: parse, isCorrect: isCorrect, fmt: fmt
  };
})(typeof window !== "undefined" ? window : globalThis);
