/* Trang bai tap opamp (/baitapopamp): de trong assets/opamp-data.js, dap an tinh bang assets/opamp-calc.js,
   doc so/so sanh bang assets/phanap-calc.js, so do bang assets/opamp-svg.js. Khung tab + o nhap giong assets/fet.js. */
(function () {
  "use strict";

  var C = window.OPAMP_CALC, F = window.PA_CALC, SVG = window.OPAMP_SVG;
  var problems = Array.isArray(window.OPAMP_PROBLEMS) ? window.OPAMP_PROBLEMS : [];
  var app = document.getElementById("opApp");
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
  /** "V_{+} = V_o1" -> text co <sub>. */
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
  /** Chuoi SVG tu opamp-svg.js (chi gom so lieu co san trong opamp-data.js). */
  function figure(svg, cap) {
    var f = el("figure", { "class": "pa-fig" });
    f.innerHTML = svg;
    if (cap) f.appendChild(rich("figcaption", cap));
    return f;
  }

  var WT = "sin 100πt";
  var n = function (x, d) { return F.fmt(x, d === undefined ? 4 : d).replace("-", "−"); };
  var V = function (x) { return n(x) + " V"; };
  var par = function (x) { return x < 0 ? "(" + n(x) + ")" : n(x); };
  var kohm = function (name, k) { return name + " = " + n(k) + " kΩ"; };
  var sinV = function (x) { return n(x) + " " + WT + " (V)"; };
  var isSin = function (s) { return s.sin !== undefined; };
  var raw = function (s) { return isSin(s) ? s.sin : s.dc; };
  var given = function (name, s) { return name + " = " + n(raw(s)) + (isSin(s) ? " " + WT + " (mV)" : " mV"); };

  var KIND = {
    amp: "Dạng 1 · Mạch khuếch đại hai tầng",
    cmp: "Dạng 2 · Khuếch đại rồi so sánh"
  };
  var HINT = "Điện áp nhập theo V, làm tròn 2 chữ số sau dấu phẩy; dấu phẩy hay chấm đều được. Tín hiệu sin thì nhập hệ số đứng trước " + WT + ", kể cả dấu âm.";

  function volt(name, want) { return { label: name, unit: "V", want: want }; }
  function coef(name, want) { return { label: name, unit: WT + " (V)", want: want }; }
  function gain(name, want) { return { label: name, unit: "", want: want }; }

  /** Hai dong: cong thuc, the so. gainName x inName; vin tinh bang mV. */
  function ampLines(out, gainName, a, inName, s, o) {
    return [
      out + " = " + gainName + " × " + inName,
      "! " + (isSin(s)
        ? out + " = " + n(a) + " × " + (s.sin < 0 ? "(" + n(s.sin) + " " + WT + ")" : n(s.sin) + " " + WT) + " = " + n(o * 1000) + " " + WT + " (mV) = " + sinV(o)
        : out + " = " + n(a) + " × " + par(s.dc) + " = " + n(o * 1000) + " mV = " + V(o))
    ];
  }

  /* ---------- Vi du 1: hai tang ---------- */
  function ampCase(p, s, i) {
    var v = raw(s), r = C.twoStage(p, v), title = (i + 1) + ") " + given("V_in", s), vcc = p.vcc;
    var lines = ["# " + title].concat(ampLines("V_o1", "A_v1", r.a1, "V_in", s, r.o1), ["V_o2 = A_v2 × V_o1"]);
    if (!isSin(s)) {
      lines.push("V_o2 = " + n(r.a2) + " × " + par(r.o1) + " = " + V(r.raw2));
      lines = lines.concat(r.sat
        ? [r.raw2 > 0 ? n(r.raw2) + " V > +V_CC = " + V(vcc) + " ⇒ bão hoà dương" : n(r.raw2) + " V < −V_CC = " + V(-vcc) + " ⇒ bão hoà âm",
          "! ⇒ V_o2 = " + V(r.o2)]
        : [n(-vcc) + " V < " + n(r.raw2) + " V < " + V(vcc) + " ⇒ không bão hoà, nhận", "! ⇒ V_o2 = " + V(r.o2)]);
      return { group: { title: title, items: [volt("V_o1", r.o1), volt("V_o2", r.o2)] }, lines: lines };
    }
    lines.push("V_o2 = " + n(r.a2) + " × " + (r.o1 < 0 ? "(" + n(r.o1) + " " + WT + ")" : n(r.o1) + " " + WT) + " = " + sinV(r.raw2));
    lines = lines.concat(r.sat
      ? ["Biên độ " + V(Math.abs(r.raw2)) + " > V_CC = " + V(vcc) + " ⇒ sóng bị cắt đỉnh ở ±" + V(vcc),
        "! ⇒ V_o2 lớn nhất = " + V(vcc) + ", nhỏ nhất = " + V(-vcc)]
      : ["Biên độ " + V(Math.abs(r.raw2)) + " < V_CC = " + V(vcc) + " ⇒ sóng không bị cắt",
        "! ⇒ V_o2 = " + sinV(r.raw2) + ", lớn nhất " + V(r.peak)]);
    lines.push({ svg: SVG.waveAmp(v, r, vcc),
      cap: "V_o1 ngược pha V_in, V_o2 cùng pha V_o1" + (r.sat ? "; nét mờ là phần bị cắt ở ±" + V(vcc) : "") + " (trục đứng không theo tỉ lệ)." });
    return {
      group: { title: title, items: [coef("V_o1", r.o1), coef("V_o2 chưa xét bão hoà", r.raw2), volt("V_o2 lớn nhất", r.peak)] },
      lines: lines
    };
  }

  function amp(p) {
    var r = C.twoStage(p, 0), total = r.a1 * r.a2, cs = p.cases.map(function (s, i) { return ampCase(p, s, i); });
    var dc = p.cases.filter(function (s) { return !isSin(s) && !C.twoStage(p, s.dc).sat; })[0];
    return {
      chips: [kohm("R_1", p.r1), kohm("R_2", p.r2), kohm("R_3", 10), kohm("R_4", 10), kohm("R_5", p.r5), kohm("R_6", p.r6), "±V_CC = ±" + V(p.vcc)],
      fig: SVG.twoStage(p),
      lead: "Tính và vẽ V_o1, V_o2 khi:",
      asks: p.cases.map(function (s) { return given("V_in", s); }),
      groups: [{ title: "Hệ số khuếch đại", items: [gain("A_v1", r.a1), gain("A_v2", r.a2)] }].concat(cs.map(function (c) { return c.group; })),
      steps: [
        "# Hệ số khuếch đại từng tầng",
        "Tầng 1, khuếch đại đảo: A_v1 = −R_2/R_1",
        "! A_v1 = −" + n(p.r2) + "/" + n(p.r1) + " = " + n(r.a1),
        "Tầng 2, khuếch đại không đảo: A_v2 = 1 + R_6/R_5",
        "! A_v2 = 1 + " + n(p.r6) + "/" + n(p.r5) + " = " + n(r.a2)
      ].concat(cs.reduce(function (a, c) { return a.concat(c.lines); }, []), [
        "# Kiểm tra lại",
        "A_v = A_v1 × A_v2 = " + n(r.a1) + " × " + n(r.a2) + " = " + n(total),
        given("V_in", dc) + ": V_o2 = " + n(total) + " × " + par(dc.dc) + " = " + n(total * dc.dc) + " mV = " + V(total * dc.dc / 1000) + ", khớp."
      ])
    };
  }

  /* ---------- Vi du 2: khuech dai roi so sanh ---------- */
  var MODES = [["pos", "+V_CC suốt"], ["neg", "−V_CC suốt"], ["pulse", "Đổi qua lại ±V_CC"]];
  function satLine(sign, vcc) {
    return (sign > 0 ? "V_{+} > V_{−} ⇒ bão hoà dương ⇒ V_o3 = +V_CC = " : "V_{+} < V_{−} ⇒ bão hoà âm ⇒ V_o3 = −V_CC = ") + V(sign * vcc);
  }
  function steadyLines(r, vcc) {
    if (!r.ac) return ["V_{+} = " + V(r.o1) + " ; V_{−} = " + V(r.o2), "! " + satLine(r.first, vcc)];
    var A = Math.abs(r.ac === 1 ? r.o1 : r.o2), level = r.ac === 1 ? r.o2 : r.o1;
    var s = r.ac === 1 ? "V_o1" : "V_o2", l = r.ac === 1 ? "V_o2" : "V_o1";
    return [
      level > 0 ? s + " lớn nhất = " + V(A) + " < " + l + " = " + V(level) : s + " nhỏ nhất = " + V(-A) + " > " + l + " = " + V(level),
      "⇒ hai đường không cắt nhau, lúc nào V_{+} cũng " + (r.first > 0 ? "lớn" : "nhỏ") + " hơn V_{−}",
      "! " + satLine(r.first, vcc)
    ];
  }
  function pulseLines(r, vcc) {
    var x = r.cross, A = r.ac === 1 ? r.o1 : r.o2, level = r.ac === 1 ? r.o2 : r.o1;
    var s = r.ac === 1 ? "V_o1" : "V_o2", l = r.ac === 1 ? "V_o2" : "V_o1", neg = x.k < 0;
    var mid = neg ? 15 : 5, atMid = neg ? -A : A;     // giua t1 va t2 thi sin = ±1
    return [
      "Biên độ " + s + " = " + V(Math.abs(A)) + " > |" + l + "| = " + V(Math.abs(level)) + " ⇒ hai đường cắt nhau, xét từng giai đoạn",
      "# Tìm t_1, t_2 (chu kỳ T = 2π/(100π) = 20 ms)",
      s + " = " + l + " ⇔ " + n(A) + " " + WT + " = " + n(level),
      "⇒ " + WT + " = " + n(level) + "/" + par(A) + " = " + n(x.k),
      "arcsin " + n(Math.abs(x.k)) + " ≈ " + n(x.alpha) + " rad",
      "! t_1 = " + (neg ? "(π + " + n(x.alpha) + ")" : n(x.alpha)) + "/(100π) ≈ " + n(x.t1) + " ms",
      "! t_2 = " + (neg ? "(2π − " : "(π − ") + n(x.alpha) + ")/(100π) ≈ " + n(x.t2) + " ms",
      "t_3 = t_1 + T ≈ " + n(x.t1 + C.T) + " ms ; t_4 = t_2 + T ≈ " + n(x.t2 + C.T) + " ms",
      "# Từ 0 đến t_1", "! " + satLine(r.first, vcc),
      "# Từ t_1 đến t_2", "! " + satLine(-r.first, vcc),
      "# Từ t_2 đến t_3", "! " + satLine(r.first, vcc),
      "# Từ t_3 đến t_4", "Lặp lại giai đoạn t_1 đến t_2: V_o3 = " + V(-r.first * vcc) + ", các chu kỳ sau tương tự.",
      "# Kiểm tra lại",
      "Tại t = " + mid + " ms (giữa t_1 và t_2): " + s + " = " + V(atMid) + (atMid > level ? " > " : " < ") + l + " = " + V(level) + ", khớp."
    ];
  }
  function cmpCase(p, c, i) {
    var r = C.compare(p, c[0], c[1]), title = "Trường hợp " + (i + 1) + ": " + given("V_in1", c[0]) + " ; " + given("V_in2", c[1]);
    var out = function (name, s, o) { return isSin(s) ? coef(name, o) : volt(name, o); };
    var items = [out("V_o1", c[0], r.o1), out("V_o2", c[1], r.o2), { label: "V_o3", mode: r.mode }];
    if (r.cross) items = items.concat([{ label: "t_1", unit: "ms", want: r.cross.t1 }, { label: "t_2", unit: "ms", want: r.cross.t2 }]);
    return {
      group: { title: title, items: items },
      lines: ["# " + title].concat(
        ampLines("V_o1", "A_v1", r.a1, "V_in1", c[0], r.o1), ampLines("V_o2", "A_v2", r.a2, "V_in2", c[1], r.o2),
        r.cross ? pulseLines(r, p.vcc) : steadyLines(r, p.vcc),
        r.ac ? [{ svg: SVG.waveCmp(r, p.vcc), cap: r.cross
          ? "V_o3 = +" + V(p.vcc) + " đúng lúc V_{+} nằm trên V_{−}, còn lại là −" + V(p.vcc) + " (trục đứng không theo tỉ lệ)."
          : "V_{+} luôn nằm " + (r.first > 0 ? "trên" : "dưới") + " V_{−} nên V_o3 = " + V(r.first * p.vcc) + " suốt (trục đứng không theo tỉ lệ)." }] : [])
    };
  }
  function cmp(p) {
    var r = C.compare(p, { dc: 0 }, { dc: 0 }), cs = p.cases.map(function (c, i) { return cmpCase(p, c, i); });
    return {
      chips: [kohm("R_1", p.r1), kohm("R_2", p.r2), kohm("R_3", p.r3), kohm("R_4", p.r4), "±V_CC = ±" + V(p.vcc)],
      fig: SVG.comparator(p),
      lead: "Tính và vẽ V_o1, V_o2, V_o3 trong các trường hợp:",
      asks: p.cases.map(function (c) { return given("V_in1", c[0]) + " ; " + given("V_in2", c[1]); }),
      hint: " Khi V_o3 đổi qua lại: t_1, t_2 là hai thời điểm đầu tiên V_o1 = V_o2 (tính từ t = 0), nhập theo ms.",
      groups: [{ title: "Hệ số khuếch đại", items: [gain("A_v1", r.a1), gain("A_v2", r.a2)] }].concat(cs.map(function (c) { return c.group; })),
      steps: [
        "# Cấu trúc bài giải (dùng chung cho cả 4 trường hợp)",
        "Opamp 1 khuếch đại đảo: A_v1 = −R_2/R_1",
        "! A_v1 = −" + n(p.r2) + "/" + n(p.r1) + " = " + n(r.a1),
        "Opamp 2 khuếch đại không đảo: A_v2 = 1 + R_4/R_3",
        "! A_v2 = 1 + " + n(p.r4) + "/" + n(p.r3) + " = " + n(r.a2),
        "Opamp 3 so sánh: V_{+} = V_o1 ; V_{−} = V_o2"
      ].concat(cs.reduce(function (a, c) { return a.concat(c.lines); }, []))
    };
  }

  var BUILD = { amp: amp, cmp: cmp };

  /* ---------- o nhap ---------- */
  function makeField(it, where) {
    var aria = it.label.replace(/_/g, " ") + (it.unit ? " (" + it.unit + ")" : "") + ", " + where.replace(/_/g, " ");
    if (it.mode) {
      var sel = el("select", { "class": "bj-mode", "aria-label": aria }, [el("option", { value: "", text: "Chọn…" })].concat(
        MODES.map(function (m) { return el("option", { value: m[0], text: m[1].replace("V_CC", "Vcc") }); })));
      return { node: sel, label: el("label", { "class": "kh-field" }, [rich("span", it.label + " ="), sel]), check: function () { return sel.value === it.mode; } };
    }
    var input = el("input", { type: "text", inputmode: it.want < 0 ? "text" : "decimal", autocomplete: "off", spellcheck: "false", "aria-label": aria });
    return { node: input, label: el("label", { "class": "kh-field" }, [rich("span", it.label + " ="), input, it.unit ? el("span", { "class": "dd-unit", text: it.unit }) : null]),
      check: function () { return F.close(F.parseAnswer(input.value.replace(/[−–]/g, "-")), it.want); } };
  }

  /** "# ..." = tieu de buoc, "! ..." = dong ket qua, {svg, cap} = hinh, con lai la dong tinh. */
  function stepLine(t) {
    if (t.svg) return figure(t.svg, t.cap);
    if (t.indexOf("# ") === 0) return rich("h4", t.slice(2));
    if (t.indexOf("! ") === 0) return rich("p", t.slice(2), { "class": "ft-ans" });
    return rich("p", t);
  }

  /* ---------- 1 bai ---------- */
  function buildForm(p, d, card, solution) {
    var fields = [], msg = el("p", { "class": "kh-msg", role: "status" }), form = el("form", { "class": "kh-form", novalidate: "" });
    d.groups.forEach(function (gr) {
      var wrap = el("div", { "class": "kh-fields" });
      gr.items.forEach(function (it) { var f = makeField(it, "bài " + p.id + ", " + gr.title); fields.push(f); wrap.appendChild(f.label); });
      form.appendChild(el("div", { "class": "pa-group-in" }, [rich("h3", gr.title), wrap]));
    });
    var resetBtn = el("button", { "class": "kh-btn secondary", type: "button", text: "Làm lại" });
    form.appendChild(el("div", { "class": "kh-actions" }, [el("button", { "class": "kh-btn", type: "submit", text: "Kiểm tra" }), resetBtn]));
    form.appendChild(msg);

    function mark(f, state) { f.node.classList.remove("ok", "bad"); if (state) f.node.classList.add(state); }
    function blank(f) { return f.node.value.trim() === ""; }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var empty = fields.filter(blank).length, right = 0;
      if (empty === fields.length) { msg.className = "kh-msg"; msg.textContent = "Hãy nhập đáp án rồi bấm Kiểm tra."; return; }
      fields.forEach(function (f) {
        if (blank(f)) return mark(f, null);
        var ok = f.check();
        mark(f, ok ? "ok" : "bad");
        if (ok) right++;
      });
      var allOk = right === fields.length;
      card.classList.toggle("correct", allOk);
      msg.className = "kh-msg " + (allOk ? "ok" : "bad");
      msg.textContent = allOk ? "Đúng hết rồi!" :
        "Đúng " + right + "/" + fields.length + " ô" + (empty ? ", còn " + empty + " ô trống." : ". Sửa ô đỏ hoặc mở lời giải.");
    });
    resetBtn.addEventListener("click", function () {
      fields.forEach(function (f) { f.node.value = ""; mark(f, null); });
      card.classList.remove("correct");
      msg.className = "kh-msg";
      msg.textContent = "";
      solution.open = false;
    });
    return form;
  }

  function buildProblem(p) {
    var d = BUILD[p.type](p);
    var card = el("article", { "class": "kh-prob pa-prob dd-prob op-prob" });
    var solution = el("details", { "class": "kh-sol pa-sol" }, [
      el("summary", { text: "Xem đáp án & lời giải chi tiết" }),
      el("div", { "class": "ft-steps" }, d.steps.map(stepLine))
    ]);
    [
      el("div", { "class": "kh-head" }, [el("span", { "class": "kh-num", text: "Bài " + p.id }), rich("h2", KIND[p.type], { "class": "kh-ask" })]),
      el("ul", { "class": "pa-givens" }, d.chips.map(function (t) { return rich("li", t); })),
      figure(d.fig),
      rich("p", d.lead, { "class": "op-lead" }),
      el("ol", { "class": "pa-asks op-asks" }, d.asks.map(function (a) { return rich("li", a); })),
      rich("p", HINT + (d.hint || ""), { "class": "kh-hint" }),
      buildForm(p, d, card, solution),
      solution
    ].forEach(function (node) { card.appendChild(node); });
    return card;
  }

  /* ---------- tabs ---------- */
  var tabs = el("div", { "class": "kh-tabs", role: "tablist", "aria-label": "Chọn bài" });
  var panels = el("div");
  var entries = problems.map(function (p) {
    var panel = el("section", { role: "tabpanel", id: "bai" + p.id, hidden: "", "aria-label": "Bài " + p.id }, [buildProblem(p)]);
    var tab = el("button", { type: "button", role: "tab", text: "Bài " + p.id, "aria-controls": "bai" + p.id });
    tab.addEventListener("click", function () { select(p.id, true); });
    tabs.appendChild(tab);
    panels.appendChild(panel);
    return { id: p.id, tab: tab, panel: panel };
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
