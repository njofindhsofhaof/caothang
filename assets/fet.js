/* Trang bai tap FET (/baitapfet): de trong assets/fet-data.js, dap an tinh bang assets/fet-calc.js,
   doc so/so sanh bang assets/phanap-calc.js, so do bang assets/fet-svg.js. Khung tab + o nhap giong assets/bjt.js. */
(function () {
  "use strict";

  var C = window.FET_CALC, F = window.PA_CALC, SVG = window.FET_SVG;
  var problems = Array.isArray(window.FET_PROBLEMS) ? window.FET_PROBLEMS : [];
  var app = document.getElementById("ftApp");
  if (!app || !C || !F || !SVG) return;

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return node;
  }
  /** "I_Cmax = V_CC/R_C" -> text co <sub>. */
  function rich(tag, text, attrs) {
    var node = el(tag, attrs);
    var re = /_(\{[^}]+\}|[0-9A-Za-z]+)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) node.appendChild(document.createTextNode(text.slice(last, m.index)));
      node.appendChild(el("sub", { text: m[1].replace(/[{}]/g, "") }));
      last = re.lastIndex;
    }
    if (last < text.length) node.appendChild(document.createTextNode(text.slice(last)));
    return node;
  }

  var n = function (x, d) { return F.fmt(x, d === undefined ? 2 : d).replace("-", "−"); };
  var mA = function (i) { return n(i) + " mA"; };
  var V = function (v) { return n(v) + " V"; };
  var ohm = function (k) { return F.fmtOhm(Math.round(k * 1000)); };       // kohm -> "470 Ω", "1,5 kΩ"
  var ohmRaw = function (k) { return n(k * 1000, 0) + " Ω"; };
  var kSum = function (a, b) { return "(" + n(a, 3) + " + " + n(b, 3) + ")"; };

  var KIND = {
    jq: "Dạng 1 · JFET tự phân cực: tìm điểm tĩnh Q",
    jr: "Dạng 2 · JFET tự phân cực: chọn R_S, R_D theo điểm Q",
    fq: "Dạng 3 · E-MOSFET hồi tiếp: tìm điểm tĩnh Q",
    fr: "Dạng 4 · E-MOSFET hồi tiếp: chọn R_D theo I_D",
    dq: "Dạng 5 · E-MOSFET cầu phân áp: tìm điểm tĩnh Q",
    dr: "Dạng 6 · E-MOSFET cầu phân áp: chọn R_G2, R_S, R_D theo điểm Q"
  };
  var HINT_Q = "Dòng nhập theo mA, điện áp theo V, làm tròn 2 chữ số sau dấu phẩy; dấu phẩy hay chấm đều được.";
  var HINT_R = "Điện trở nhập theo Ω, là giá trị tính được trước khi chọn giá trị chuẩn; điện áp theo V.";

  function volt(name, want) { return { label: name, unit: "V", want: want }; }
  function res(name, kohm) { return { label: name, unit: "Ω", want: kohm * 1000 }; }
  /** I_D = f(u - m.I_D)^2: khai trien hang dang thuc, dua ve phuong trinh bac 2, tinh delta, 2 nghiem. */
  function quadSteps(f, u, m, r) {
    var a = r.eq.a, b = r.eq.b, c = r.eq.c;
    return [
      "# Giải phương trình bậc 2",
      "I_D = " + n(f) + " × (" + n(u * u, 4) + " − " + n(2 * u * m, 5) + "·I_D + " + n(m * m, 6) + "·I_D²)",
      "⇔ " + n(a, 5) + "·I_D² − " + n(b, 5) + "·I_D + " + n(c, 5) + " = 0",
      "Δ = b² − 4ac = " + n(b, 5) + "² − 4 × " + n(a, 5) + " × " + n(c, 5) + " ≈ " + n(b * b - 4 * a * c, 3),
      "I_D1 = (" + n(b, 5) + " − √Δ)/(2 × " + n(a, 5) + ") ≈ " + mA(r.id),
      "I_D2 = (" + n(b, 5) + " + √Δ)/(2 × " + n(a, 5) + ") ≈ " + mA(r.id2)
    ];
  }
  function qName(id, vds) { return "Q(" + mA(id) + "; " + V(vds) + ")"; }
  function mosChips(p) { return ["V_T = " + V(p.vt), "k = " + n(p.k) + " mA/V²"]; }

  /* ---------- JFET tu phan cuc ---------- */
  function jq(p) {
    var r = C.jfetQ(p);
    return {
      chips: ["I_DSS = " + mA(p.idss), "V_P = " + V(p.vp), "V_DD = " + V(p.vdd), "R_D = " + ohm(p.rd), "R_S = " + ohm(p.rs), "R_G = 1 MΩ"],
      figs: [SVG.jfet()],
      asks: ["Xác định điểm tĩnh Q(I_D; V_DS).", "Tính điện áp V_S, V_D so với mass."],
      groups: [
        { title: "Điểm tĩnh Q", items: [{ label: "I_D", unit: "mA", want: r.id }, volt("V_GS", r.vgs), volt("V_DS", r.vds)] },
        { title: "Điện áp các cực", items: [volt("V_S", r.vs), volt("V_D", r.vd)] }],
      hint: HINT_Q + " V_GS của JFET kênh N mang dấu âm.",
      steps: [
        "# K2 cho vòng 1",
        "I_G·R_G + V_GS + I_S·R_S = 0",
        "⇒ V_GS = −I_D·R_S (do I_G = 0, I_D = I_S)",
        "# Thế vào công thức I_D (mA, kΩ)",
        "I_D = I_DSS(1 − V_GS/V_P)²",
        "⇔ I_D = " + n(p.idss) + " × [1 − (−I_D × " + n(p.rs, 3) + ")/(" + n(p.vp) + ")]²",
        "⇔ I_D = " + n(p.idss) + " × (1 − " + n(r.eq.m, 5) + "·I_D)²"
      ].concat(quadSteps(p.idss, 1, r.eq.m, r), [
        "# Chọn nghiệm (V_P ≤ V_GS ≤ 0)",
        "V_GS1 = −I_D1·R_S = −" + n(r.id) + " × " + n(p.rs, 3) + " ≈ " + V(r.vgs) + ": thoả " + n(p.vp) + " ≤ " + n(r.vgs) + " ≤ 0 ⇒ nhận",
        "V_GS2 = −I_D2·R_S = −" + n(r.id2) + " × " + n(p.rs, 3) + " ≈ " + V(r.vgs2) + " < V_P ⇒ loại",
        "Vậy I_D = " + mA(r.id),
        "# K2 cho vòng 2",
        "−V_DD + I_D·R_D + V_DS + I_S·R_S = 0",
        "⇒ V_DS = V_DD − I_D(R_D + R_S)",
        "V_DS = " + n(p.vdd) + " − " + n(r.id) + " × " + kSum(p.rd, p.rs) + " ≈ " + V(r.vds),
        "! Vậy " + qName(r.id, r.vds),
        "# Điện áp các cực so với mass",
        "! V_S = I_S·R_S = " + n(r.id) + " × " + n(p.rs, 3) + " ≈ " + V(r.vs),
        "! V_D = V_DD − I_D·R_D = " + n(p.vdd) + " − " + n(r.id) + " × " + n(p.rd, 3) + " ≈ " + V(r.vd),
        "# Kiểm tra lại",
        "V_D − V_S = " + n(r.vd) + " − " + n(r.vs) + " = " + V(r.vd - r.vs) + " = V_DS, khớp."
      ]),
      solFig: SVG.graph({
        x0: p.vp * 1.08, x1: 0, ymax: p.idss, from: p.vp, to: 0,
        curve: function (v) { return p.idss * Math.pow(1 - v / p.vp, 2); },
        line: [[0, 0], [-Math.min(p.idss, -p.vp / p.rs) * p.rs, Math.min(p.idss, -p.vp / p.rs)]],
        q: [r.vgs, r.id], marks: [{ v: p.vp, name: "V", sub: "P" }]
      }),
      solCap: "Đường cong: công thức I_D của JFET. Đường nét đứt: phương trình vòng 1, V_GS = −I_D·R_S. Giao điểm là Q."
    };
  }

  function jr(p) {
    var r = C.jfetR({ idss: p.idss, vp: p.vp, vdd: p.vdd, id: p.iq, vds: p.vds });
    return {
      chips: ["I_DSS = " + mA(p.idss), "V_P = " + V(p.vp), "V_DD = " + V(p.vdd), "R_G = 1 MΩ", qName(p.iq, p.vds)],
      figs: [SVG.jfet()],
      asks: ["Xác định R_S, R_D để mạch phân cực tại điểm tĩnh " + qName(p.iq, p.vds) + ", rồi chọn giá trị chuẩn E12."],
      groups: [{ title: "Giá trị tính được", items: [volt("V_GS", r.vgs), res("R_S", r.rs), res("R_D", r.rd)] }],
      hint: HINT_R + " V_GS của JFET kênh N mang dấu âm.",
      steps: [
        "# Tìm V_GS từ công thức I_D",
        "I_D = I_DSS(1 − V_GS/V_P)²",
        "⇔ " + n(p.iq) + " = " + n(p.idss) + " × [1 − V_GS/(" + n(p.vp) + ")]²",
        "⇔ 1 + V_GS/" + n(-p.vp) + " = ±√(" + n(p.iq) + "/" + n(p.idss) + ") = ±" + n(Math.sqrt(p.iq / p.idss), 4),
        "⇒ V_GS1 = " + V(r.vgs) + " ; V_GS2 = " + V(r.vgs2),
        "# Chọn nghiệm (V_P ≤ V_GS ≤ 0)",
        "V_GS1 = " + V(r.vgs) + ": thoả " + n(p.vp) + " ≤ " + n(r.vgs) + " ≤ 0 ⇒ nhận",
        "V_GS2 = " + V(r.vgs2) + " < V_P ⇒ loại",
        "# K2 cho vòng 1, tìm R_S",
        "I_G·R_G + V_GS + I_S·R_S = 0 ⇒ V_GS = −I_D·R_S (do I_G = 0, I_D = I_S)",
        "⇒ R_S = −V_GS / I_D = " + n(-r.vgs) + " / " + n(p.iq) + " = " + n(r.rs, 3) + " kΩ = " + ohmRaw(r.rs),
        "! Chọn R_S = " + ohm(r.std.rs),
        "# K2 cho vòng 2, tìm R_D",
        "−V_DD + I_D·R_D + V_DS + I_S·R_S = 0",
        "⇒ R_D = (V_DD − V_DS)/I_D − R_S",
        "R_D = (" + n(p.vdd) + " − " + n(p.vds) + ")/" + n(p.iq) + " − " + n(r.rs, 3) + " = " + n(r.rd, 3) + " kΩ = " + ohmRaw(r.rd),
        "! Chọn R_D = " + ohm(r.std.rd),
        "# Kiểm tra lại với giá trị đã chọn",
        "R_S = " + ohm(r.std.rs) + ", R_D = " + ohm(r.std.rd) + " ⇒ I_D ≈ " + mA(r.check.id) + ", V_DS ≈ " + V(r.check.vds) + ": gần điểm Q cần thiết kế."
      ]
    };
  }

  /* ---------- E-MOSFET ---------- */
  function mosGraph(p, src, r, rLine, q) {
    var ymax = q.id * 2, top = p.vt + Math.sqrt(ymax / p.k), end = src - ymax * rLine;
    return SVG.graph({
      x0: 0, x1: Math.max(src, top) * 1.02, ymax: ymax, from: p.vt, to: top,
      curve: function (v) { return p.k * Math.pow(v - p.vt, 2); },
      line: end >= 0 ? [[src, 0], [end, ymax]] : [[src, 0], [0, src / rLine]],
      q: [q.vgs, q.id], marks: [{ v: p.vt, name: "V", sub: "T" }, { v: src, name: "V", sub: r }]
    });
  }
  function vgsSteps(p, r) {
    return [
      "I_D = k(V_GS − V_T)²",
      "⇔ " + n(p.iq) + " = " + n(p.k) + " × (V_GS − " + n(p.vt) + ")²",
      "⇔ V_GS − " + n(p.vt) + " = ±√(" + n(p.iq) + "/" + n(p.k) + ") = ±" + n(Math.sqrt(p.iq / p.k), 4),
      "⇒ V_GS1 = " + V(r.vgs2) + " ; V_GS2 = " + V(r.vgs),
      "# Chọn nghiệm (V_GS ≥ V_T)",
      "V_GS1 = " + V(r.vgs2) + " < V_T = " + V(p.vt) + " ⇒ loại",
      "V_GS2 = " + V(r.vgs) + " ≥ V_T = " + V(p.vt) + " ⇒ nhận"
    ];
  }

  function fq(p) {
    var r = C.fbQ(p);
    return {
      chips: ["V_DD = " + V(p.vdd), "R_D = " + ohm(p.rd), "R_G = 10 MΩ"].concat(mosChips(p)),
      figs: [SVG.feedback()],
      asks: ["Xác định điểm tĩnh Q(I_D; V_DS).", "Tính điện áp V_D so với mass."],
      groups: [{ title: "Điểm tĩnh Q", items: [{ label: "I_D", unit: "mA", want: r.id }, volt("V_GS", r.vgs), volt("V_DS", r.vds), volt("V_D", r.vd)] }],
      hint: HINT_Q,
      steps: [
        "# K2 cho vòng 1",
        "−V_DD + I_D·R_D + I_G·R_G + V_GS = 0",
        "⇒ V_GS = V_DD − I_D·R_D (do I_G = 0)",
        "# Thế vào công thức I_D (mA, kΩ)",
        "I_D = k(V_GS − V_T)² = k[(V_DD − I_D·R_D) − V_T]²",
        "⇔ I_D = " + n(p.k) + " × [(" + n(p.vdd) + " − " + n(p.rd, 3) + "·I_D) − " + n(p.vt) + "]²",
        "⇔ I_D = " + n(p.k) + " × (" + n(r.eq.u) + " − " + n(r.eq.r, 3) + "·I_D)²"
      ].concat(quadSteps(p.k, r.eq.u, r.eq.r, r), [
        "# Chọn nghiệm (V_GS ≥ V_T)",
        "V_GS1 = V_DD − I_D1·R_D = " + n(p.vdd) + " − " + n(r.id) + " × " + n(p.rd, 3) + " ≈ " + V(r.vgs) + " ≥ V_T = " + V(p.vt) + " ⇒ nhận",
        "V_GS2 = V_DD − I_D2·R_D = " + n(p.vdd) + " − " + n(r.id2) + " × " + n(p.rd, 3) + " ≈ " + V(r.vgs2) + " < V_T ⇒ loại",
        "Vậy I_D = " + mA(r.id),
        "# K2 cho vòng 2",
        "−V_DD + I_D·R_D + V_DS = 0",
        "⇒ V_DS = V_DD − I_D·R_D = " + n(p.vdd) + " − " + n(r.id) + " × " + n(p.rd, 3) + " ≈ " + V(r.vds),
        "! Vậy " + qName(r.id, r.vds),
        "# Điện áp V_D so với mass",
        "! Cực S nối mass nên V_D = V_DS = " + V(r.vd),
        "# Kiểm tra lại",
        "I_D = " + n(p.k) + " × (" + n(r.vgs) + " − " + n(p.vt) + ")² ≈ " + mA(p.k * Math.pow(r.vgs - p.vt, 2)) + ", khớp."
      ]),
      solFig: mosGraph(p, p.vdd, "DD", p.rd, r),
      solCap: "Đường cong: công thức I_D của E-MOSFET. Đường nét đứt: phương trình vòng 1, V_GS = V_DD − I_D·R_D. Giao điểm là Q."
    };
  }

  function fr(p) {
    var r = C.fbR({ vdd: p.vdd, vt: p.vt, k: p.k, id: p.iq });
    return {
      chips: ["V_DD = " + V(p.vdd), "R_G = 10 MΩ"].concat(mosChips(p), ["I_D = " + mA(p.iq)]),
      figs: [SVG.feedback()],
      asks: ["Chọn R_D để transistor hoạt động tại điểm tĩnh Q có I_D = " + mA(p.iq) + ": tính V_GS, V_DS, R_D rồi chọn giá trị chuẩn E12."],
      groups: [{ title: "Giá trị tính được", items: [volt("V_GS", r.vgs), volt("V_DS", r.vds), res("R_D", r.rd)] }],
      hint: HINT_R,
      steps: [
        "# Tìm V_GS từ công thức I_D"
      ].concat(vgsSteps(p, r), [
        "# Tìm V_DS",
        "I_G = 0 nên R_G không sụt áp ⇒ V_DS = V_GS = " + V(r.vds),
        "# K2 cho vòng 2, tìm R_D",
        "−V_DD + I_D·R_D + V_DS = 0",
        "⇒ R_D = (V_DD − V_DS)/I_D",
        "R_D = (" + n(p.vdd) + " − " + n(r.vds) + ")/" + n(p.iq) + " = " + n(r.rd, 3) + " kΩ = " + ohmRaw(r.rd),
        "! Chọn R_D = " + ohm(r.std.rd),
        "# Kiểm tra lại với giá trị đã chọn",
        "R_D = " + ohm(r.std.rd) + " ⇒ I_D ≈ " + mA(r.check.id) + ", V_DS ≈ " + V(r.check.vds) + ": sát yêu cầu I_D = " + mA(p.iq) + "."
      ])
    };
  }

  function dq(p) {
    var r = C.divQ(p), sum = "(" + n(p.rg1) + " + " + n(p.rg2) + ")";
    return {
      chips: ["V_DD = " + V(p.vdd), "R_G1 = " + n(p.rg1) + " MΩ", "R_G2 = " + n(p.rg2) + " MΩ", "R_D = " + ohm(p.rd), "R_S = " + ohm(p.rs)].concat(mosChips(p)),
      figs: [SVG.divider()],
      asks: ["Xác định điểm tĩnh Q(I_D; V_DS).", "Tính điện áp V_S, V_G, V_D so với mass."],
      groups: [
        { title: "Mạch tương đương", items: [volt("V_GG", r.vgg), { label: "R_G", unit: "MΩ", want: r.rg }] },
        { title: "Điểm tĩnh Q", items: [{ label: "I_D", unit: "mA", want: r.id }, volt("V_GS", r.vgs), volt("V_DS", r.vds)] },
        { title: "Điện áp các cực", items: [volt("V_S", r.vs), volt("V_G", r.vg), volt("V_D", r.vd)] }],
      hint: HINT_Q,
      steps: [
        "# Mạch tương đương",
        "V_GG = V_DD·R_G2/(R_G1 + R_G2) = " + n(p.vdd) + " × " + n(p.rg2) + "/" + sum + " = " + V(r.vgg),
        "R_G = R_G1·R_G2/(R_G1 + R_G2) = " + n(p.rg1) + " × " + n(p.rg2) + "/" + sum + " ≈ " + n(r.rg) + " MΩ",
        "# K2 cho vòng 1",
        "−V_GG + I_G·R_G + V_GS + I_S·R_S = 0",
        "⇒ V_GS = V_GG − I_D·R_S = " + n(r.vgg) + " − " + n(p.rs, 3) + "·I_D (do I_G = 0, I_D = I_S)",
        "# Thế vào công thức I_D (mA, kΩ)",
        "I_D = k(V_GS − V_T)² = k(V_GG − I_D·R_S − V_T)²",
        "⇔ I_D = " + n(p.k) + " × (" + n(r.vgg) + " − " + n(p.rs, 3) + "·I_D − " + n(p.vt) + ")²",
        "⇔ I_D = " + n(p.k) + " × (" + n(r.eq.u) + " − " + n(r.eq.r, 3) + "·I_D)²"
      ].concat(quadSteps(p.k, r.eq.u, r.eq.r, r), [
        "# Chọn nghiệm (V_GS ≥ V_T)",
        "V_GS1 = V_GG − I_D1·R_S = " + n(r.vgg) + " − " + n(r.id) + " × " + n(p.rs, 3) + " ≈ " + V(r.vgs) + " ≥ V_T = " + V(p.vt) + " ⇒ nhận",
        "V_GS2 = V_GG − I_D2·R_S = " + n(r.vgg) + " − " + n(r.id2) + " × " + n(p.rs, 3) + " ≈ " + V(r.vgs2) + " < V_T ⇒ loại",
        "Vậy I_D = " + mA(r.id),
        "# K2 cho vòng 2",
        "−V_DD + I_D·R_D + V_DS + I_S·R_S = 0",
        "⇒ V_DS = V_DD − I_D(R_D + R_S)",
        "V_DS = " + n(p.vdd) + " − " + n(r.id) + " × " + kSum(p.rd, p.rs) + " ≈ " + V(r.vds),
        "! Vậy " + qName(r.id, r.vds),
        "# Điện áp các cực so với mass",
        "! V_S = I_S·R_S = " + n(r.id) + " × " + n(p.rs, 3) + " ≈ " + V(r.vs),
        "! V_G = V_GG = " + V(r.vg) + " (do I_G = 0)",
        "! V_D = V_DD − I_D·R_D = " + n(p.vdd) + " − " + n(r.id) + " × " + n(p.rd, 3) + " ≈ " + V(r.vd),
        "# Kiểm tra lại",
        "V_D − V_S = " + n(r.vd) + " − " + n(r.vs) + " = " + V(r.vd - r.vs) + " = V_DS, khớp.",
        "V_G − V_S = " + n(r.vg) + " − " + n(r.vs) + " = " + V(r.vg - r.vs) + " = V_GS, khớp."
      ]),
      solFig: mosGraph(p, r.vgg, "GG", p.rs, r),
      solCap: "Đường cong: công thức I_D của E-MOSFET. Đường nét đứt: phương trình vòng 1, V_GS = V_GG − I_D·R_S. Giao điểm là Q."
    };
  }

  function dr(p) {
    var r = C.divR({ vdd: p.vdd, rg1: p.rg1, n: p.n, vt: p.vt, k: p.k, id: p.iq, vds: p.vds });
    var ratio = "R_G2 = " + (p.n === 1 ? "" : n(p.n) + "·") + "R_G1";
    return {
      chips: ["V_DD = " + V(p.vdd), "R_G1 = " + n(p.rg1) + " MΩ", ratio].concat(mosChips(p), [qName(p.iq, p.vds)]),
      figs: [SVG.divider()],
      asks: ["Chọn R_G2, R_S, R_D để transistor hoạt động tại điểm tĩnh " + qName(p.iq, p.vds) + ", biết " + ratio + " và R_G1 = " + n(p.rg1) + " MΩ. Chọn R_S, R_D theo giá trị chuẩn E12."],
      groups: [
        { title: "Cầu phân áp", items: [{ label: "R_G2", unit: "MΩ", want: r.rg2 }, volt("V_GG", r.vgg)] },
        { title: "Giá trị tính được", items: [volt("V_GS", r.vgs), res("R_S", r.rs), res("R_D", r.rd)] }],
      hint: HINT_R + " Riêng R_G2 nhập theo MΩ.",
      steps: [
        "# Tìm R_G2 và V_GG",
        "! " + ratio + " = " + (p.n === 1 ? "" : n(p.n) + " × " + n(p.rg1) + " = ") + n(r.rg2) + " MΩ",
        "V_GG = V_DD·R_G2/(R_G1 + R_G2) = " + n(p.vdd) + " × " + n(r.rg2) + "/(" + n(p.rg1) + " + " + n(r.rg2) + ") = " + V(r.vgg),
        "# Tìm V_GS từ công thức I_D"
      ].concat(vgsSteps(p, r), [
        "# K2 cho vòng 1, tìm R_S",
        "−V_GG + I_G·R_G + V_GS + I_S·R_S = 0 ⇒ V_GS = V_GG − I_D·R_S (do I_G = 0, I_D = I_S)",
        "⇒ R_S = (V_GG − V_GS)/I_D",
        "R_S = (" + n(r.vgg) + " − " + n(r.vgs) + ")/" + n(p.iq) + " ≈ " + n(r.rs, 3) + " kΩ = " + ohmRaw(r.rs),
        "! Chọn R_S = " + ohm(r.std.rs),
        "# K2 cho vòng 2, tìm R_D",
        "−V_DD + I_D·R_D + V_DS + I_S·R_S = 0",
        "⇒ R_D = (V_DD − V_DS)/I_D − R_S",
        "R_D = (" + n(p.vdd) + " − " + n(p.vds) + ")/" + n(p.iq) + " − " + n(r.rs, 3) + " ≈ " + n(r.rd, 3) + " kΩ = " + ohmRaw(r.rd),
        "! Chọn R_D = " + ohm(r.std.rd),
        "# Kiểm tra lại với giá trị đã chọn",
        "R_S = " + ohm(r.std.rs) + ", R_D = " + ohm(r.std.rd) + " ⇒ I_D ≈ " + mA(r.check.id) + ", V_DS ≈ " + V(r.check.vds) + ": gần điểm Q yêu cầu."
      ])
    };
  }

  var BUILD = { jq: jq, jr: jr, fq: fq, fr: fr, dq: dq, dr: dr };

  /* ---------- o nhap ---------- */
  function makeField(it, pid) {
    var aria = it.label.replace(/_/g, " ") + (it.unit ? " (" + it.unit + ")" : "") + ", bài " + pid;
    var input = el("input", { type: "text", inputmode: it.want < 0 ? "text" : "decimal", autocomplete: "off", spellcheck: "false", "aria-label": aria });
    return { node: input, label: el("label", { "class": "kh-field" }, [rich("span", it.label + " ="), input, el("span", { "class": "dd-unit", text: it.unit })]),
      check: function () { return F.close(F.parseAnswer(input.value.replace(/[−–]/g, "-")), it.want); } };
  }

  /** "# ..." = tieu de buoc, "! ..." = dong ket qua, con lai la dong tinh. */
  function stepLine(raw) {
    var t = raw.replace(/(^|[^0-9,])1·I_D/g, "$1I_D");      // he so 1 khong ghi
    if (t.indexOf("# ") === 0) return rich("h4", t.slice(2));
    if (t.indexOf("! ") === 0) return rich("p", t.slice(2), { "class": "ft-ans" });
    return rich("p", t);
  }

  /* ---------- 1 bai ---------- */
  function buildProblem(p) {
    var d = BUILD[p.type](p);
    var fields = [];
    var card = el("article", { "class": "kh-prob pa-prob dd-prob ft-prob" });
    var msg = el("p", { "class": "kh-msg", role: "status" });
    var form = el("form", { "class": "kh-form", novalidate: "" });
    d.groups.forEach(function (gr) {
      var wrap = el("div", { "class": "kh-fields" });
      gr.items.forEach(function (it) { var f = makeField(it, p.id); fields.push(f); wrap.appendChild(f.label); });
      form.appendChild(el("div", { "class": "pa-group-in" }, [rich("h3", gr.title), wrap]));
    });
    var resetBtn = el("button", { "class": "kh-btn secondary", type: "button", text: "Làm lại" });
    form.appendChild(el("div", { "class": "kh-actions" }, [el("button", { "class": "kh-btn", type: "submit", text: "Kiểm tra" }), resetBtn]));
    form.appendChild(msg);

    function mark(f, state) { f.node.classList.remove("ok", "bad"); if (state) f.node.classList.add(state); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var filled = fields.filter(function (f) { return f.node.value.trim() !== ""; });
      if (!filled.length) { msg.className = "kh-msg"; msg.textContent = "Hãy nhập đáp án rồi bấm Kiểm tra."; return; }
      var right = 0;
      fields.forEach(function (f) {
        if (f.node.value.trim() === "") return mark(f, null);
        var ok = f.check();
        mark(f, ok ? "ok" : "bad");
        if (ok) right++;
      });
      var allOk = right === fields.length, empty = fields.length - filled.length;
      card.classList.toggle("correct", allOk);
      msg.className = "kh-msg " + (allOk ? "ok" : "bad");
      msg.textContent = allOk ? "Đúng hết rồi!" :
        "Đúng " + right + "/" + fields.length + " ô" + (empty ? ", còn " + empty + " ô trống." : ". Sửa ô đỏ hoặc mở lời giải.");
    });

    var solution = el("details", { "class": "kh-sol pa-sol" }, [el("summary", { text: "Xem đáp án & lời giải chi tiết" })]);
    resetBtn.addEventListener("click", function () {
      fields.forEach(function (f) { f.node.value = ""; mark(f, null); });
      card.classList.remove("correct");
      msg.className = "kh-msg";
      msg.textContent = "";
      solution.open = false;
    });
    solution.appendChild(el("div", { "class": "ft-steps" }, d.steps.map(stepLine)));
    if (d.solFig) solution.appendChild(el("figure", { "class": "pa-fig" }, [d.solFig, rich("figcaption", d.solCap)]));

    card.appendChild(el("div", { "class": "kh-head" }, [
      el("span", { "class": "kh-num", text: "Bài " + p.id }),
      rich("h2", KIND[p.type], { "class": "kh-ask" })
    ]));
    card.appendChild(el("ul", { "class": "pa-givens" }, d.chips.map(function (t) { return rich("li", t); })));
    d.figs.forEach(function (f) { card.appendChild(el("figure", { "class": "pa-fig" }, [f])); });
    card.appendChild(el("ol", { "class": "pa-asks" }, d.asks.map(function (a) { return rich("li", a); })));
    card.appendChild(rich("p", d.hint, { "class": "kh-hint" }));
    card.appendChild(form);
    card.appendChild(solution);
    return card;
  }

  /* ---------- tabs ---------- */
  var tabs = el("div", { "class": "kh-tabs", role: "tablist", "aria-label": "Chọn bài" });
  var panels = el("div");
  var entries = [];

  problems.forEach(function (p) {
    var panel = el("section", { role: "tabpanel", id: "bai" + p.id, hidden: "", "aria-label": "Bài " + p.id }, [buildProblem(p)]);
    var tab = el("button", { type: "button", role: "tab", text: "Bài " + p.id, "aria-controls": "bai" + p.id });
    tab.addEventListener("click", function () { select(p.id, true); });
    tabs.appendChild(tab);
    panels.appendChild(panel);
    entries.push({ id: p.id, tab: tab, panel: panel });
  });

  function select(id, updateHash) {
    entries.forEach(function (e) {
      var active = e.id === id;
      e.tab.setAttribute("aria-selected", active ? "true" : "false");
      e.panel.hidden = !active;
    });
    if (updateHash && history.replaceState) history.replaceState(null, "", "#bai" + id);
  }

  app.appendChild(tabs);
  app.appendChild(panels);
  var fromHash = /^#bai(\d+)$/.exec(location.hash);
  var initial = fromHash ? parseInt(fromHash[1], 10) : 0;
  select(entries.some(function (e) { return e.id === initial; }) ? initial : (entries[0] && entries[0].id), false);
})();
