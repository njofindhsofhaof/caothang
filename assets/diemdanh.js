(() => {
  'use strict';

  const STORE_MSSV = 'dd.mssv';
  const STORE_NAME = 'dd.name';
  const STORE_DEVICE = 'dd.device';
  const GPS_TIMEOUT_MS = 12_000;
  const GPS_SAMPLES = 3;
  const GPS_SAMPLE_GAP_MS = 1_200;
  const GPS_EXTRA_TIMEOUT_MS = 4_000;

  const $ = (id) => document.getElementById(id);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư: bỏ qua */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* bỏ qua */ } },
  };

  function deviceId() {
    let id = store.get(STORE_DEVICE);
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`);
      store.set(STORE_DEVICE, id);
    }
    return id;
  }

  const ICONS = { idle: '·', wait: '◌', ok: '✓', bad: '!' };
  function setStatus(state, title, msg = '') {
    $('statusCard').dataset.state = state;
    $('stampIcon').textContent = ICONS[state];
    $('statusTitle').textContent = title;
    $('statusMsg').textContent = msg;
    $('statusExtra').replaceChildren();
    $('statusExtra').hidden = true;
  }

  async function api(path, body) {
    const res = await fetch(path, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    let data;
    try { data = await res.json(); } catch { data = { ok: false, message: 'Mạng không ổn định. Hãy thử lại.' }; }
    return data;
  }

  function readOnce(timeout) {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy, ts: p.timestamp }),
        reject,
        { enableHighAccuracy: true, timeout, maximumAge: 0 },
      );
    });
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Lấy GPS càng sớm càng tốt, chạy song song với việc nhập MSSV.
  // Đọc vài lần cách nhau để máy chủ thấy vị trí có dao động tự nhiên hay bị ghim cố định.
  async function getPosition() {
    if (!navigator.geolocation) throw new Error('Trình duyệt không hỗ trợ định vị.');
    let first;
    try { first = await readOnce(GPS_TIMEOUT_MS); } catch (err) {
      throw new Error(err.code === 1
        ? 'Bạn đã chặn quyền vị trí. Vào cài đặt trình duyệt → Quyền trang web → Vị trí → Cho phép, rồi quét lại.'
        : 'Không lấy được vị trí. Hãy bật GPS / Dịch vụ định vị rồi thử lại.');
    }
    const samples = [first];
    for (let i = 1; i < GPS_SAMPLES; i++) {
      await wait(GPS_SAMPLE_GAP_MS);
      try { samples.push(await readOnce(GPS_EXTRA_TIMEOUT_MS)); } catch { break; } // lần đọc thêm hỏng thì dùng số đã có
    }
    const best = samples.reduce((a, b) => (b.accuracy < a.accuracy ? b : a));
    return { lat: best.lat, lng: best.lng, accuracy: best.accuracy, samples };
  }

  const params = new URLSearchParams(location.search);
  let sessionId = params.get('s');
  const qrToken = params.get('t');
  // Xoá mã khỏi thanh địa chỉ để tải lại / chia sẻ link không dùng lại được.
  if (sessionId) history.replaceState(null, '', location.pathname);

  const dev = deviceId();
  let ticketPromise = null;
  let positionPromise = null;
  let submitting = false;

  function showWho(mssv, name) {
    $('mssvForm').hidden = true;
    $('whoView').hidden = false;
    $('whoName').textContent = name;
    $('whoMssv').innerHTML = '';
    $('whoMssv').append(`MSSV ${mssv}`);
    const change = document.createElement('button');
    change.type = 'button';
    change.textContent = 'Không phải bạn?';
    change.addEventListener('click', () => {
      store.del(STORE_MSSV); store.del(STORE_NAME); showAward(null); showDuty();
      $('whoView').hidden = true; $('mssvForm').hidden = false; $('mssvInput').focus();
    });
    $('whoMssv').append(change);
  }

  // Trực nhật hôm nay: cả lớp đều thấy; tải riêng nên lỗi cũng không cản điểm danh.
  async function showDuty() {
    const mssv = store.get(STORE_MSSV);
    $('dutyCard').hidden = true;
    if (!mssv) return;
    let r;
    try { r = await api(`/api/checkin?duty=1&mssv=${encodeURIComponent(mssv)}`); } catch { return; } // mất mạng: bỏ qua, phần điểm danh tự báo lỗi
    if (!r.ok || !r.duty || store.get(STORE_MSSV) !== mssv) return;
    $('dutyList').replaceChildren(...r.duty.names.map((d) => {
      const li = el('li', d.me ? 'is-me' : '', d.name);
      if (d.me) li.append(el('span', '', 'Bạn'));
      return li;
    }));
    $('dutyCard').hidden = false;
  }

  async function submit() {
    const mssv = store.get(STORE_MSSV);
    if (!mssv || submitting) return;
    submitting = true;
    $('retryBtn').hidden = true;
    $('checkinBtn').hidden = true;
    try {
      let proof = '';
      if (qrToken) {
        setStatus('wait', 'Đang kiểm tra mã QR…');
        const tk = await ticketPromise;
        if (!tk.ok) return fail(tk.message, tk.code === 'expired_qr' || tk.code === 'closed');
        proof = tk.ticket;
      } else {
        setStatus('wait', 'Đang kiểm tra buổi điểm danh…');
        const cur = await findSession();
        if (!cur) return;
      }
      positionPromise = positionPromise || getPosition();
      setStatus('wait', 'Đang lấy vị trí…', 'Giữ máy, chờ vài giây.');
      let pos;
      try { pos = await positionPromise; } catch (e) { positionPromise = null; return fail(e.message); }
      setStatus('wait', 'Đang gửi điểm danh…');
      const r = await api('/api/checkin', { s: sessionId, t: proof, mssv, deviceId: dev, ...pos });
      if (!r.ok) {
        if (r.code === 'low_accuracy' || r.code === 'no_gps' || r.code === 'too_far') positionPromise = null;
        return fail(r.message, r.code === 'expired_qr' || r.code === 'closed' || r.code === 'device_bound' || r.code === 'device_used' || r.code === 'unknown_mssv');
      }
      const time = new Date(r.time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      const subj = r.subject ? ` môn ${r.subject}` : '';
      if (r.already && r.next) {
        // Bấm trước giờ môn sau: không báo xanh "đã điểm danh" (ngày 23/11 nhiều bạn tưởng đã xong môn sau và bị vắng K).
        setStatus('idle', `${r.next.subject} chưa mở điểm danh`,
          `Bạn mới điểm danh${subj} (lúc ${time}). ${r.next.subject} mở lúc ${fmt(r.next.startsAt)}: đến giờ nhớ bấm Điểm danh lần nữa.`);
        $('retryBtn').hidden = false;
        $('retryBtn').textContent = 'Kiểm tra lại';
        return;
      }
      const title = r.already ? `Bạn đã điểm danh${subj} rồi` : (r.late ? `Đã điểm danh${subj} (trễ)` : `Điểm danh${subj} thành công`);
      const next = r.already && r.next
        ? ` · ${r.next.subject} mở điểm danh lúc ${new Date(r.next.startsAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}, nhớ quay lại điểm danh`
        : '';
      setStatus('ok', title, `${r.name} · lúc ${time}${r.late ? ' · ghi trễ' : ''}${next}`);
      showTally(r.tally);
      showAlias(r.alias);
      showAward(r.alias);
      showDuty();
      if (navigator.vibrate) navigator.vibrate(60);
    } catch {
      fail('Mạng không ổn định. Hãy thử lại.');
    } finally {
      submitting = false;
    }
  }

  const BOLT_MIN = 3; // chuỗi từ 3 buổi liên tiếp mới hiện tia sét
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function boltIcon() {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'dd-bolt');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M13 2 4 14h7l-1 8 9-12h-7l1-8z');
    svg.append(path);
    return svg;
  }

  // Hàng buổi gần nhất (cũ → mới): buổi thuộc chuỗi ≥ 3 hiện tia sét, còn lại là chấm.
  function streakMarks(recent, streak) {
    const row = el('span', 'dd-marks');
    const bolts = streak >= BOLT_MIN ? Math.min(streak, recent.length) : 0;
    recent.forEach((onTime, i) => {
      if (i >= recent.length - bolts) return row.append(boltIcon());
      row.append(el('span', `dd-dot${onTime ? ' is-on' : ''}`));
    });
    return row;
  }

  function streakBox(t) {
    const lit = t.streak >= BOLT_MIN;
    const box = el('div', `dd-streak${lit ? ' is-lit' : ''}`);
    box.setAttribute('aria-label', `Chuỗi đúng giờ môn ${t.subject}: ${t.streak} buổi liên tiếp`);
    const body = el('div', 'dd-streak-body');
    body.append(el('span', 'dd-streak-label', `Buổi liên tiếp · ${t.subject}`), streakMarks(t.recent, t.streak));
    box.append(el('span', 'dd-streak-num', String(t.streak)), body);
    if (!lit) {
      const left = BOLT_MIN - t.streak;
      box.append(el('span', 'dd-streak-hint', `Thêm ${left} buổi đúng giờ nữa là có sét`));
    }
    return box;
  }

  // Khung chuỗi theo môn + dòng "Tháng này: trễ x · vắng P y · vắng K z" dưới thông báo thành công.
  function showTally(t) {
    if (!t) return;
    const extra = $('statusExtra');
    if (t.subject && Array.isArray(t.recent) && t.recent.length) extra.append(streakBox(t));
    const line = el('span', 'dd-tally', (t.late || t.P || t.K)
      ? `Tháng này: trễ ${t.late} · vắng có phép ${t.P} · vắng không phép ${t.K}`
      : 'Tháng này: chưa trễ, chưa vắng buổi nào.');
    if (t.late || t.K) line.dataset.warn = '1';
    extra.append(line);
    extra.hidden = false;
  }

  // Tên ẩn danh của chính bạn trên bảng Leo rank (bảng công khai không hiện tên thật).
  function showAlias(alias) {
    if (!alias) return;
    const line = document.createElement('span');
    line.className = 'dd-alias';
    line.append('Tên của bạn trên bảng Leo rank: ');
    const b = document.createElement('b');
    b.textContent = alias;
    line.append(b);
    $('statusExtra').append(line);
    $('statusExtra').hidden = false;
  }

  // Thông báo chúc mừng hạng 1–3 của đợt Leo rank đã chốt (assets/awards.js). Máy chủ chỉ trả biệt danh
  // khi điểm danh xong, nên nhớ lại trên máy để lần sau mở trang là thấy.
  function showAward(alias) {
    window.CTAwards?.store.set(alias);
    window.CTAwards?.showCongrats($('awardBox'), alias);
  }

  const fmt = (ms) => new Date(ms).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  // Chế độ khung giờ: hỏi máy chủ buổi nào đang mở.
  async function findSession() {
    const r = await api('/api/checkin');
    if (!r.ok) { fail(r.message || 'Mạng không ổn định.'); return null; }
    if (!r.active) {
      setStatus('idle', 'Chưa có buổi điểm danh nào đang mở',
        r.next ? `Buổi tiếp theo hôm nay: ${r.next.label || 'buổi học'} từ ${fmt(r.next.startsAt)} đến ${fmt(r.next.expiresAt)}.` : 'Khi đến giờ, mở lại trang này để điểm danh.');
      $('retryBtn').hidden = false;
      $('retryBtn').textContent = 'Kiểm tra lại';
      return null;
    }
    if (r.active.requireQr) {
      fail('Buổi này yêu cầu quét mã QR thầy đang chiếu trên màn hình.', true);
      return null;
    }
    sessionId = r.active.id;
    const where = r.active.placeName ? `${r.active.placeName} · ` : '';
    if (r.active.late) {
      setStatus('idle', 'Đã hết giờ điểm danh', `${where}vẫn điểm danh được đến ${fmt(r.active.lateUntil)} (hết tiết) nhưng sẽ bị ghi TRỄ.`);
    } else {
      setStatus('idle', `${r.active.label || 'Buổi học'} đang mở điểm danh`, `${where}đến ${fmt(r.active.expiresAt)}`);
    }
    return r.active;
  }

  function fail(message, final = false) {
    setStatus('bad', 'Chưa điểm danh được', message);
    $('retryBtn').hidden = final;
    $('retryBtn').textContent = 'Thử lại';
  }

  $('retryBtn').addEventListener('click', () => (qrToken || sessionId ? submit() : showReady()));
  $('checkinBtn').addEventListener('click', () => submit());

  // Chế độ khung giờ: hiện buổi đang mở + nút "Điểm danh"; GPS chỉ được xin khi bấm nút.
  async function showReady() {
    setStatus('wait', 'Đang kiểm tra buổi điểm danh…');
    $('retryBtn').hidden = true;
    const cur = await findSession();
    $('checkinBtn').hidden = !cur;
  }

  $('mssvForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const mssv = $('mssvInput').value.trim().replace(/^0+(?=\d)/, '');
    $('mssvMsg').textContent = '';
    if (!/^\d{6,12}$/.test(mssv)) { $('mssvMsg').textContent = 'MSSV gồm 6–12 chữ số.'; return; }
    const r = await api(`/api/roster?mssv=${encodeURIComponent(mssv)}`).catch(() => ({ ok: false, message: 'Mạng không ổn định.' }));
    if (!r.ok) { $('mssvMsg').textContent = r.message; return; }
    if (!confirm(`Bạn là ${r.name} (MSSV ${mssv})?`)) return;
    store.set(STORE_MSSV, mssv);
    store.set(STORE_NAME, r.name);
    showWho(mssv, r.name);
    showDuty();
    if (qrToken) submit(); else showReady();
  });

  // Khởi động
  if (sessionId && qrToken) {
    ticketPromise = api('/api/checkin?ticket=1', { s: sessionId, t: qrToken, deviceId: dev })
      .catch(() => ({ ok: false, message: 'Mạng không ổn định. Hãy quét lại.' }));
  }
  if (qrToken) {
    positionPromise = getPosition();
    positionPromise.catch(() => {}); // lỗi được báo khi submit
  }
  const savedMssv = store.get(STORE_MSSV);
  if (savedMssv) {
    showWho(savedMssv, store.get(STORE_NAME) || '');
    window.CTAwards?.showCongrats($('awardBox'), window.CTAwards.store.get());
    showDuty();
    if (qrToken) submit(); else showReady();
  } else {
    $('mssvForm').hidden = false;
    setStatus('idle', 'Nhập MSSV để điểm danh', 'Chỉ nhập lần đầu, lần sau mở trang là tự điểm danh.');
  }
})();
