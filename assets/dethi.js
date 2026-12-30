/* Đề thi thử: trắc nghiệm nộp bài mới chấm + đồng hồ đếm ngược (trang /dethithudoluongdien).
   Mỗi đề là <section class="dt-exam" id="deN" data-q="3,6,..."> chứa .dt-clock và .dt-mc;
   data-q là số câu (đếm từ 1) trong window.CT_QUIZ (assets/onthidld-data.js).
   Đề chỉ có tự luận (trang /dethithudientucoban) thì bỏ data-q và .dt-mc, chỉ còn đồng hồ.
   Bài làm và giờ bắt đầu lưu trong localStorage theo từng đề, tải lại trang vẫn còn. */
(function () {
  "use strict";
  var LETTERS = ["A", "B", "C", "D"];
  var DURATION_MS = 60 * 60 * 1000;
  var POINT = 0.3;

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function vn(x) { return x.toFixed(1).replace(".", ","); }
  function two(n) { return (n < 10 ? "0" : "") + n; }

  function initExam(sec) {
    var key = "ct-dethi:" + location.pathname.replace(/\.html$/, "") + ":" + sec.id;
    var ids = sec.getAttribute("data-q");
    var items = (ids ? ids.split(",") : []).map(function (n) { return window.CT_QUIZ[n - 1]; });
    var clock = sec.querySelector(".dt-clock");
    var host = sec.querySelector(".dt-mc");
    var state = load();

    function blank() { return { start: null, done: false, picks: items.map(function () { return null; }) }; }
    function load() {
      try {
        var d = JSON.parse(localStorage.getItem(key) || "null");
        if (d && Array.isArray(d.picks) && d.picks.length === items.length) return d;
      } catch (e) { /* dữ liệu hỏng hoặc chế độ riêng tư: làm lại từ đầu */ }
      return blank();
    }
    function update(patch) {
      state = Object.assign({}, state, patch);
      try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) { /* không lưu được vẫn làm bài bình thường */ }
    }

    var time = el("span", "dt-time");
    var start = el("button", null, "Bắt đầu tính giờ");
    start.type = "button";
    start.addEventListener("click", function () {
      update({ start: state.start ? null : Date.now() });
      tick();
    });
    clock.appendChild(time);
    clock.appendChild(start);

    function tick() {
      var left = state.start ? Math.max(0, DURATION_MS - (Date.now() - state.start)) : DURATION_MS;
      var s = Math.ceil(left / 1000);
      time.textContent = left ? two(Math.floor(s / 60)) + ":" + two(s % 60) : "Hết giờ";
      clock.classList.toggle("over", left === 0);
      start.textContent = state.start ? "Đặt lại giờ" : "Bắt đầu tính giờ";
    }

    function renderQuestion(it, k) {
      var box = el("div", "quiz-item");
      box.appendChild(el("p", "quiz-q", '<span class="qn">Câu ' + (k + 1) + "</span>" + it.q));
      var opts = el("div", "quiz-opts");
      it.opts.forEach(function (text, i) {
        var b = el("button", "quiz-opt", '<span class="ql">' + LETTERS[i] + ".</span><span>" + text + "</span>");
        b.type = "button";
        b.disabled = state.done;
        b.setAttribute("aria-pressed", String(state.picks[k] === i));
        if (state.done && i === it.a) b.classList.add("ok");
        else if (state.done && i === state.picks[k]) b.classList.add("bad");
        b.addEventListener("click", function () {
          update({ picks: state.picks.map(function (p, j) { return j === k ? i : p; }) });
          [].forEach.call(opts.children, function (x, j) { x.setAttribute("aria-pressed", String(j === i)); });
          label();
        });
        opts.appendChild(b);
      });
      box.appendChild(opts);
      if (state.done) {
        var right = state.picks[k] === it.a;
        var head = right ? "Đúng." : (state.picks[k] === null ? "Bỏ trống, đáp án " : "Chưa đúng, đáp án ") + LETTERS[it.a] + ".";
        box.appendChild(el("p", "quiz-why" + (right ? "" : " wrong"), "<strong>" + head + "</strong> " + it.why));
      }
      return box;
    }

    var scoreText = el("span");
    function label() {
      var answered = state.picks.filter(function (p) { return p !== null; }).length;
      var correct = state.picks.filter(function (p, k) { return p === items[k].a; }).length;
      scoreText.textContent = state.done
        ? "Đúng " + correct + "/" + items.length + " câu · " + vn(correct * POINT) + "/3 điểm"
        : "Đã chọn " + answered + "/" + items.length + " câu";
    }

    function render() {
      host.textContent = "";
      items.forEach(function (it, k) { host.appendChild(renderQuestion(it, k)); });
      var bar = el("div", "quiz-score");
      bar.setAttribute("aria-live", "polite");
      var btn = el("button", null, state.done ? "Làm lại" : "Chấm trắc nghiệm");
      btn.type = "button";
      btn.addEventListener("click", function () {
        update(state.done ? { done: false, picks: blank().picks } : { done: true });
        render();
      });
      bar.appendChild(scoreText);
      bar.appendChild(btn);
      host.appendChild(bar);
      label();
    }

    if (host) render();
    tick();
    setInterval(function () { if (state.start) tick(); }, 1000);
  }

  [].forEach.call(document.querySelectorAll(".dt-exam"), initExam);
})();
