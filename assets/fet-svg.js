/* So do cho trang /baitapfet: JFET tu phan cuc, E-MOSFET hoi tiep, E-MOSFET cau phan ap, va do thi tim Q.
   Dung lai cac lop dd-* (assets/diode.css) va bj-* (assets/bjt.css). Dung boi assets/fet.js. */
(function (root) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var MX = 274, TOP = 34, BOT = 252;

  function s(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(n);
    return n;
  }
  function wire(g, d, cls) { return s("path", { d: d, "class": cls || "dd-wire" }, g); }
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
  function dot(g, x, y) { s("circle", { cx: x, cy: y, r: 3.2, "class": "dd-dot" }, g); }
  function arrowDown(g, x, y) { wire(g, "M" + (x - 4) + " " + (y - 7) + "h8l-4 7Z", "dd-cur"); }
  function loopMark(g, x, y, n) {
    s("circle", { cx: x, cy: y, r: 11, "class": "dd-loop-c" }, g);
    s("text", { x: x, y: y + 4, "text-anchor": "middle", "class": "dd-loop-t" }, g).textContent = n;
  }
  /** Vong co mui ten cho biet chieu di vong K2 (chieu kim dong ho). */
  function loop(g, x, y, n) {
    wire(g, "M" + (x - 16) + " " + (y + 16) + "A22.6 22.6 0 1 1 " + (x + 16) + " " + (y + 16), "dd-loop").setAttribute("fill", "none");
    wire(g, "M" + (x + 12) + " " + (y + 20) + "l9 -1l-6 -7Z", "dd-loop-h");
    loopMark(g, x, y, n);
  }

  function canvas(aria) {
    var svg = s("svg", { viewBox: "0 0 480 282", "class": "dd-svg", role: "img", "aria-label": aria });
    return { svg: svg, g: s("g", {}, svg) };
  }

  /** Nhanh D - S: V_DD, R_D, (R_S), mass. yD, yS = cao do chan D, S cua transistor. */
  function mainBranch(g, yD, yS, hasRs) {
    wire(g, "M" + MX + " 20V46M" + MX + " 86V" + yD);
    wire(g, "M" + (MX - 6) + " 24l6 -9l6 9");
    label(g, MX + 14, 22, "V", "DD", "start", "dd-vcc");
    resV(g, MX, 46, 40);
    label(g, MX + 16, 71, "R", "D");
    arrowDown(g, MX, 101); label(g, MX + 10, 104, "I", "D", "start", "dd-cur-label");
    if (hasRs) {
      wire(g, "M" + MX + " " + yS + "V190M" + MX + " 230V" + BOT);
      resV(g, MX, 190, 40);
      label(g, MX + 16, 215, "R", "S");
      arrowDown(g, MX, 182); label(g, MX + 10, 184, "I", "S", "start", "dd-cur-label");
    } else {
      wire(g, "M" + MX + " " + yS + "V" + BOT);
    }
    wire(g, "M" + MX + " " + BOT + "v8m-14 0h28m-22 6h16m-11 6h6");
    label(g, MX + 8, yD + 2, "D", "", "start", "dd-node");
    label(g, MX + 8, yS + 6, "S", "", "start", "dd-node");
    /* vong 2: tu V_DD di xuong qua R_D, D - S toi mass, khop dau trong phuong trinh K2 */
    wire(g, "M370 34V250", "dd-loop"); wire(g, "M365 243h10l-5 10Z", "dd-loop-h");
    loopMark(g, 370, 142, "2");
  }

  function jfet() {
    var c = canvas("Mạch tự phân cực JFET kênh N: V_DD qua R_D vào cực D, cực S qua R_S xuống mass, cực G qua R_G xuống mass"), g = c.g;
    mainBranch(g, 126, 158, true);
    wire(g, "M250 120V164", "dd-bar");
    wire(g, "M250 126H" + MX + "M250 158H" + MX + "M206 142H250M140 142H110V" + BOT + "H" + MX);
    wire(g, "M248 142l-12 -5v10Z", "dd-sym");
    resH(g, 140, 142, 66); label(g, 173, 126, "R", "G", "middle");
    label(g, 226, 134, "G", "", "middle", "dd-node");
    dot(g, MX, BOT);
    loop(g, 190, 202, "1");
    return c.svg;
  }

  /** Ky hieu E-MOSFET kenh N, chan G o (242, 158). */
  function emos(g) {
    wire(g, "M242 122V158", "dd-wire");
    wire(g, "M251 115V129M251 133V147M251 151V165", "dd-bar");
    wire(g, "M251 122H" + MX + "M251 158H" + MX + "M251 140H" + MX + "V158");
    wire(g, "M253 140l11 -5v10Z", "dd-sym");
    label(g, 230, 150, "G", "", "middle", "dd-node");
  }

  function feedback() {
    var c = canvas("Mạch phân cực hồi tiếp E-MOSFET kênh N: V_DD qua R_D vào cực D, R_G nối từ cực D về cực G, cực S nối mass"), g = c.g;
    mainBranch(g, 122, 158, false);
    emos(g);
    wire(g, "M" + MX + " 110H110V158H130M196 158H242");
    dot(g, MX, 110);
    resH(g, 130, 158, 66); label(g, 163, 142, "R", "G", "middle");
    loop(g, 190, 210, "1");
    return c.svg;
  }

  function divider() {
    var c = canvas("Mạch phân cực cầu phân áp E-MOSFET kênh N: R_G1 và R_G2 chia áp V_DD đưa vào cực G, R_D ở cực D, R_S ở cực S"), g = c.g;
    mainBranch(g, 122, 158, true);
    emos(g);
    wire(g, "M" + MX + " " + TOP + "H130V70M130 116V190M130 230V" + BOT + "H" + MX + "M130 158H242");
    dot(g, MX, TOP); dot(g, 130, 158); dot(g, MX, BOT);
    resV(g, 130, 70, 46); label(g, 114, 98, "R", "G1", "end");
    resV(g, 130, 190, 40); label(g, 114, 215, "R", "G2", "end");
    loop(g, 200, 204, "1");
    return c.svg;
  }

  function num(x) { return String(Math.round(x * 100) / 100).replace(".", ",").replace("-", "−"); }

  /**
   * Do thi I_D theo V_GS: duong cong cua FET, duong thang vong 1, giao diem Q.
   * @param {{x0:number, x1:number, ymax:number, curve:function(number):number, from:number, to:number,
   *   line:Array<number[]>, q:number[], marks:Array<{v:number, name:string, sub:string}>}} o
   */
  function graph(o) {
    var L = 50, R = 420, B = 214, T = 34;
    var svg = s("svg", { viewBox: "0 0 480 256", "class": "dd-svg", role: "img",
      "aria-label": "Đồ thị I_D theo V_GS: đường cong của FET cắt đường thẳng phương trình vòng 1 tại điểm Q(" + num(o.q[0]) + " V; " + num(o.q[1]) + " mA)" });
    var X = function (v) { return L + (v - o.x0) / (o.x1 - o.x0) * (R - L); };
    var Y = function (i) { return B - i / o.ymax * (B - T); };
    var i, pts = [];
    wire(svg, "M" + (L - 10) + " " + B + "H" + (R + 18) + "M" + X(0) + " " + (B + 5) + "V" + (T - 12), "bj-axis");
    wire(svg, "M" + (R + 18) + " " + (B - 4) + "l8 4l-8 4Z", "bj-axis-h");
    wire(svg, "M" + (X(0) - 4) + " " + (T - 12) + "l4 -8l4 8Z", "bj-axis-h");
    label(svg, R + 26, B - 10, "V", "GS", "middle", "dd-val");
    label(svg, X(0) + 10, T - 10, "I", "D", "start", "dd-val");
    for (i = 0; i <= 60; i++) {
      var v = o.from + (o.to - o.from) * i / 60;
      pts.push(X(v).toFixed(1) + " " + Y(o.curve(v)).toFixed(1));
    }
    wire(svg, "M" + pts.join("L"), "bj-dcll").setAttribute("fill", "none");
    wire(svg, "M" + o.line.map(function (p) { return X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join("L"), "ft-line");
    var qx = X(o.q[0]), qy = Y(o.q[1]);
    wire(svg, "M" + qx + " " + B + "V" + qy + "H" + X(0), "dd-tap").setAttribute("fill", "none");
    s("circle", { cx: qx, cy: qy, r: 5, "class": "bj-q" }, svg);
    label(svg, qx, qy - 12, "Q", "", "middle", "bj-q-t");
    label(svg, qx, B + 17, num(o.q[0]), "", "middle", "dd-val");
    label(svg, X(0) + (o.x0 < 0 ? 8 : -6), qy + 4, num(o.q[1]), "", o.x0 < 0 ? "start" : "end", "dd-val");
    o.marks.forEach(function (m) { label(svg, X(m.v), B + 34, m.name, m.sub, "middle", "dd-val"); });
    return svg;
  }

  root.FET_SVG = { jfet: jfet, feedback: feedback, divider: divider, graph: graph };
})(typeof window !== "undefined" ? window : globalThis);
