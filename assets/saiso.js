/* Trang bai tap Chuong 1 Do luong dien (/baitapsaiso), phan tu luan: de trong assets/saiso-data.js,
   dap an tinh bang assets/saiso-calc.js. Loi giai trinh bay nhu "Vi du giai mau" cua bai ly thuyet Chuong 1.
   html trong file nay chi ghep tu chuoi tinh cua tac gia va so da tinh, khong nhan du lieu nguoi dung. */
(function () {
  "use strict";

  var C = window.SAISO_CALC, problems = window.SAISO_PROBLEMS;
  var app = document.getElementById("ssApp");
  if (!app || !C || !Array.isArray(problems)) return;

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") node.textContent = attrs[k];
      else if (k === "html") node.innerHTML = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { node.appendChild(c); });
    return node;
  }

  /* ---------- cach viet cong thuc ---------- */
  var n = C.fmt;
  function sub(a, b) { return a + "<sub>" + b + "</sub>"; }
  function frac(a, b) { return '<span class="frac"><span>' + a + "</span><span>" + b + "</span></span>"; }
  function ans(t) { return '<span class="ans">' + t + "</span>"; }
  function h(t) { return "<h4>" + t + "</h4>"; }
  function p(t) { return "<p>" + t + "</p>"; }
  function percent(name, top, bottom, a, b, value) {
    return p(name + " = " + (top ? frac(top, bottom) + " · 100% = " : "") + frac(a, b) + " · 100% = " + ans(n(value) + "%"));
  }
  function delta(sym) { return "Δ" + sym; }
  /** Phan "cho truoc" dau loi giai: moi dai luong 1 dong. */
  function given(lines) { return '<div class="ss-given">' + lines.map(p).join("") + "</div>"; }
  /** "U_Đ ∈ [U_T − ΔU; U_T + ΔU] ⇒ U_Đ ∈ [142 V; 158 V]" */
  function within(x, center, d, r, u) {
    return p(x + " ∈ [" + center + " − " + d + "; " + center + " + " + d + "]") +
      p("⇒ " + x + " ∈ " + ans("[" + n(r.lo) + u + "; " + n(r.hi) + u + "]"));
  }
  function num(label, unit, want) { return { label: label, unit: unit, want: want }; }

  /* ---------- tung dang: tra ve o nhap (items) va loi giai (html) ---------- */
  function check(q) {
    var s = q.sym, u = " " + q.unit, dx = C.absError(q.measured, q.actual), rel = C.relError(dx, q.actual);
    var items = [num(delta(s), q.unit, dx), num(sub("δ", s), "%", rel)];
    var html = given([(q.isNominal ? sub(s, "đm") + " = " : "") + sub(s, "T") + " = " + n(q.actual) + u,
      sub(s, "Đ") + " = " + n(q.measured) + u, sub(s, "max") + " = " + n(q.max) + u]) +
      (q.note ? '<p class="say-why">' + q.note + "</p>" : "") + h((q.hasClass ? "a. " : "") + "Sai số tuyệt đối, tương đối") +
      p(delta(s) + " = |" + sub(s, "Đ") + " − " + sub(s, "T") + "| = |" + n(q.measured) + " − " + n(q.actual) + "| = " + ans(n(dx) + u)) +
      percent(sub("δ", s), delta(s), sub(s, "T"), n(dx), n(q.actual), rel);
    if (!q.hasClass) return { items: items, html: html };
    var ccx = C.accuracyClass(dx, q.max);
    return {
      items: items.concat(num("CCX", "%", ccx)),
      html: html + h("b. Cấp chính xác") + p(sub(delta(s), "max") + " = " + delta(s) + " = " + n(dx) + u) +
        percent("CCX", sub(delta(s), "max"), sub(s, "max"), n(dx), n(q.max), ccx)
    };
  }

  function limit(q) {
    var s = q.sym, u = " " + q.unit, dx = C.maxError(q.cls, q.max), rel = C.relError(dx, q.value), r = C.interval(q.value, dx);
    var dm = sub(delta(s), "max");
    var known = sub(s, q.fromReading ? "Đ" : "T"), asked = sub(s, q.fromReading ? "T" : "Đ");
    var head = given([sub(s, "max") + " = " + n(q.max) + u, "CCX = " + n(q.cls) + "%", known + " = " + n(q.value) + u]);
    var first = p("CCX = " + frac(dm, sub(s, "max")) + " · 100%") +
      p("⇒ " + dm + " = " + frac(sub(s, "max") + " · CCX", "100") + " = " + frac(n(q.max) + " · " + n(q.cls), "100") + " = " + ans(n(dx) + u));
    var range = [num("Từ", q.unit, r.lo), num("Đến", q.unit, r.hi)];
    if (q.fromReading) {
      return {
        items: [num(dm, q.unit, dx)].concat(range),
        html: head + h("Sai số tuyệt đối lớn nhất") + first + h("Khoảng giá trị thực") + within(asked, known, delta(s), r, u)
      };
    }
    return {
      items: [num(dm, q.unit, dx), num(sub("δ", s), "%", rel)].concat(q.hasRange ? range : []),
      html: head + h((q.hasRange ? "a. " : "") + "Giới hạn sai số và kết quả đo") + first +
        percent(sub("δ", s), delta(s), known, n(dx), n(q.value), rel) +
        p(asked + " = " + ans(n(q.value) + u + " ± " + n(rel) + "%") + " hoặc " + ans(n(q.value) + u + " ± " + n(dx) + u)) +
        (q.hasRange ? h("b. Khoảng giá trị") + within(asked, known, delta(s), r, u) : "")
    };
  }

  function freq(q) {
    var rel = q.f.map(function (f) { return C.relError(f.dx, f.value); });
    var best = rel[0] < rel[1] ? 0 : 1, worst = 1 - best;
    var items = [], html = h("a. Sai số của hai phép đo") + p("Kết quả đo viết dạng f<sub>Đ</sub> = f<sub>T</sub> ± Δf nên đọc được ngay Δf.");
    q.f.forEach(function (f, i) {
      var d = sub("Δf", i + 1), r = sub("δ", "f" + (i + 1));
      items.push(num(d, "Hz", f.dx), num(r, "%", rel[i]));
      html += p(d + " = " + ans(n(f.dx) + " Hz")) + percent(r, d, sub("f", i + 1), n(f.dx), n(f.value), rel[i]);
    });
    items.push({ label: "Chính xác hơn", options: ["Phép đo 1", "Phép đo 2"], want: best });
    return {
      items: items,
      html: html + h("b. Phép đo chính xác hơn") +
        p(sub("δ", "f" + (best + 1)) + " = " + n(rel[best]) + "% &lt; " + sub("δ", "f" + (worst + 1)) + " = " + n(rel[worst]) + "% ⇒ " + ans("phép đo " + sub("f", best + 1) + " chính xác hơn")) +
        '<p class="say-why">Hai phép đo có cùng sai số tuyệt đối nên không so bằng Δf được. Phải so sai số tương đối: phép đo nào có δ nhỏ hơn thì chính xác hơn.</p>'
    };
  }

  function load(q) {
    var it = q.u / q.r, dx = C.maxError(q.delta, it), ccx = C.accuracyClass(dx, q.max);
    return {
      items: [num("I<sub>T</sub>", "A", it), num("δ<sub>I</sub>", "%", q.delta), num("ΔI", "A", dx), num("CCX", "%", ccx)],
      html: given(["U<sub>đm</sub> = U<sub>T</sub> = " + n(q.u) + " V", "R = " + n(q.r) + " Ω", "I<sub>max</sub> = " + n(q.max) + " A"]) +
        h("a. Dòng điện ampe kế đo được") +
        p("I<sub>T</sub> = " + frac("U", "R") + " = " + frac(n(q.u), n(q.r)) + " = " + ans(n(it) + " A")) +
        p("I<sub>Đ</sub> = " + ans(n(it) + " A ± " + n(q.delta) + "%")) +
        h("b. Sai số tuyệt đối") +
        p("δ<sub>I</sub> = " + n(q.delta) + "%, mà δ<sub>I</sub> = " + frac("ΔI", "I<sub>T</sub>") + " · 100%") +
        p("⇒ ΔI = " + frac("δ<sub>I</sub> · I<sub>T</sub>", "100") + " = " + frac(n(q.delta) + " · " + n(it), "100") + " = " + ans(n(dx) + " A")) +
        h("c. Cấp chính xác") +
        percent("CCX", "ΔI<sub>max</sub>", "I<sub>max</sub>", n(dx), n(q.max), ccx)
    };
  }

  function theory(q) {
    return { items: [], html: "<ul>" + q.answer.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" };
  }

  var BUILD = { check: check, limit: limit, freq: freq, load: load, theory: theory };

  /* ---------- o nhap va tu cham ---------- */
  function buildField(it, id) {
    var name = it.label.replace(/<[^>]+>/g, "") + (it.unit ? " (" + it.unit + ")" : "") + ", câu " + id, control;
    if (it.options) {
      control = el("select", { "aria-label": name }, [el("option", { value: "", text: "Chọn…" })].concat(
        it.options.map(function (t, i) { return el("option", { value: String(i), text: t }); })));
    } else {
      control = el("input", { type: "text", inputmode: "decimal", autocomplete: "off", spellcheck: "false", "aria-label": name });
    }
    var parts = [el("span", { html: it.label + (it.options ? ":" : " =") }), control];
    if (it.unit) parts.push(el("span", { "class": "dd-unit", text: it.unit }));
    return {
      control: control,
      node: el("label", { "class": "kh-field" }, parts),
      isRight: function () { return it.options ? control.value === String(it.want) : C.isCorrect(control.value, it.want); }
    };
  }

  function buildForm(d, id, card, solution) {
    var fields = d.items.map(function (it) { return buildField(it, id); });
    var msg = el("p", { "class": "kh-msg", role: "status" });
    var reset = el("button", { "class": "kh-btn secondary", type: "button", text: "Làm lại" });
    var form = el("form", { "class": "kh-form", novalidate: "" }, [
      el("div", { "class": "kh-fields" }, fields.map(function (f) { return f.node; })),
      el("div", { "class": "kh-actions" }, [el("button", { "class": "kh-btn", type: "submit", text: "Kiểm tra" }), reset]),
      msg
    ]);
    function say(kind, text) { msg.className = "kh-msg" + (kind ? " " + kind : ""); msg.textContent = text; }
    function mark(f, state) { f.control.classList.remove("ok", "bad"); if (state) f.control.classList.add(state); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var right = 0, empty = 0;
      fields.forEach(function (f) {
        if (f.control.value.trim() === "") { empty++; mark(f, null); return; }
        var ok = f.isRight();
        if (ok) right++;
        mark(f, ok ? "ok" : "bad");
      });
      var isAllRight = right === fields.length;
      card.classList.toggle("correct", isAllRight);
      if (empty === fields.length) return say("", "Hãy nhập đáp án rồi bấm Kiểm tra.");
      if (isAllRight) return say("ok", "Đúng hết rồi!");
      say("bad", "Đúng " + right + "/" + fields.length + " ô" + (empty ? ", còn " + empty + " ô trống." : ". Sửa ô đỏ hoặc mở lời giải."));
    });
    reset.addEventListener("click", function () {
      fields.forEach(function (f) { f.control.value = ""; mark(f, null); });
      card.classList.remove("correct");
      solution.open = false;
      say("", "");
    });
    return form;
  }

  function buildProblem(q) {
    var d = BUILD[q.type](q), isTheory = q.type === "theory";
    var card = el("article", { "class": "kh-prob pa-prob ss-prob" }, [
      el("div", { "class": "kh-head" }, [el("span", { "class": "kh-num", text: "Câu " + q.id }), el("h3", { "class": "kh-ask", text: q.title })]),
      el("p", { "class": "ss-ask", html: q.ask })
    ]);
    if (q.parts && q.parts.length) card.appendChild(el("ul", { "class": "pa-asks" }, q.parts.map(function (t) { return el("li", { html: t }); })));
    var solution = el("details", { "class": "kh-sol" }, [
      el("summary", { text: isTheory ? "Xem đáp án gợi ý" : "Xem đáp án & lời giải chi tiết" }),
      el("div", { "class": "ss-steps" + (isTheory ? " ss-theory" : ""), html: d.html })
    ]);
    if (d.items.length) {
      card.appendChild(el("p", { "class": "kh-hint", text: "Làm tròn 2 chữ số sau dấu phẩy; dấu phẩy hay chấm đều được." }));
      card.appendChild(buildForm(d, q.id, card, solution));
    }
    card.appendChild(solution);
    return card;
  }

  /* ---------- tabs ---------- */
  var tabs = el("div", { "class": "kh-tabs", role: "tablist", "aria-label": "Chọn câu tự luận" });
  var entries = problems.map(function (q) {
    var key = "cau" + q.id;
    var tab = el("button", { type: "button", role: "tab", id: "tab-" + key, text: "Câu " + q.id, "aria-controls": key });
    var panel = el("section", { role: "tabpanel", id: key, "aria-labelledby": "tab-" + key }, [buildProblem(q)]);
    tab.addEventListener("click", function () { select(q.id, true); });
    tabs.appendChild(tab);
    return { id: q.id, tab: tab, panel: panel };
  });

  function select(id, isUser) {
    entries.forEach(function (e) {
      e.tab.setAttribute("aria-selected", e.id === id ? "true" : "false");
      e.panel.hidden = e.id !== id;
    });
    if (isUser && history.replaceState) history.replaceState(null, "", "#cau" + id);
  }

  app.appendChild(tabs);
  entries.forEach(function (e) { app.appendChild(e.panel); });
  var fromHash = /^#cau(\d+)$/.exec(location.hash);
  var wanted = fromHash ? +fromHash[1] : 0;
  var hasWanted = entries.some(function (e) { return e.id === wanted; });
  select(hasWanted ? wanted : entries[0].id, false);
  if (hasWanted) app.scrollIntoView();
})();
