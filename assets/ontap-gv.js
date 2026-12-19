(() => {
  'use strict';

  // Dùng chung PIN với trang điểm danh giáo viên (cùng sessionStorage).
  const PIN_KEY = 'dd.pin';
  const API = '/api/ontap';
  const $ = (id) => document.getElementById(id);
  const pin = {
    get() { try { return sessionStorage.getItem(PIN_KEY) || ''; } catch { return ''; } },
    set(v) { try { sessionStorage.setItem(PIN_KEY, v); } catch { /* bỏ qua */ } },
  };
  let courses = {};

  // Tạo phần tử DOM an toàn (chỉ textContent, không innerHTML với dữ liệu).
  function h(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    for (const c of children.flat()) if (c !== null && c !== undefined) el.append(c);
    return el;
  }

  async function api(method, body) {
    let data;
    try {
      const res = await fetch(API, {
        method,
        headers: { 'x-teacher-pin': pin.get(), ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      data = await res.json().catch(() => ({ ok: false, message: 'Máy chủ không phản hồi.' }));
      if (res.status === 401 || res.status === 429) showLogin(data.message);
    } catch {
      data = { ok: false, message: 'Không kết nối được. Kiểm tra mạng rồi thử lại.' };
    }
    return data;
  }

  const fmtDate = (ms) => (ms ? new Date(ms).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
  const courseName = (c) => courses[c]?.title?.replace('Ôn tập công thức ', '') ?? c;

  function showLogin(msg = '') {
    $('app').hidden = true;
    $('loginForm').hidden = false;
    $('loginMsg').textContent = msg;
  }

  function renderCourseChoices() {
    const ids = Object.keys(courses);
    $('issueCourses').replaceChildren(...ids.map((id) =>
      h('label', {}, h('input', { type: 'checkbox', name: 'course', value: id, checked: '' }), courseName(id))));
    $('importCourse').replaceChildren(...ids.map((id) => h('option', { value: id }, courseName(id))));
  }

  function renderTable(codes) {
    const head = h('tr', {}, h('th', {}, 'Ngày cấp'), h('th', {}, 'Bài'), h('th', {}, 'Ghi chú'), h('th', {}, 'Lần mở gần nhất'), h('th', {}, ''));
    const rows = codes.map((c) => h('tr', {},
      h('td', {}, fmtDate(c.createdAt)),
      h('td', {}, courseName(c.course)),
      h('td', {}, c.note || '—'),
      h('td', {}, c.lastUsedAt ? `${fmtDate(c.lastUsedAt)} (${c.uses} lần)` : 'Chưa mở'),
      h('td', {}, h('button', { class: 'ot-revoke', type: 'button', onclick: () => revoke(c) }, 'Thu hồi'))));
    $('codeTable').replaceChildren(h('thead', {}, head), h('tbody', {}, rows));
    $('listMsg').textContent = codes.length ? `${codes.length} mã đang dùng được.` : 'Chưa có mã nào.';
  }

  async function load() {
    const data = await api('GET');
    if (!data.ok) return data;
    courses = data.courses;
    renderTable(data.codes);
    return data;
  }

  async function start() {
    const data = await load();
    if (!data.ok) return;
    renderCourseChoices();
    $('loginForm').hidden = true;
    $('app').hidden = false;
  }

  async function revoke(c) {
    if (!confirm(`Thu hồi mã ${courseName(c.course)} của "${c.note || 'không ghi chú'}"? Người này sẽ không mở bài được nữa.`)) return;
    const data = await api('DELETE', { id: c.id });
    $('listMsg').textContent = data.ok ? 'Đã thu hồi.' : data.message;
    await load();
  }

  function showIssued(email, data) {
    const lines = data.items.map((i) => h('p', { style: 'margin:4px 0' }, `${courseName(i.course)}: `, h('span', { class: 'ot-code' }, i.code)));
    const status = data.mailed ? `Đã gửi email tới ${email}.` : data.message;
    $('issueResult').replaceChildren(h('p', { style: 'margin:0 0 6px;font-weight:600' }, status), ...lines);
    $('issueResult').hidden = false;
  }

  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    pin.set($('pinInput').value.trim());
    await start();
  });

  $('issueForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('issueEmail').value.trim();
    const picked = [...document.querySelectorAll('#issueCourses input:checked')].map((i) => i.value);
    if (!picked.length) { $('issueMsg').textContent = 'Chọn ít nhất 1 bài.'; return; }
    $('issueBtn').disabled = true;
    $('issueMsg').textContent = 'Đang tạo mã và gửi email…';
    $('issueResult').hidden = true;
    const data = await api('POST', { action: 'issue', email, courses: picked });
    $('issueBtn').disabled = false;
    $('issueMsg').textContent = data.ok ? '' : data.message;
    if (!data.ok) return;
    showIssued(email, data);
    $('issueEmail').value = '';
    await load();
  });

  $('importForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = await api('POST', { action: 'import', course: $('importCourse').value, text: $('importText').value });
    if (!data.ok) { $('importMsg').textContent = data.message; return; }
    const skipped = data.bad?.length ? ` Bỏ qua ${data.bad.length} dòng không hợp lệ.` : '';
    $('importMsg').textContent = `Đã nhập ${data.added} mã.${skipped}`;
    $('importText').value = '';
    await load();
  });

  if (pin.get()) start(); else showLogin();
})();
