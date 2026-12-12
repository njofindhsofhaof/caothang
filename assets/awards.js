/* Kết quả Leo rank đã CHỐT từng tháng (hạng 1–3), chỉ dùng biệt danh, không có tên thật hay MSSV.
   Bản chốt không đổi khi giáo viên sửa điểm danh về sau (bảng /leorank-thangN thì vẫn tính trực tiếp).
   Dùng cho: thông báo chúc mừng ở /sinhvien, /diemdanh và bài tổng kết (test/awards.test.js so khớp hai bên).
   Thêm tháng mới: thêm 1 mục lên đầu AWARDS + trang tổng kết tương ứng. */
(() => {
  'use strict';

  const STORE_ALIAS = 'dd.alias';

  const AWARDS = [
    {
      month: '2026-11',
      title: 'tháng 11',
      href: '/tongket-thang11',
      sessions: 16,
      showUntil: '2026-12-31', // ngày cuối còn hiện thông báo chúc mừng
      ranks: [
        { rank: 1, onTime: 16, names: [
          'Dơi Về Quê', 'Đà Học Chăm Ngoan', 'Đà Không Thích Bơi', 'Đà Thích Kể', 'Lân Mê Chơi', 'Lân Tự Tin',
          'Lửng Hay Giấu Kẹo', 'Nai Hay Mua Nước', 'Ngao Ngồi Học', 'Ngao Vui Tính Hẳn', 'Ngựa Học Khỏe', 'Nhạn Ngồi Kể Mãi',
          'Nhạn Thi Đậu', 'Nhím Dễ Thương', 'Phượng Thích Diễn', 'Phượng Thông Thái', 'Phượng Vui Đùa', 'Phượng Vượt Khó',
          'Poodle Thích Phượt', 'Thỏ Đi Khẽ', 'Thỏ Thích Đàn', 'Trăn Hát Lớn', 'Trăn Mau Thuộc', 'Trăn Mê Ngủ',
          'Trăn Vui Hát', 'Vẹt Quen Thói',
        ] },
        { rank: 2, onTime: 15, names: [
          'Cò Nhịn Nói', 'Lân Hay Mơ', 'Lân Hay Phê', 'Lửng Ăn Tạp', 'Lửng Phải Nghiêm Chỉnh', 'Lửng Thích Phở',
          'Nai Phải Đẹp', 'Nai Tập Kiếm', 'Nai Thật Thà', 'Nai Vui Tính', 'Ngao Thích Đố', 'Ngỗng Vui Tính',
          'Ngựa Vui Hết Tuần', 'Nhạn Thích Bay', 'Nhím Chăm Đọc', 'Nhím Hay Hỏi', 'Nhím Lười Ngủ Hoài', 'Nhím Thích Toán',
          'Phượng Hay Hát Đơn', 'Phượng Vui Lắm', 'Thỏ Hay Hỏi Nhiều', 'Thỏ Khéo Hát', 'Thỏ Quá Hay', 'Trăn Lại Ngủ Nướng',
          'Trăn Tập Đi', 'Voi Thong Dong',
        ] },
        { rank: 3, onTime: 14, names: [
          'Dơi Đẹp Trai', 'Hạc Quyết Tâm', 'Hươu Huyền Bí', 'Lân Thích Gáy', 'Lửng Thích Khen', 'Nai Thích Ăn',
          'Nai Thích Phượt', 'Ngao Hay Say', 'Ngao Tập Tạ', 'Ngỗng Giỏi Hát', 'Ngỗng Hay Dỗi', 'Ngỗng Mê Thơ',
          'Ngựa Vui Hát', 'Nhím Tập Xiếc', 'Puma Quẹt Thẻ', 'Trăn Dạo Phố', 'Vịt Tập Đếm',
        ] },
      ],
    },
  ];

  /** Giải của một biệt danh trong đợt còn hiện thông báo, hoặc null. */
  function awardOf(alias, now = Date.now()) {
    if (!alias) return null;
    for (const a of AWARDS) {
      if (now > Date.parse(`${a.showUntil}T23:59:59+07:00`)) continue;
      const hit = a.ranks.find((r) => r.names.includes(alias));
      if (hit) return { rank: hit.rank, onTime: hit.onTime, sessions: a.sessions, title: a.title, href: a.href };
    }
    return null;
  }

  const congratsText = (a) => `Bạn đạt hạng ${a.rank} Leo rank ${a.title}: đúng giờ ${a.onTime}/${a.sessions} buổi.`;

  // Nhớ biệt danh trên máy để lần sau mở trang là thấy thông báo, không phải gọi thêm API.
  const store = {
    get() { try { return localStorage.getItem(STORE_ALIAS); } catch { return null; } },
    set(v) { try { if (v) localStorage.setItem(STORE_ALIAS, v); else localStorage.removeItem(STORE_ALIAS); } catch { /* chế độ riêng tư: bỏ qua */ } },
  };

  /** Vẽ thông báo chúc mừng vào `box`; không có giải thì ẩn. */
  function showCongrats(box, alias) {
    if (!box) return;
    const a = awardOf(alias);
    box.hidden = !a;
    if (!a) { box.replaceChildren(); return; }
    const el = (tag, cls, text) => {
      const n = document.createElement(tag);
      n.className = cls;
      n.textContent = text;
      return n;
    };
    const medal = el('span', 'aw-medal', String(a.rank));
    medal.setAttribute('aria-hidden', 'true');
    const body = el('span', 'aw-body', '');
    body.append(el('b', 'aw-title', `Chúc mừng ${alias}!`), el('span', 'aw-text', congratsText(a)));
    const onResultPage = location.pathname.replace(/\.html$/, '') === a.href;
    const card = el(onResultPage ? 'div' : 'a', 'aw-card', '');
    card.dataset.rank = String(a.rank);
    if (!onResultPage) {
      card.href = a.href;
      body.append(el('span', 'aw-go', 'Xem kết quả →'));
    }
    card.append(medal, body);
    box.replaceChildren(card);
  }

  globalThis.CTAwards = { AWARDS, awardOf, congratsText, showCongrats, store };
})();
