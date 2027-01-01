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

  /** Vi du 2: opamp 1 dao, opamp 2 khong dao, opamp 3 so sanh.
      p.rp, p.rs (neu co): dien tro o ngo + cua opamp 1 va 2, khi do danh so R1 - R6. low: nguon am (mac dinh -vcc). */
  function comparator(p, low) {
    var six = p.rp !== undefined;
    return svg(660, 380, "Opamp 1 khuếch đại đảo R1 " + num(p.r1) + " kilo ohm, R2 " + num(p.r2) + " kilo ohm ra V o1; opamp 2 khuếch đại không đảo " + (six ? "R5 " : "R3 ") +
      num(p.r3) + " kilo ohm, " + (six ? "R6 " : "R4 ") + num(p.r4) + " kilo ohm ra V o2; opamp 3 so sánh V o1 ở ngõ cộng với V o2 ở ngõ trừ, nguồn " + (low === undefined ? "cộng trừ " + p.vcc : "cộng " + p.vcc + " volt và " + low) + " volt",
      wire("M50 83H180M145 83V35H280V100M240 100H370V148H440M180 117H145V135M500 165H590M50 223H180M240 240H370V182H440M180 257H145V345M145 288H280V240") +
      (six ? ground(145, 181) + wire("M145 135V181") + resV(145, 138, "3", p.rp, true) + resH(95, 223, "4", p.rs) : ground(145, 135)) + ground(145, 345) +
      resH(95, 83, "1", p.r1) + resH(212, 35, "2", p.r2) + resV(145, 302, six ? "5" : "3", p.r3, true) + resH(212, 288, six ? "6" : "4", p.r4, true) +
      amp(180, 100, "1", false) + amp(180, 240, "2", true) + amp(440, 165, "3", true) +
      wire("M470 147V103m-5 8l5 -8l5 8M470 183V227m-5 -8l5 8l5 -8", "op-src") +
      text(482, 113, "+V", "CC", " = +" + p.vcc + " V", "op-b op-warm") + text(482, 227, "−V", "CC", " = " + (low === undefined ? "−" + p.vcc : low) + " V", "op-b op-warm") +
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
  function lanes(list, aria) {
    var step = HALF * 2 + GAP, h = 26 + list.length * step - 14, out = "";
    list.forEach(function (ln, i) {
      var y0 = 26 + HALF + i * step, scale = HALF / ln.max;
      out += wire("M" + L + " " + (y0 - HALF - 12) + "V" + (y0 + HALF + 6) + "M" + L + " " + y0 + "H" + (R + 14), "op-axis") +
        wire("M" + (R + 14) + " " + (y0 - 4) + "l8 4l-8 4Z", "op-axis-h") + text(R + 28, y0 + 4, "t", "", "", "op-s") + text(L - 8, y0 + 4, "0", "", "", "op-s", "end");
      out += text(L + 8, y0 - HALF - 8, ln.name, ln.sub, ln.unit, "op-b " + (ln.cls || ""));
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

  /**
   * Vi du 2: V_o1, V_o2, V_o3 chung MOT he truc nhu ghi trong tap (cung kieu voi hinh trong bai ly thuyet).
   * Truc dung khong theo ti le: V_o1, V_o2 cao toi da SMALL px, V_o3 o muc +-BIG px.
   * low = 0: opamp so sanh cap nguon don, V_o3 chi o muc 0 hoac +V_CC.
   */
  function waveCmp(r, vcc, low) {
    var BIG = 132, SMALL = 78, Y0 = 170, x = r.cross;
    var amp = Math.abs(r.ac === 1 ? r.o1 : r.o2), level = r.ac === 1 ? r.o2 : r.o1;
    var scale = SMALL / Math.max(amp, Math.abs(level));
    var c1 = "op-c op-c-ac", c2 = "op-c op-c-warm", y3 = function (sign) { return low === 0 && sign < 0 ? Y0 : Y0 - sign * BIG; };
    var ts = x ? [x.t1, x.t2, x.t1 + 20, x.t2 + 20] : [], out = "";
    var flat = function (v, cls) { return wire("M" + L + " " + (Y0 - v * scale).toFixed(1) + "H" + R, cls); };
    out += wire("M" + L + " " + Y0 + "H" + (R + 30) + "M" + L + " " + (Y0 + BIG + 16) + "V14", "op-axis") +
      wire("M" + (R + 30) + " " + (Y0 - 4) + "l8 4l-8 4ZM" + (L - 4) + " 14l4 -8l4 8Z", "op-axis-h") +
      text(R + 32, Y0 + 20, "t") + text(L + 12, 18, "V (V)");
    ts.forEach(function (t, i) {
      var left = level < 0 && i % 2 === 1;      // ben phai t_2, t_4 co song di len
      out += wire("M" + X(t).toFixed(1) + " " + y3(1) + "V" + y3(-1), "op-dash") + text((X(t) + (left ? -4 : 4)).toFixed(1), Y0 + (level < 0 ? -7 : 17), "t", String(i + 1), "", "op-b", left ? "end" : "start");
    });
    /* so tren truc cach nhau it nhat 14 px: muc mot chieu sat dinh song thi day nhan ra xa */
    var gap = (Math.abs(level) - amp) * scale, push = gap > 0 && gap < 14 ? (14 - gap) * (level < 0 ? -1 : 1) : 0;
    var marks = r.ac ? [[vcc, BIG], [amp, amp * scale], [level, level * scale + push], [0, 0], [-amp, -amp * scale]]
      : [[vcc, BIG], [r.o1, r.o1 * scale], [r.o2, r.o2 * scale], [0, 0]];
    (low === 0 ? marks : marks.concat([[-vcc, -BIG]])).forEach(function (k) {
      out += text(L - 8, (Y0 - k[1] + 4).toFixed(1), num(k[0]), "", "", "op-s", "end");
    });
    out += !r.ac ? flat(r.o1, c1) + flat(r.o2, c2) : r.ac === 1 ? curve(sine(r.o1), Y0, scale, c1) + flat(r.o2, c2) : flat(r.o1, c1) + curve(sine(r.o2), Y0, scale, c2);
    [0].concat(ts).forEach(function (t, i, all) {
      out += wire("M" + X(t).toFixed(1) + " " + y3(i % 2 ? -r.first : r.first) + "H" + (i + 1 < all.length ? X(all[i + 1]).toFixed(1) : R), "op-c op-c-out");
    });
    /* chu thich tung duong, dat phia tren hinh de khong de len song */
    out += text(L + 90, 18, "V", "+", " = V" + tsub("o1"), "op-b op-ac") + text(L + 190, 18, "V", "−", " = V" + tsub("o2"), "op-b op-warm") +
      text(L + 290, 18, "V", "o3", " (nét đậm)");
    return svg(620, Y0 + BIG + 24, "V o1, V o2, V o3 vẽ chung một hệ trục; V o3 " +
      (x ? "đổi qua lại giữa " + (low === 0 ? "0 và " : "cộng và trừ ") + vcc + " volt tại t1, t2, t3, t4" : "luôn bằng " + (r.first > 0 ? "cộng " + vcc : low === 0 ? "0" : "trừ " + vcc) + " volt"), out);
  }

  root.OPAMP_SVG = { twoStage: twoStage, comparator: comparator, waveAmp: waveAmp, waveCmp: waveCmp };
})(typeof window !== "undefined" ? window : globalThis);
