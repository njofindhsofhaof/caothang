/* So do cho trang /baitaptransistor: mach phan cuc BJT NPN (2 nguon hoac 1 nguon, co/khong R_E) va do thi DCLL.
   Dung lai cac lop dd-* trong assets/diode.css, bo sung trong assets/bjt.css. Dung boi assets/bjt.js. */
(function (root) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";

  function s(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(n);
    return n;
  }
  function line(g, x1, y1, x2, y2, cls) { return s("line", { x1: x1, y1: y1, x2: x2, y2: y2, "class": cls || "dd-wire" }, g); }
  function label(g, x, y, main, sub, anchor, cls) {
    var t = s("text", { x: x, y: y, "text-anchor": anchor || "start", "class": cls || "" }, g);
    t.appendChild(document.createTextNode(main));
    if (sub) { var ts = s("tspan", { dy: 4, "class": "dd-sub" }, t); ts.textContent = sub; }
    return t;
  }
  /** Dien tro zigzag dai len, bat dau tai (x, y); v = true: doc xuong, false: ngang sang phai. */
  function zigzag(x, y, len, v) {
    var lead = len * 0.12, step = (len - 2 * lead) / 12, d = "M" + x + " " + y;
    function to(a, o) { d += "L" + Math.round((v ? x + o : x + a) * 10) / 10 + " " + Math.round((v ? y + a : y + o) * 10) / 10; }
    to(lead, 0);
    for (var i = 0; i < 6; i++) to(lead + step * (2 * i + 1), i % 2 ? -8 : 8);
    to(len - lead, 0); to(len, 0);
    return d;
  }
  function resV(g, x, y, h) { s("path", { d: zigzag(x, y, h, true), "class": "dd-wire", fill: "none" }, g); }
  function resH(g, x, y, w) { s("path", { d: zigzag(x, y, w, false), "class": "dd-wire", fill: "none" }, g); }
  function arrowDown(g, x, y) { s("path", { d: "M" + (x - 4) + " " + (y - 7) + "L" + (x + 4) + " " + (y - 7) + "L" + x + " " + y + "Z", "class": "dd-cur" }, g); }
  function arrowRight(g, x, y) { s("path", { d: "M" + (x - 7) + " " + (y - 4) + "L" + (x - 7) + " " + (y + 4) + "L" + x + " " + y + "Z", "class": "dd-cur" }, g); }
  function path(g, d, cls) { return s("path", { d: d, "class": cls || "dd-wire", fill: "none" }, g); }
  function loopNum(g, x, y, n) { label(g, x, y, n, "", "middle", "bj-loop-t"); }

  /**
   * Mach phan cuc BJT NPN.
   * @param {{two:boolean, re:boolean}} o two = 2 nguon (V_BB rieng), nguoc lai R_B lay tu V_CC; re = co R_E.
   */
  function bias(o) {
    var aria = o.two
      ? "Mạch phân cực cố định: nguồn V_BB qua R_B vào cực B của transistor NPN, nguồn V_CC qua R_C vào cực C, cực E " + (o.re ? "qua R_E " : "") + "xuống mass"
      : "Mạch phân cực một nguồn: V_CC qua R_B vào cực B, V_CC qua R_C vào cực C, cực E qua R_E xuống mass";
    var svg = s("svg", { viewBox: (o.two ? "-36" : "0") + " 0 480 270", "class": "dd-svg bj-svg", role: "img", "aria-label": aria });
    var g = s("g", {}, svg);
    var top = 34, bot = 240, bx = 250, by = 140, cx = 274, vx = o.two ? cx : 212;

    /* transistor NPN */
    line(g, bx, by - 20, bx, by + 20, "dd-bar");
    line(g, bx, by - 7, cx, by - 22); line(g, bx, by + 7, cx, by + 22);
    s("path", { d: "M" + (cx - 1) + " " + (by + 21) + "l-10 -1 l5 -8 Z", "class": "dd-sym" }, g);
    label(g, bx - 8, by + 18, "B", "", "end", "dd-node");
    label(g, cx - 10, by - 22, "C", "", "end", "dd-node");
    label(g, cx - 10, by + 36, "E", "", "end", "dd-node");

    /* V_CC: mui ten huong len; mass o day */
    path(g, "M" + vx + " " + (o.two ? 44 : top) + "V14m-7 9l7 -9l7 9");
    label(g, vx + 14, 22, "V", "CC", "start", "dd-vcc");
    path(g, "M" + cx + " " + bot + "v8m-14 0h28m-22 6h16m-11 6h6");

    /* nhanh C - E */
    if (!o.two) line(g, cx, top, cx, 44);
    resV(g, cx, 44, 42); line(g, cx, 86, cx, by - 22);
    label(g, cx + 16, 70, "R", "C", "start");
    arrowDown(g, cx, 105); label(g, cx + 10, 107, "I", "C", "start", "dd-cur-label");
    arrowDown(g, cx, 178); label(g, cx + 10, 179, "I", "E", "start", "dd-cur-label");
    if (o.re) {
      line(g, cx, by + 22, cx, 188); resV(g, cx, 188, 40); line(g, cx, 228, cx, bot);
      label(g, cx + 16, 213, "R", "E", "start");
    } else {
      line(g, cx, by + 22, cx, bot);
    }

    /* nhanh B va vong 1 */
    arrowRight(g, 218, by); label(g, 208, by - 10, "I", "B", "middle", "dd-cur-label");
    if (o.two) {
      path(g, "M60 184V" + by + "H120M176 " + by + "H" + bx + "M60 194V" + bot + "H" + cx);
      line(g, 44, 184, 76, 184); s("line", { x1: 51, y1: 194, x2: 69, y2: 194, "class": "dd-bar", "stroke-width": 4 }, g);
      label(g, 38, 194, "V", "BB", "end");
      resH(g, 120, by, 56); label(g, 148, by - 16, "R", "B", "middle");
      s("circle", { cx: cx, cy: bot, r: 3.2, "class": "dd-dot" }, g);
      path(g, "M128 212A28 28 0 1 1 176 212", "bj-loop"); path(g, "M183.8 207.6L176 212L176.1 203", "bj-loop");
      loopNum(g, 152, 203, "1");
    } else {
      path(g, "M150 60V" + top + "H" + cx + "M150 106V" + by + "H" + bx);
      s("circle", { cx: vx, cy: top, r: 3.2, "class": "dd-dot" }, g);
      resV(g, 150, 60, 46); label(g, 134, 88, "R", "B", "end");
      path(g, "M176 50V222H250m-8 -6l8 6l-8 6", "bj-loop");
      loopNum(g, 192, 196, "1");
    }

    /* vong 2: tu V_CC di xuong qua R_C, C - E, R_E toi mass */
    path(g, "M352 34V240m-6 -8l6 8l6 -8", "bj-loop");
    loopNum(g, 368, 144, "2");
    return svg;
  }

  /**
   * Do thi DCLL: truc V_CE (V) va I_C (mA), duong noi (0; I_Cmax) - (V_CC; 0), cac diem Q.
   * @param {number} vcc V @param {number} icmaxMa mA @param {Array<{vce:number, icMa:number, name:string}>} pts
   */
  function loadLine(vcc, icmaxMa, pts) {
    var W = 440, H = 250, x0 = 60, y0 = 210, xw = 330, yh = 170;
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, "class": "dd-svg bj-svg", role: "img",
      "aria-label": "Đường tải tĩnh DCLL từ (0; I_Cmax) đến (V_CC; 0) và các điểm làm việc Q" });
    var g = s("g", {}, svg);
    var X = function (v) { return x0 + v / vcc * xw; };
    var Y = function (i) { return y0 - i / icmaxMa * yh; };
    line(g, x0, y0, x0 + xw + 24, y0, "bj-axis"); line(g, x0, y0, x0, y0 - yh - 22, "bj-axis");
    s("path", { d: "M" + (x0 + xw + 24) + " " + (y0 - 4) + "l8 4 l-8 4Z", "class": "bj-axis-h" }, g);
    s("path", { d: "M" + (x0 - 4) + " " + (y0 - yh - 22) + "l4 -8 l4 8Z", "class": "bj-axis-h" }, g);
    label(g, x0 + xw + 30, y0 + 22, "V", "CE", "end", "dd-val");
    label(g, x0 - 8, y0 - yh - 18, "I", "C", "end", "dd-val");
    line(g, X(0), Y(icmaxMa), X(vcc), Y(0), "bj-dcll");
    label(g, x0 - 6, Y(icmaxMa) + 4, String(icmaxMa).replace(".", ","), "", "end", "dd-val");
    label(g, X(vcc), y0 + 18, String(vcc).replace(".", ","), "", "middle", "dd-val");
    label(g, x0 - 6, y0 + 14, "0", "", "end", "dd-val");
    /* chu DCLL dat o doan duong tai xa cac diem Q nhat */
    var at = [0.55, 0.3, 0.75].map(function (k) {
      return { k: k, d: Math.min.apply(null, pts.map(function (p) { return Math.abs(p.vce / vcc - k); }).concat(1)) };
    }).reduce(function (a, b) { return b.d > a.d + 0.001 ? b : a; }).k;
    label(g, X(vcc * at) + 8, Y(icmaxMa * (1 - at)) - 6, "DCLL", "", "start", "bj-dcll-t");
    pts.forEach(function (p) {
      var px = X(p.vce), py = Y(p.icMa);
      s("circle", { cx: px, cy: py, r: 5, "class": "bj-q" }, g);
      label(g, px + 8, py - 8, p.name.charAt(0), p.name.slice(1), "start", "bj-q-t");
    });
    return svg;
  }

  root.BJT_SVG = { bias: bias, loadLine: loadLine };
})(typeof window !== "undefined" ? window : globalThis);
