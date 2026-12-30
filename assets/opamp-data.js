/* Bai tap Chuong 6: opamp (/baitapopamp), doi so tu Vi du 1, 2 cua bai ly thuyet.
   Dap an va loi giai tinh bang assets/opamp-calc.js, khong ghi tay. Don vi: kohm, mV; vcc tinh bang V.
   Ngo vao: {dc: mV} = mot chieu, {sin: mV} = he so truoc sin 100.pi.t.
   - amp: tang 1 khuech dai dao, tang 2 khuech dai khong dao   (Vi du 1)
   - cmp: opamp 1 dao, opamp 2 khong dao, opamp 3 so sanh      (Vi du 2), moi truong hop la [V_in1, V_in2] */
(function () {
  "use strict";
  window.OPAMP_PROBLEMS = [
    { id: 1, type: "amp", r1: 1, r2: 12, r5: 1, r6: 10, vcc: 12, cases: [{ dc: 100 }, { dc: -60 }, { sin: 40 }] },
    { id: 2, type: "amp", r1: 1, r2: 10, r5: 1, r6: 15, vcc: 15, cases: [{ dc: 80 }, { dc: -120 }, { sin: 60 }] },
    { id: 3, type: "amp", r1: 1.5, r2: 33, r5: 1.2, r6: 12, vcc: 12, cases: [{ dc: 30 }, { dc: -70 }, { sin: 80 }] },
    { id: 4, type: "amp", r1: 10, r2: 100, r5: 10, r6: 47, vcc: 9, cases: [{ dc: 150 }, { dc: -200 }, { sin: -120 }] },
    { id: 5, type: "cmp", r1: 1, r2: 12, r3: 1, r4: 18, vcc: 12, cases: [
      [{ dc: -150 }, { dc: 60 }], [{ sin: -80 }, { dc: 100 }], [{ dc: 150 }, { sin: 40 }], [{ sin: 200 }, { dc: 60 }]] },
    { id: 6, type: "cmp", r1: 1, r2: 10, r3: 1, r4: 15, vcc: 15, cases: [
      [{ dc: 100 }, { dc: -100 }], [{ sin: 50 }, { dc: -80 }], [{ dc: -250 }, { sin: 100 }], [{ sin: -300 }, { dc: 75 }]] },
    { id: 7, type: "cmp", r1: 1.5, r2: 33, r3: 1.2, r4: 12, vcc: 9, cases: [
      [{ dc: -50 }, { dc: 120 }], [{ sin: -60 }, { dc: 150 }], [{ dc: -100 }, { sin: 150 }], [{ sin: 100 }, { dc: -60 }]] },
    { id: 8, type: "cmp", r1: 10, r2: 150, r3: 10, r4: 150, vcc: 10, cases: [
      [{ dc: 80 }, { dc: -50 }], [{ sin: 40 }, { dc: -60 }], [{ dc: 120 }, { sin: -100 }], [{ dc: -60 }, { sin: 125 }]] }
  ];
})();
