/* So do cho trang /baitapopamp: mach hai tang, mach khuech dai roi so sanh (bo cuc giong hinh Vi du 1, 2 cua bai ly thuyet)
   va dang song. Cac ham tra ve chuoi SVG, chi ghep tu so lieu trong assets/opamp-data.js. Dung boi assets/opamp.js. */
(function (root) {
  "use strict";

  function num(x) { return String(Math.round(x * 100) / 100).replace(".", ",").replace("-", "−"); }
  function text(x, y, main, sub, rest, cls, anchor) {
    return '<text x="' + x + '" y="' + y + '" class="' + (cls || "op-b") + '" text-anchor="' + (anchor || "start") + '">' + main +
      (sub ? '<tspan class="op-sub" dy="3">' + sub + "</tspan>" : "") + (rest ? '<tspan dy="' + (sub ? -3 : 0) + '">' + rest + "</tspan>" : "") + "</text>";
  }
  function tsub(t) { return '<tspan class="op-sub" dy="3">' + t + "</tspan>"; }
  function wire(d, cls) { return '<path class="' + (cls || "op-w") + '" d="' + d + '"/>'; }
  function rect(x, y, w, h) { return '<rect class="op-r" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3"/>'; }
  function resH(x, y, sub, k, below) {       // x, y = tam dien tro
    return rect(x - 25, y - 9, 50, 18) + text(x, below ? y + 26 : y - 15, "R", sub, " = " + num(k) + " kΩ", "op-b", "middle");
  }
  function resV(x, y, sub, k, left) {        // y = canh tren
    return rect(x - 9, y, 18, 40) + text(left ? x - 16 : x + 16, y + 25, "R", sub, " = " + num(k) + " kΩ", "op-b", left ? "end" : "start");
  }
  function amp(x, y, n, plusTop) {           // y = ngo ra
    return '<path class="op-r" stroke-linejoin="round" d="M' + x + " " + (y - 36) + "V" + (y + 36) + "L" + (x + 60) + " " + y + 'Z"/>' +
      text(x + 12, y - 12, plusTop ? "+" : "−", "", "", "op-pm", "middle") + text(x + 12, y + 23, plusTop ? "−" : "+", "", "", "op-pm", "middle") +
      text(x + 30, y + 5, n, "", "", "op-b op-warm", "middle");
  }
  function dot(x, y) { return '<circle class="op-dot" cx="' + x + '" cy="' + y + '" r="3.6"/>'; }
  function ground(x, y) { return wire("M" + (x - 15) + " " + y + "h30m-24 6h18m-13 6h8"); }
  function svg(w, h, aria, body) { return '<svg class="op-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + aria + '">' + body + "</svg>"; }

  /** Vi du 1: tang 1 dao, tang 2 khong dao. */
  function twoStage(p) {
    return svg(660, 270, "Mạch hai tầng: tầng 1 khuếch đại đảo R1 " + num(p.r1) + " kilo ohm, R2 " + num(p.r2) +
      " kilo ohm; tầng 2 khuếch đại không đảo R5 " + num(p.r5) + " kilo ohm, R6 " + num(p.r6) + " kilo ohm",
      wire("M40 93H170M140 93V35H262V110M230 110H390M170 127H140V215M450 127H570M390 144H350V245M350 185H500V127") +
      ground(140, 215) + ground(350, 245) +
      resH(88, 93, "1", p.r1) + resH(200, 35, "2", p.r2) + resV(140, 155, "3", 10) + resH(320, 110, "4", 10) +
      resV(350, 202, "5", p.r5, true) + resH(425, 185, "6", p.r6, true) +
      amp(170, 110, "1", false) + amp(390, 127, "2", true) +
      dot(140, 93) + dot(262, 110) + dot(350, 185) + dot(500, 127) +
      text(32, 98, "V", "in", "", "op-b", "end") + text(262, 132, "V", "o1", "", "op-b op-ac", "middle") + text(578, 132, "V", "o2", "", "op-b op-ac"));
  }

  /** Vi du 2: opamp 1 dao, opamp 2 khong dao, opamp 3 so sanh. */
  function comparator(p) {
    return svg(660, 380, "Opamp 1 khuếch đại đảo R1 " + num(p.r1) + " kilo ohm, R2 " + num(p.r2) + " kilo ohm ra V o1; opamp 2 khuếch đại không đảo R3 " +
      num(p.r3) + " kilo ohm, R4 " + num(p.r4) + " kilo ohm ra V o2; opamp 3 so sánh V o1 ở ngõ cộng với V o2 ở ngõ trừ, nguồn cộng trừ " + p.vcc + " volt",
      wire("M50 83H180M145 83V35H280V100M240 100H370V148H440M180 117H145V135M500 165H590M50 223H180M240 240H370V182H440M180 257H145V345M145 288H280V240") +
      ground(145, 135) + ground(145, 345) +
      resH(95, 83, "1", p.r1) + resH(212, 35, "2", p.r2) + resV(145, 302, "3", p.r3, true) + resH(212, 288, "4", p.r4, true) +
      amp(180, 100, "1", false) + amp(180, 240, "2", true) + amp(440, 165, "3", true) +
      wire("M470 147V103m-5 8l5 -8l5 8M470 183V227m-5 -8l5 8l5 -8", "op-src") +
      text(482, 113, "+V", "CC", " = +" + p.vcc + " V", "op-b op-warm") + text(482, 227, "−V", "CC", " = −" + p.vcc + " V", "op-b op-warm") +
      dot(145, 83) + dot(280, 100) + dot(145, 288) + dot(280, 240) +
      text(42, 88, "V", "in1", "", "op-b", "end") + text(42, 228, "V", "in2", "", "op-b", "end") +
      text(325, 92, "V", "o1", "", "op-b op-ac", "middle") + text(325, 260, "V", "o2", "", "op-b op-warm", "middle") + text(598, 170, "V", "o3"));
  }

  /* ---------- dang song: 2 chu ky, 0 - 40 ms ---------- */
  var L = 84, R = 540, SPAN = 40, HALF = 46, GAP = 34;
  function X(t) { return L + t / SPAN * (R - L); }
  function sine(A) { return function (t) { return A * Math.sin(Math.PI * t / 10); }; }

  function curve(f, y0, scale, cls) {
    var pts = [];
    for (var i = 0; i <= 320; i++) { var t = i * SPAN / 320; pts.push(X(t).toFixed(1) + " " + (y0 - f(t) * scale).toFixed(1)); }
    return wire("M" + pts.join("L"), cls);
  }
  /** lane: {name, sub, unit, max, body(y0, scale), ticks:[v]} */
  function lanes(list, aria, marks) {
    var step = HALF * 2 + GAP, h = 26 + list.length * step + (marks && marks.length ? 16 : -14), out = "";
    (marks || []).forEach(function (m) {
      out += wire("M" + X(m.t).toFixed(1) + " 26V" + (h - 40), "op-dash") + text(X(m.t).toFixed(1), h - 26, "t", m.sub, "", "op-s op-warm", "middle");
    });
    list.forEach(function (ln, i) {
      var y0 = 26 + HALF + i * step, scale = HALF / ln.max;
      out += wire("M" + L + " " + (y0 - HALF - 12) + "V" + (y0 + HALF + 6) + "M" + L + " " + y0 + "H" + (R + 14), "op-axis") +
        wire("M" + (R + 14) + " " + (y0 - 4) + "l8 4l-8 4Z", "op-axis-h") + text(R + 28, y0 + 4, "t", "", "", "op-s") + text(L - 8, y0 + 4, "0", "", "", "op-s", "end");
      out += text(L + 8, y0 - HALF - 8, ln.name, ln.sub, ln.unit, "op-b " + (ln.cls || "")) + (ln.extra ? ln.extra(y0) : "");
      ln.ticks.forEach(function (v) {
        out += wire("M" + L + " " + (y0 - v * scale) + "H" + R, "op-dash") + text(L - 8, y0 - v * scale + 4, num(v), "", "", "op-s", "end");
      });
      out += ln.body(y0, scale);
    });
    return svg(620, h, aria, out);
  }

  /** Vi du 1, ngo vao sin: V_in (mV), V_o1, V_o2 (V), cat dinh o +-vcc neu co. */
  function waveAmp(vin, r, vcc) {
    var clip = function (t) { return Math.max(-vcc, Math.min(vcc, sine(r.raw2)(t))); };
    return lanes([
      { name: "V", sub: "in", unit: " (mV)", max: Math.abs(vin), ticks: [vin, -vin], body: function (y, s) { return curve(sine(vin), y, s, "op-c op-c-ink"); } },
      { name: "V", sub: "o1", unit: " (V)", cls: "op-ac", max: Math.abs(r.o1), ticks: [r.o1, -r.o1], body: function (y, s) { return curve(sine(r.o1), y, s, "op-c op-c-ac"); } },
      { name: "V", sub: "o2", unit: " (V)", cls: "op-warm", max: Math.abs(r.raw2), ticks: [r.peak, -r.peak],
        body: function (y, s) { return (r.sat ? curve(sine(r.raw2), y, s, "op-ghost") : "") + curve(clip, y, s, "op-c op-c-warm"); } }
    ], "Dạng sóng: V in biên độ " + num(Math.abs(vin)) + " milivolt, V o1 biên độ " + num(Math.abs(r.o1)) + " volt, V o2 biên độ " + num(r.peak) + " volt" + (r.sat ? ", bị cắt đỉnh" : ""));
  }

  /** Vi du 2: V+ (V_o1) va V- (V_o2) chong nhau, ben duoi la V_o3. */
  function waveCmp(r, vcc) {
    var f1 = r.ac === 1 ? sine(r.o1) : function () { return r.o1; }, f2 = r.ac === 2 ? sine(r.o2) : function () { return r.o2; };
    var amp = r.ac === 1 ? r.o1 : r.o2, level = r.ac === 1 ? r.o2 : r.o1, x = r.cross, marks = [], d;
    var y3 = function (y, s, sign) { return (y - sign * vcc * s).toFixed(1); };
    if (x) marks = [{ t: x.t1, sub: "1" }, { t: x.t2, sub: "2" }, { t: x.t1 + 20, sub: "3" }, { t: x.t2 + 20, sub: "4" }];
    return lanes([
      { name: "V", sub: "+", unit: " = V" + tsub("o1"), cls: "op-ac", max: Math.max(Math.abs(amp), Math.abs(level)), ticks: [amp, -amp],
        extra: function (y) { return text(L + 84, y - HALF - 8, "V", "−", " = V" + tsub("o2"), "op-b op-warm") + text(L + 160, y - HALF - 8, "(V)"); },
        body: function (y, s) {
          return curve(f1, y, s, "op-c op-c-ac") + curve(f2, y, s, "op-c op-c-warm") +
            text(R + 6, y - level * s + (level > 0 ? -6 : 16), num(level) + " V", "", "", "op-s " + (r.ac === 1 ? "op-warm" : "op-ac"));
        } },
      { name: "V", sub: "o3", unit: " (V)", max: vcc, ticks: [vcc, -vcc], body: function (y, s) {
        d = "M" + L + " " + y3(y, s, r.first);
        marks.forEach(function (m, i) { d += "H" + X(m.t).toFixed(1) + "V" + y3(y, s, i % 2 ? r.first : -r.first); });
        return wire(d + "H" + R, "op-c op-c-ink");
      } }
    ], "Dạng sóng: V cộng và V trừ của opamp 3, bên dưới là V o3 " + (x ? "đổi qua lại giữa cộng và trừ " + vcc + " volt" : "luôn bằng " + (r.first > 0 ? "cộng " : "trừ ") + vcc + " volt"), marks);
  }

  root.OPAMP_SVG = { twoStage: twoStage, comparator: comparator, waveAmp: waveAmp, waveCmp: waveCmp };
})(typeof window !== "undefined" ? window : globalThis);
