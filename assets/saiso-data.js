/* Bai tap Chuong 1 Do luong dien (/baitapsaiso).
   CT_QUIZ: phan trac nghiem, dung assets/quiz.js.
   SAISO_PROBLEMS: phan tu luan. ask/parts la HTML tinh do tac gia viet.
   - "check": biet so do va gia tri thuc -> ΔX, δ_X (va CCX neu hasClass).
   - "limit": biet cap chinh xac va tam do -> ΔX_max, δ_X (hasRange: them khoang gia tri; fromReading: so cho la X_Đ).
     isNominal: gia tri thuc lay theo dinh muc U_đm. note: ghi chu ngan trong loi giai.
   - "freq": so sanh hai phep do. "load": ampe ke do dong qua tai.
   Dap an so va loi giai tinh bang assets/saiso-calc.js, khong ghi tay. */
(function () {
  "use strict";

  window.CT_QUIZ = [
    { q: "Một vôn kế có giới hạn đo 250 V, dùng vôn kế này đo điện áp 200 V thì vôn kế chỉ 210 V. Sai số tương đối của phép đo là:",
      opts: ["5%", "4,7%", "10 V", "4%"], a: 0,
      why: "ΔU = |210 − 200| = 10 V; δ<sub>U</sub> = ΔU / U<sub>T</sub> · 100% = 10 / 200 · 100% = 5%. 4,7% là chia nhầm cho số chỉ 210 V; 10 V là sai số tuyệt đối; 4% là chia cho giới hạn đo 250 V." },
    { q: "Một vôn kế có sai số tầm đo ±2% ở tầm đo 300 V, giới hạn sai số ở 150 V là:",
      opts: ["5%", "2,5%", "3 V", "4%"], a: 3,
      why: "ΔU<sub>max</sub> = 2 · 300 / 100 = 6 V; δ<sub>U</sub> = 6 / 150 · 100% = 4%. 3 V là lấy nhầm 2% của 150 V: sai số tầm đo phải tính theo cả tầm 300 V." },
    { q: "Một ampe kế có giới hạn đo 30 A, cấp chính xác 1%, khi đo đồng hồ chỉ 10 A thì khoảng giá trị thực của dòng điện cần đo là:",
      opts: ["[9,3 A; 10,3 A]", "[9,7 A; 10,3 A]", "[9,7 A; 10,7 A]", "[9 A; 11 A]"], a: 1,
      why: "ΔI<sub>max</sub> = 1 · 30 / 100 = 0,3 A nên khoảng giá trị là 10 ± 0,3 A, tức [9,7 A; 10,3 A]. A và C không đối xứng quanh 10 A; D ứng với sai số 1 A, quá lớn." },
    { q: "Một điện trở có thông số R = 330 Ω ± 5%. Khoảng giá trị của điện trở này là:",
      opts: ["[325 Ω; 335 Ω]", "[9,7 Ω; 10,3 Ω]", "[328,5 Ω; 331,5 Ω]", "[313,5 Ω; 346,5 Ω]"], a: 3,
      why: "ΔR = 5 · 330 / 100 = 16,5 Ω nên R từ 330 − 16,5 = 313,5 Ω đến 330 + 16,5 = 346,5 Ω. A là nhầm 5% thành 5 Ω." },
    { q: "Sau nhiều lần đo điện áp, kết quả đo nằm trong khoảng [156 V; 160 V]. Kết quả đo này có thể được viết lại là:",
      opts: ["U<sub>Đ</sub> = 158 ± 2 V", "U<sub>Đ</sub> = 158 ± 4 V", "U<sub>Đ</sub> = 156 ± 4 V", "U<sub>Đ</sub> = 158 V ± 2%"], a: 0,
      why: "Điểm giữa: (156 + 160) / 2 = 158 V; ΔU = (160 − 156) / 2 = 2 V. B lấy nhầm cả bề rộng khoảng 4 V. D sai vì 2 V ứng với 2 / 158 · 100% = 1,27%, không phải 2%." },
    { q: "Sau nhiều lần đo điện trở, kết quả đo nằm trong khoảng [466,7 Ω; 473,3 Ω]. Kết quả đo này có thể được viết lại là:",
      opts: ["R<sub>Đ</sub> = 466,7 ± 3,3 Ω", "R<sub>Đ</sub> = 473,3 Ω ± 3,3%", "R<sub>Đ</sub> = 470 Ω ± 0,7%", "R<sub>Đ</sub> = 470 Ω ± 3,3%"], a: 2,
      why: "Điểm giữa: (466,7 + 473,3) / 2 = 470 Ω; ΔR = (473,3 − 466,7) / 2 = 3,3 Ω; δ<sub>R</sub> = 3,3 / 470 · 100% = 0,7%. D nhầm 3,3 Ω thành 3,3%; A và B lấy đầu khoảng thay cho điểm giữa." },
    { q: "Sử dụng một vôn kế để đo điện áp, các kết quả thu được lần lượt là: 17,6 V; 17,2 V; 17,4 V; 17,3 V. Kết quả đo này có thể được viết lại là:",
      opts: ["U<sub>Đ</sub> = 17,2 ± 2 V", "U<sub>Đ</sub> = 17,4 ± 0,2 V", "U<sub>Đ</sub> = 17,4 V ± 0,2%", "U<sub>Đ</sub> = 17,4 V ± 2%"], a: 1,
      why: "Các số đo nằm trong khoảng [17,2 V; 17,6 V]: điểm giữa 17,4 V, ΔU = (17,6 − 17,2) / 2 = 0,2 V. Đổi ra phần trăm là 0,2 / 17,4 · 100% = 1,15%, nên C (0,2%) và D (2%) đều sai." }
  ];

  window.SAISO_PROBLEMS = [
    { id: 1, type: "check", title: "Vôn kế đo nguồn 220 V", hasClass: true,
      sym: "U", unit: "V", actual: 220, measured: 215, max: 250,
      ask: "Nguồn điện xoay chiều một pha có điện áp định mức U<sub>đm</sub> = 220 V, sử dụng vôn kế có tầm đo 250 V thì đo được điện áp là U = 215 V.",
      parts: ["a. Tính sai số tuyệt đối, sai số tương đối của phép đo.", "b. Tính cấp chính xác của vôn kế, giả sử sai số câu a xem như là sai số tuyệt đối lớn nhất."],
      isNominal: true },
    { id: 2, type: "check", title: "Vôn kế đo điện áp dây 380 V", hasClass: true,
      sym: "U", unit: "V", actual: 380, measured: 415, max: 1000,
      ask: "Nguồn điện xoay chiều 3 pha có điện áp dây U<sub>đm</sub> = 380 V, sử dụng vôn kế có tầm đo 1000 V thì đo được điện áp là U = 415 V.",
      parts: ["a. Tính sai số tuyệt đối, sai số tương đối của phép đo.", "b. Tính cấp chính xác của vôn kế, giả sử sai số câu a xem như là sai số tuyệt đối lớn nhất."],
      isNominal: true },
    { id: 3, type: "freq", title: "So sánh hai phép đo tần số",
      f: [{ value: 50, dx: 1 }, { value: 100, dx: 1 }],
      ask: "Đo tần số hai nguồn điện xoay chiều lần lượt là f<sub>1</sub> = 50 ± 1 (Hz), f<sub>2</sub> = 100 ± 1 (Hz).",
      parts: ["a. Xác định sai số tuyệt đối, sai số tương đối của hai phép đo trên.", "b. Cho biết trong hai phép đo trên thì phép đo nào chính xác hơn? Tại sao?"] },
    { id: 4, type: "limit", title: "Giới hạn sai số của ampe kế",
      sym: "I", unit: "A", cls: 1, max: 20, value: 5,
      ask: "Một ampe kế có giới hạn đo là 20 A, cấp chính xác 1%. Tìm giới hạn sai số khi đo dòng điện 5 A.", parts: [] },
    { id: 5, type: "limit", title: "Khoảng giá trị thực của dòng điện", fromReading: true, hasRange: true,
      sym: "I", unit: "A", cls: 1.5, max: 20, value: 12,
      ask: "Một ampe kế có giới hạn đo 20 A, cấp chính xác 1,5%. Tìm khoảng giá trị thực của dòng điện cần đo khi ampe kế chỉ 12 A.", parts: [] },
    { id: 6, type: "limit", title: "Giới hạn sai số của vôn kế",
      sym: "U", unit: "V", cls: 1, max: 250, value: 172,
      ask: "Một vôn kế có sai số tầm đo ±1% ở tầm đo 250 V. Tìm giới hạn sai số khi đo điện áp 172 V.", parts: [] },
    { id: 7, type: "check", title: "Sai số tương đối của phép đo",
      sym: "U", unit: "V", actual: 150, measured: 156, max: 250,
      ask: "Một vôn kế có giới hạn đo 250 V, dùng vôn kế này đo điện áp 150 V thì vôn kế chỉ 156 V. Tính sai số tương đối của phép đo.", parts: [],
      note: "Tính sai số tương đối không cần dùng tới giới hạn đo U<sub>max</sub>." },
    { id: 8, type: "check", title: "Kiểm tra vôn kế bằng vôn kế mẫu", hasClass: true,
      sym: "U", unit: "V", actual: 152, measured: 155.7, max: 300,
      ask: "Người ta cần kiểm tra cấp chính xác của một vôn kế, biết vôn kế này có giới hạn đo là 300 V. Dùng một vôn kế mẫu có cấp chính xác là 0,1 và giới hạn đo là 300 V để kiểm tra. Khi đo điện áp, vôn kế mẫu chỉ 152 V và vôn kế cần kiểm tra chỉ 155,7 V.",
      parts: ["a. Tính sai số tuyệt đối, sai số tương đối của vôn kế cần kiểm tra.", "b. Tìm cấp chính xác của vôn kế cần kiểm tra, biết rằng sai số tuyệt đối đã tìm được là sai số tuyệt đối lớn nhất."],
      note: "Vôn kế mẫu chính xác hơn nên lấy số chỉ của nó làm giá trị thực U<sub>T</sub>." },
    { id: 9, type: "check", title: "Vôn kế đo nguồn 50 V", hasClass: true,
      sym: "U", unit: "V", actual: 50, measured: 50.2, max: 100,
      ask: "Một nguồn điện có điện áp định mức là 50 V. Dùng vôn kế có tầm đo cực đại là 100 V để đo điện áp này. Kết quả đo được 50,2 V.",
      parts: ["a. Tính sai số tuyệt đối, sai số tương đối của kết quả đo trên.", "b. Giả sử sai số tuyệt đối đã tìm được là cực đại, tìm cấp chính xác của đồng hồ đo."],
      isNominal: true },
    { id: 10, type: "load", title: "Ampe kế đo dòng điện qua tải",
      u: 50, r: 5, delta: 5, max: 20,
      ask: "Một nguồn điện có điện áp định mức là 50 V, dùng để cấp điện cho một tải 5 Ω. Khi đo dòng điện qua tải bằng ampe kế, kết quả đo có sai số là 5% so với kết quả tính toán.",
      parts: ["a. Xác định dòng điện mà ampe kế đo được.", "b. Tính sai số tuyệt đối của ampe kế.", "c. Giả sử sai số tuyệt đối đã tìm được là cực đại, tìm cấp chính xác của đồng hồ đo, biết ampe kế có giới hạn đo là 20 A."] },
    { id: 11, type: "limit", title: "Giới hạn sai số và khoảng kết quả đo", hasRange: true,
      sym: "U", unit: "V", cls: 2, max: 400, value: 150,
      ask: "Một vôn kế có sai số tầm đo ±2% ở tầm đo 400 V. Dùng vôn kế này để đo điện áp 150 V.",
      parts: ["a. Tính giới hạn sai số và viết kết quả đo.", "b. Tìm khoảng giá trị của kết quả đo."] }
  ];
})();
