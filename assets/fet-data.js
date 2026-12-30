/* Bai tap Chuong 5: FET (/baitapfet), doi so tu Vi du 1 - 4 cua bai ly thuyet.
   Dap an va loi giai tinh bang assets/fet-calc.js, khong ghi tay. Don vi: V, mA, kohm, mA/V2; R_G1, R_G2 tinh bang Mohm.
   iq = I_D cua diem Q cho truoc.
   - jq:   JFET tu phan cuc, tim Q          (Vi du 1, 2a)
   - jr:   JFET tu phan cuc, chon R_S, R_D  (Vi du 2b)
   - fq:   E-MOSFET hoi tiep, tim Q         (Vi du 3a)
   - fr:   E-MOSFET hoi tiep, chon R_D      (Vi du 3b)
   - dq:   E-MOSFET cau phan ap, tim Q      (Vi du 4a)
   - dr:   E-MOSFET cau phan ap, chon R     (Vi du 4b), R_G2 = n.R_G1 */
(function () {
  "use strict";
  window.FET_PROBLEMS = [
    { id: 1, type: "jq", idss: 10, vp: -4, vdd: 18, rd: 1, rs: 0.47 },
    { id: 2, type: "jq", idss: 12, vp: -5, vdd: 24, rd: 1.5, rs: 0.56 },
    { id: 3, type: "jr", idss: 16, vp: -4, vdd: 20, iq: 4, vds: 12 },
    { id: 4, type: "jr", idss: 10, vp: -6, vdd: 15, iq: 5, vds: 6 },
    { id: 5, type: "fq", vdd: 15, rd: 1, vt: 4, k: 0.3 },
    { id: 6, type: "fq", vdd: 18, rd: 0.82, vt: 3, k: 0.3 },
    { id: 7, type: "fr", vdd: 20, vt: 5, k: 0.4, iq: 10 },
    { id: 8, type: "fr", vdd: 15, vt: 3, k: 0.3, iq: 6 },
    { id: 9, type: "dq", vdd: 20, rg1: 10, rg2: 10, rd: 1, rs: 0.47, vt: 4, k: 0.3 },
    { id: 10, type: "dq", vdd: 24, rg1: 22, rg2: 10, rd: 1.5, rs: 0.33, vt: 4, k: 0.3 },
    { id: 11, type: "dr", vdd: 24, rg1: 10, n: 1, vt: 5, k: 0.3, iq: 10, vds: 10 },
    { id: 12, type: "dr", vdd: 24, rg1: 12, n: 1.5, vt: 4, k: 0.5, iq: 12, vds: 8 }
  ];
})();
