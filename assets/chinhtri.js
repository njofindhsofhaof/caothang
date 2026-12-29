/* Trang on trac nghiem theo bo cau hoi (window.CTR_SETS): /onchinhtri (chinhtri-data.js), /onnhapmon (nhapmon-data.js).
   Bo co "groups" { so: ten } thi loc theo ten phan; khong co thi hien "Bai <so>".
   - On tap: lam theo thu tu goc, loc theo bai, cham ngay tung cau; tien do luu localStorage theo tung bo.
     "Lam lai cau sai" xoa lua chon cac cau dang sai va chi hien cac cau do de lam lai.
   - Thi thu: lay ngau nhien N cau, tron thu tu phuong an (phuong an "Ca 03.../Tat ca..." luon de cuoi),
     chi cham khi bam Nop bai, diem thang 10.
   Text cau hoi la HTML tinh trong file data, khong nhan du lieu nguoi dung. */
(function () {
  "use strict";
  var sets = Array.isArray(window.CTR_SETS) ? window.CTR_SETS : [];
  var app = document.getElementById("ctrApp");
  if (!app || !sets.length) return;

  var LETTERS = ["A", "B", "C", "D"];
  var EXAM_SIZES = [20, 40, 0]; // 0 = tat ca
  var state = { set: sets[0], mode: "learn", bai: 0, retry: null, exam: null, examSize: 40 };

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function btn(cls, text, onClick, attrs) {
    var b = el("button", cls, text);
    b.type = "button";
    Object.keys(attrs || {}).forEach(function (k) { b.setAttribute(k, attrs[k]); });
    b.addEventListener("click", onClick);
    return b;
  }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function isTailOpt(text) { return /^(Cả|Tất cả)\s/i.test(text) && /(trên|đúng|sai)\.?$/i.test(text); }

  /* Tien do on tap: picks[i] = chi so phuong an goc da chon (hoac null). */
  var store = {
    key: function (s) { return "ct-chinhtri:" + s.id; },
    load: function (s) {
      try {
        var d = JSON.parse(localStorage.getItem(store.key(s)) || "null");
        if (d && Array.isArray(d.picks) && d.picks.length === s.qs.length) return d.picks;
      } catch (e) { /* bo qua */ }
      return s.qs.map(function () { return null; });
    },
    save: function (s, picks) {
      try { localStorage.setItem(store.key(s), JSON.stringify({ picks: picks })); } catch (e) { /* che do rieng tu */ }
    }
  };
  var picksBySet = {};
  sets.forEach(function (s) { picksBySet[s.id] = store.load(s); });

  function lessons(s) {
    var seen = [];
    s.qs.forEach(function (q) { if (seen.indexOf(q.b) < 0) seen.push(q.b); });
    return seen.sort(function (a, b) { return a - b; });
  }

  function groupName(s, b) { return s.groups ? s.groups[b] : "Bài " + b; }
  function groupTag(s, b) { return lessons(s).length > 1 ? groupName(s, b) : ""; }
  function examSizes(s) { return EXAM_SIZES.filter(function (n) { return n < s.qs.length; }); }
  /* Bo it cau hon co de dang chon thi lay ca bo. */
  function examSizeFor(s) { return state.examSize < s.qs.length ? state.examSize : 0; }

  /* ---------- Khung chung ---------- */
  var tabs = el("div", "ctr-tabs");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Chọn đợt kiểm tra");
  var body = el("div");
  app.appendChild(tabs);
  app.appendChild(body);

  sets.forEach(function (s) {
    var ls = lessons(s);
    var range = s.groups ? "" : " · Bài " + ls[0] + "–" + ls[ls.length - 1];
    var label = s.name + range + " (" + s.qs.length + " câu)";
    tabs.appendChild(btn("", label, function () { selectSet(s, true); },
      { role: "tab", "data-id": s.id }));
  });

  function selectSet(s, updateHash) {
    state.set = s; state.bai = 0; state.retry = null; state.exam = null;
    Array.prototype.forEach.call(tabs.children, function (b) {
      b.setAttribute("aria-selected", b.getAttribute("data-id") === s.id ? "true" : "false");
    });
    if (updateHash && history.replaceState) history.replaceState(null, "", "#" + s.id);
    draw();
  }

  function draw() {
    body.textContent = "";
    body.appendChild(controls());
    if (state.mode === "learn") drawLearn(); else drawExam();
  }

  function controls() {
    var s = state.set;
    var panel = el("div", "ctr-panel");
    var modeRow = el("div", "ctr-row");
    modeRow.appendChild(el("span", "lbl", "Chế độ"));
    var modes = el("div", "ctr-modes");
    [["learn", "Ôn tập (chấm từng câu)"], ["exam", "Thi thử (nộp bài mới chấm)"]].forEach(function (m) {
      modes.appendChild(btn("", m[1], function () {
        state.mode = m[0]; state.exam = null; state.retry = null; draw();
      }, { "aria-pressed": state.mode === m[0] ? "true" : "false" }));
    });
    modeRow.appendChild(modes);
    panel.appendChild(modeRow);
    if (state.mode === "learn" && lessons(s).length < 2) return panel;

    var row = el("div", "ctr-row");
    row.appendChild(el("span", "lbl", state.mode === "exam" ? "Số câu" : s.groups ? "Phần" : "Bài"));
    var chips = el("div", "ctr-chips");
    if (state.mode === "learn") {
      [0].concat(lessons(s)).forEach(function (b) {
        var n = b ? s.qs.filter(function (q) { return q.b === b; }).length : s.qs.length;
        chips.appendChild(btn("", (b ? groupName(s, b) : "Tất cả") + " · " + n, function () {
          state.bai = b; state.retry = null; draw();
        }, { "aria-pressed": state.bai === b ? "true" : "false" }));
      });
    } else {
      examSizes(s).forEach(function (n) {
        chips.appendChild(btn("", n ? n + " câu ngẫu nhiên" : "Cả " + s.qs.length + " câu (trộn)", function () {
          state.examSize = n; state.exam = null; draw();
        }, { "aria-pressed": examSizeFor(s) === n ? "true" : "false" }));
      });
    }
    row.appendChild(chips);
    panel.appendChild(row);
    return panel;
  }

  function questionBox(num, q, order, tag) {
    var box = el("div", "quiz-item");
    box.appendChild(el("p", "quiz-q", '<span class="qn">Câu ' + num + "</span>" + q.q +
      (tag ? '<span class="tag">' + tag + "</span>" : "")));
    var opts = el("div", "quiz-opts");
    var buttons = order.map(function (oi, pos) {
      var b = el("button", "quiz-opt", '<span class="ql">' + LETTERS[pos] + ".</span><span>" + q.o[oi] + "</span>");
      b.type = "button";
      b.setAttribute("data-oi", oi);
      opts.appendChild(b);
      return b;
    });
    box.appendChild(opts);
    return { box: box, buttons: buttons };
  }

  function markAnswer(item, q, order, pick) {
    item.buttons.forEach(function (b) { b.disabled = true; b.classList.remove("picked"); });
    var okPos = order.indexOf(q.a);
    item.buttons[okPos].classList.add("ok");
    var right = pick === q.a;
    if (pick !== null && !right) item.buttons[order.indexOf(pick)].classList.add("bad");
    var msg = pick === null ? "<strong>Chưa trả lời.</strong> Đáp án " + LETTERS[okPos] + "."
      : right ? "<strong>Đúng.</strong>" : "<strong>Chưa đúng.</strong> Đáp án " + LETTERS[okPos] + ".";
    item.box.appendChild(el("p", "quiz-why" + (right ? "" : " wrong"), msg));
  }

  /* ---------- On tap ---------- */
  function drawLearn() {
    var s = state.set;
    var picks = picksBySet[s.id];
    var idx = [];
    s.qs.forEach(function (q, i) {
      if (state.bai && q.b !== state.bai) return;
      if (state.retry && state.retry.indexOf(i) < 0) return;
      idx.push(i);
    });
    var list = el("div", "quiz");
    var natural = [0, 1, 2, 3];
    if (!idx.length) list.appendChild(el("p", "empty", "Không có câu nào."));
    idx.forEach(function (i) {
      var q = s.qs[i];
      var item = questionBox(i + 1, q, natural, state.bai ? "" : groupTag(s, q.b));
      item.buttons.forEach(function (b, pos) {
        b.addEventListener("click", function () {
          picks[i] = pos;
          store.save(s, picks);
          markAnswer(item, q, natural, pos);
          updateBar();
        });
      });
      if (picks[i] !== null) markAnswer(item, q, natural, picks[i]);
      list.appendChild(item.box);
    });
    body.appendChild(list);

    var bar = el("div", "ctr-bar");
    var score = el("div", "quiz-score");
    var text = el("span");
    var acts = el("div", "acts");
    var wrongBtn = btn("", "", function () {
      if (state.retry) { state.retry = null; }
      else {
        state.retry = idx.filter(function (i) { return picks[i] !== null && picks[i] !== s.qs[i].a; });
        state.retry.forEach(function (i) { picks[i] = null; });
        store.save(s, picks);
      }
      draw(); scrollTop();
    });
    var resetBtn = btn("", "Làm lại", function () {
      if (resetBtn.getAttribute("data-confirm") !== "1") {
        resetBtn.setAttribute("data-confirm", "1");
        resetBtn.textContent = "Bấm lần nữa để xoá";
        return;
      }
      idx.forEach(function (i) { picks[i] = null; });
      store.save(s, picks);
      state.retry = null;
      draw(); scrollTop();
    });
    acts.appendChild(wrongBtn);
    acts.appendChild(resetBtn);
    score.appendChild(text);
    score.appendChild(acts);
    bar.appendChild(score);
    body.appendChild(bar);

    function updateBar() {
      var scope = s.qs.map(function (q, i) { return i; }).filter(function (i) { return !state.bai || s.qs[i].b === state.bai; });
      var done = 0, ok = 0, wrong = 0;
      scope.forEach(function (i) {
        if (picks[i] === null) return;
        done++;
        if (picks[i] === s.qs[i].a) ok++; else wrong++;
      });
      text.textContent = "Đã làm " + done + "/" + scope.length + " · đúng " + ok + " · sai " + wrong;
      wrongBtn.textContent = state.retry ? "Hiện tất cả câu" : "Làm lại câu sai (" + wrong + ")";
      wrongBtn.disabled = !state.retry && wrong === 0;
    }
    updateBar();
  }

  /* ---------- Thi thu ---------- */
  function newExam() {
    var s = state.set;
    var all = shuffle(s.qs.map(function (q, i) { return i; }));
    var n = examSizeFor(s) || all.length;
    return {
      items: all.slice(0, n).map(function (i) {
        var q = s.qs[i];
        var head = [], tail = [];
        [0, 1, 2, 3].forEach(function (oi) { (isTailOpt(q.o[oi]) ? tail : head).push(oi); });
        return { i: i, order: shuffle(head).concat(tail), pick: null };
      }),
      submitted: false
    };
  }

  function drawExam() {
    var s = state.set;
    if (!state.exam) state.exam = newExam();
    var ex = state.exam;

    if (ex.submitted) {
      var ok = ex.items.filter(function (it) { return it.pick === s.qs[it.i].a; }).length;
      var res = el("div", "ctr-result");
      var left = el("div");
      left.appendChild(el("div", "big", (Math.round(ok / ex.items.length * 100) / 10).toString().replace(".", ",") + " điểm"));
      left.appendChild(el("div", "sub", "Đúng " + ok + "/" + ex.items.length + " câu · câu sai tô đỏ, đáp án đúng tô xanh"));
      res.appendChild(left);
      res.appendChild(btn("ctr-btn ghost", "Làm đề mới", function () { state.exam = null; draw(); scrollTop(); }));
      body.appendChild(res);
    } else {
      body.appendChild(el("p", "ctr-note", "Đề gồm " + ex.items.length +
        " câu lấy ngẫu nhiên, đã trộn thứ tự phương án. Chọn xong bấm <strong>Nộp bài</strong> để xem điểm."));
    }

    var list = el("div", "quiz");
    var text = el("span");
    var submit = btn("ctr-btn", "Nộp bài", function () {
      var left = ex.items.filter(function (it) { return it.pick === null; }).length;
      if (left && submit.getAttribute("data-confirm") !== "1") {
        submit.setAttribute("data-confirm", "1");
        submit.textContent = "Còn " + left + " câu trống, bấm lần nữa để nộp";
        return;
      }
      ex.submitted = true;
      draw(); scrollTop();
    });

    ex.items.forEach(function (it, k) {
      var q = s.qs[it.i];
      var item = questionBox(k + 1, q, it.order, groupTag(s, q.b));
      if (ex.submitted) {
        markAnswer(item, q, it.order, it.pick);
      } else {
        item.buttons.forEach(function (b, pos) {
          if (it.pick === it.order[pos]) b.classList.add("picked");
          b.addEventListener("click", function () {
            it.pick = it.order[pos];
            item.buttons.forEach(function (x) { x.classList.toggle("picked", x === b); });
            updateBar();
          });
        });
      }
      list.appendChild(item.box);
    });
    body.appendChild(list);

    if (!ex.submitted) {
      var bar = el("div", "ctr-bar");
      var score = el("div", "quiz-score");
      score.appendChild(text);
      score.appendChild(submit);
      bar.appendChild(score);
      body.appendChild(bar);
    }
    function updateBar() {
      var done = ex.items.filter(function (it) { return it.pick !== null; }).length;
      text.textContent = "Đã chọn " + done + "/" + ex.items.length + " câu";
      submit.removeAttribute("data-confirm");
      submit.textContent = "Nộp bài";
    }
    updateBar();
  }

  function scrollTop() { tabs.scrollIntoView({ behavior: "smooth", block: "start" }); }

  var fromHash = sets.filter(function (s) { return "#" + s.id === location.hash; })[0];
  selectSet(fromHash || sets[0], false);
})();
