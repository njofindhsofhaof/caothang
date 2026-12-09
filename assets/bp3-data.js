/* Bai tap Ly thuyet mach Chuong 4: mach 3 pha tai doi xung (trang /baitap3pha).
   Mo hinh moi bai (conn, Ud/Up, R, X, Rd, Xd, source, zForm, ask): xem assets/bp3-calc.js.
   Dap an va loi giai tinh tu mo hinh, khong ghi tay. note: dong ghi chu them vao cuoi loi giai.
   "_x" trong chuoi = chi so duoi (I_p, U_d, R_d). */
window.BP3_SETS = [
  { id: 1, title: "Tải nối sao Y", problems: [1, 2] },
  { id: 2, title: "Tải nối tam giác Δ", problems: [3, 4] },
  { id: 3, title: "Có xét đường dây", problems: [5, 6] },
  { id: 5, title: "Ôn tập KT 54 phút lần 2", problems: [7, 8, 9, 10, 11, 12, 13, 14] },
  { id: 4, title: "Đề ngẫu nhiên", random: true }
];

window.BP3_PROBLEMS = [
  {
    id: 1, title: "Tải Y có R_p, X_p, biết U_d",
    conn: "Y", Ud: 380, R: 20, X: 15,
    text: "Tải 3 pha đối xứng nối hình sao (Y) có R_p = 20 Ω, X_p = 15 Ω, đấu vào mạng điện 3 pha có U_d = 380 V. a/ Tính I_p và I_d. b/ Tính P, Q, S và cosφ của tải 3 pha.",
    ask: ["I_p", "I_d", "P", "Q", "S", "cosφ"],
    note: "Nếu làm tròn I_p = 8,78 A rồi mới bình phương thì được P ≈ 4625 W, Q ≈ 3469 VAr, S ≈ 5781 VA: vẫn chấm đúng vì lệch dưới 1%."
  },
  {
    id: 2, title: "Nguồn 220/380 V, tải Y có Z_p = 8 + j6 Ω",
    conn: "Y", Ud: 380, source: "220/380", zForm: "complex", R: 8, X: 6,
    text: "Nguồn 3 pha cân bằng 220 V/380 V cung cấp cho một tải đối xứng nối hình sao như hình vẽ. Tổng trở mỗi pha Z_p = 8 + j6 Ω. Tính U_d, U_p, I_d, I_p, P, Q, S.",
    ask: ["U_d", "U_p", "I_d", "I_p", "P", "Q", "S"],
    note: "Nếu lấy U_p = 220 V tròn thì I_p = 220/10 = 22 A, P = 3 × 8 × 22² = 11616 W, Q = 8712 VAr, S = 14520 VA: vẫn chấm đúng vì lệch dưới 1%."
  },
  {
    id: 3, title: "Tải Δ có R_p, X_p, biết U_d",
    conn: "D", Ud: 380, R: 9, X: 12,
    text: "Tải 3 pha đối xứng nối hình tam giác (Δ) có R_p = 9 Ω, X_p = 12 Ω, đấu vào mạng điện 3 pha có U_d = 380 V. a/ Tính I_p và I_d. b/ Tính P, Q, S và cosφ của tải 3 pha.",
    ask: ["I_p", "I_d", "P", "Q", "S", "cosφ"],
    note: "Nếu làm tròn I_p = 25,3 A rồi mới bình phương thì được P ≈ 17282 W, Q ≈ 23043 VAr, S ≈ 28803 VA: vẫn chấm đúng vì lệch dưới 1%."
  },
  {
    id: 4, title: "Tải Δ thuần trở R = 10 Ω",
    conn: "D", Ud: 380, R: 10, X: 0,
    text: "Tải 3 pha đối xứng nối hình tam giác (Δ), mỗi pha là điện trở R_p = 10 Ω (X_p = 0), đấu vào mạng có U_d = 380 V. Tính U_p, I_p, I_d và P.",
    ask: ["U_p", "I_p", "I_d", "P"],
    note: "Tải thuần trở nên φ = 0, cosφ = 1, Q = 0 và S = P. Viết gọn: I_d = 38√3 A."
  },
  {
    id: 5, title: "Tải Y có xét đường dây",
    conn: "Y", Ud: 380, R: 11, X: 14, Rd: 1, Xd: 2,
    text: "Mạng điện 3 pha có U_d = 380 V cấp cho tải đối xứng nối hình sao (Y), R_p = 11 Ω, X_p = 14 Ω. Mỗi dây dẫn có R_d = 1 Ω, X_d = 2 Ω. Tính I_d, I_p, điện áp U_p trên mỗi pha tải và P, Q, S của tải.",
    ask: ["I_d", "I_p", "U_p", "P", "Q", "S"],
    note: "So sánh: bỏ qua đường dây thì U_p = 220 V; đường dây gây sụt áp nên mỗi pha tải chỉ còn khoảng 195 V."
  },
  {
    id: 6, title: "Tải Δ có xét đường dây",
    conn: "D", Ud: 380, R: 33, X: 42, Rd: 1, Xd: 2,
    text: "Mạng điện 3 pha có U_d = 380 V cấp cho tải đối xứng nối hình tam giác (Δ), R_p = 33 Ω, X_p = 42 Ω. Mỗi dây dẫn có R_d = 1 Ω, X_d = 2 Ω. Tính I_d, I_p, điện áp U_p trên mỗi pha tải và P, Q, S của tải.",
    ask: ["I_d", "I_p", "U_p", "P", "Q", "S"],
    note: "Chỉ chia 3 trở kháng tải, không chia trở kháng đường dây: dây vẫn nối tiếp với từng pha của sơ đồ sao tương đương."
  },
  {
    id: 7, title: "Tải Δ có điện trở đường dây",
    conn: "D", Ud: 380, R: 12, X: 9, Rd: 2, Xd: 0,
    text: "Tải 3 pha nối tam giác, đối xứng, đấu vào nguồn điện 3 pha có điện áp dây 380 V; điện trở R_p = 12 Ω, cảm kháng X_p = 9 Ω; điện trở đường dây là 2 Ω. a/ Vẽ sơ đồ mạch. b/ Tính I_p và I_d. c/ Tính P, Q, S, cosφ của tải.",
    ask: ["I_p", "I_d", "P", "Q", "S", "cosφ"],
    note: "Điện trở đường dây nối tiếp với từng dây, không nằm trong tam giác, nên phải đổi tải Δ sang sao tương đương (chia 3) rồi mới cộng với R_d. Nếu bỏ qua đường dây thì I_p = 380/15 = 25,33 A: sai."
  },
  {
    id: 8, title: "Tải Y cảm và tải Δ dung chung nguồn 120 V",
    Ud: 120, loads: [{ conn: "Y", R: 5, X: 6 }, { conn: "D", R: 4, X: -3 }],
    text: "Nguồn 3 pha đối xứng thứ tự thuận, điện áp dây 120 V. Tải 1 cân bằng mắc hình sao, tổng trở pha Z_1 = 5 + j6 Ω. Tải 2 cân bằng mắc tam giác, tổng trở pha Z_2 = 4 − j3 Ω. a/ Tính P, Q, S toàn mạch. b/ Tính I_d.",
    ask: ["P", "Q", "S", "I_d"]
  },
  {
    id: 9, title: "Tải Y thuần trở và tải Δ có tụ, U_d = 100 V",
    Ud: 100, loads: [{ conn: "Y", R: 5, X: 0 }, { conn: "D", R: 8, X: -6 }],
    text: "Nguồn 3 pha có U_d = 100 V cấp cho tải 1 nối sao, mỗi pha điện trở 5 Ω, và tải 2 nối tam giác, mỗi pha gồm điện trở 8 Ω nối tiếp tụ điện có dung kháng 6 Ω (Z_2 = 8 − j6 Ω). a/ Tính P, Q, S của tải 1, tính I_d tải 1. b/ Tính P, Q, S của tải 2, tính I_d tải 2. c/ Tính P, Q, S toàn mạch và dòng điện dây tổng.",
    ask: ["I_d1", "P_1", "Q_1", "S_1", "I_d2", "P_2", "Q_2", "S_2", "P", "Q", "S", "I_d"]
  },
  {
    id: 10, title: "Hai tải Y, nguồn 220/380 V",
    Ud: 380, source: "220/380", loads: [{ conn: "Y", R: 8, X: -8 }, { conn: "Y", R: 24, X: 24 }],
    text: "Nguồn áp 3 pha 220 V/380 V cung cấp điện cho 2 tải. Tải 1 đấu Y đối xứng, tổng trở pha Z_1 = 8 − j8 Ω. Tải 2 đấu Y đối xứng, tổng trở pha Z_2 = 24 + j24 Ω. Bỏ qua điện trở đường dây. a/ Vẽ sơ đồ, tính dòng điện dây của tải 1 và tải 2. b/ Tính dòng điện dây tổng mà nguồn cung cấp cho 2 tải. c/ Tính P, Q, S, cosφ từng tải và cosφ chung của 2 tải.",
    ask: ["I_d1", "I_d2", "I_d", "P_1", "Q_1", "S_1", "cosφ_1", "P_2", "Q_2", "S_2", "cosφ_2", "cosφ"],
    note: "Nếu lấy U_p = 220 V tròn thì I_d1 = 220/11,31 = 19,45 A, I_d2 = 6,48 A: vẫn chấm đúng vì lệch dưới 1%."
  },
  {
    id: 11, title: "Hai tải Δ, nguồn 220/380 V",
    Ud: 380, source: "220/380", loads: [{ conn: "D", R: 8, X: -8 }, { conn: "D", R: 24, X: 24 }],
    text: "Nguồn áp 3 pha 220 V/380 V cung cấp điện cho 2 tải. Tải 1 đấu Δ đối xứng, tổng trở pha Z_1 = 8 − j8 Ω. Tải 2 đấu Δ đối xứng, tổng trở pha Z_2 = 24 + j24 Ω. Bỏ qua điện trở đường dây. a/ Vẽ sơ đồ, tính dòng điện dây của tải 1 và tải 2. b/ Tính dòng điện dây tổng mà nguồn cung cấp cho 2 tải. c/ Tính P, Q, S, cosφ từng tải và cosφ chung của 2 tải.",
    ask: ["I_d1", "I_d2", "I_d", "P_1", "Q_1", "S_1", "cosφ_1", "P_2", "Q_2", "S_2", "cosφ_2", "cosφ"],
    note: "So với bài 10 (cùng Z nhưng đấu Y): đấu Δ thì mỗi pha chịu 380 V thay vì 220 V nên công suất mỗi tải tăng gấp 3."
  },
  {
    id: 12, title: "Tải 1 nối Y, tải 2 nối Δ, nguồn 220/380 V",
    Ud: 380, source: "220/380", loads: [{ conn: "Y", R: 8, X: -8 }, { conn: "D", R: 24, X: 24 }],
    text: "Nguồn áp 3 pha 220 V/380 V cung cấp điện cho 2 tải. Tải 1 đấu Y đối xứng, tổng trở pha Z_1 = 8 − j8 Ω. Tải 2 đấu Δ đối xứng, tổng trở pha Z_2 = 24 + j24 Ω. Bỏ qua điện trở đường dây. a/ Vẽ sơ đồ, tính dòng điện dây của tải 1 và tải 2. b/ Tính dòng điện dây tổng mà nguồn cung cấp cho 2 tải. c/ Tính P, Q, S, cosφ từng tải và cosφ chung của 2 tải.",
    ask: ["I_d1", "I_d2", "I_d", "P_1", "Q_1", "S_1", "cosφ_1", "P_2", "Q_2", "S_2", "cosφ_2", "cosφ"],
    note: "Ở bài này Q_1 = −Q_2 nên Q toàn mạch = 0, cosφ chung = 1: tải dung bù vừa đủ cho tải cảm, dòng điện dây tổng nhỏ nhất."
  },
  {
    id: 13, title: "Nguồn Y có U_p = 1000 V, tải Δ 6 + j8 Ω",
    conn: "D", Up: 1000, zForm: "complex", R: 6, X: 8,
    text: "Nguồn 3 pha nối Y, điện áp giữa đầu dây a và điểm trung tính là 1000 V (điện áp pha nguồn), cấp cho tải nối tam giác ABC, mỗi pha Z_p = 6 + j8 Ω. a/ Tính dòng điện dây và dòng điện trong 3 pha của tải. b/ Tính công suất tác dụng, phản kháng, biểu kiến của tải.",
    ask: ["I_p", "I_d", "P", "Q", "S"],
    note: "Mũi tên 1000 V trên hình đi từ đầu a xuống điểm nối chung của 3 cuộn dây nguồn, tức là điện áp pha nguồn. Tải Δ chịu điện áp dây U_d = 1000√3 ≈ 1732 V, không phải 1000 V. Ba pha tải đối xứng nên dòng trong 3 pha bằng nhau, cùng bằng I_p, chỉ lệch pha nhau 120°."
  },
  {
    id: 14, title: "Tải Δ 16 + j12 Ω, U_AC = 380 V",
    conn: "D", Ud: 380, zForm: "complex", R: 16, X: 12,
    text: "Mạch điện ba pha nguồn đối xứng, tải mắc tam giác. Tổng trở mỗi pha Z_p = 16 + j12 Ω (R = 16 Ω, X = 12 Ω). Điện áp hiệu dụng giữa hai điểm A và C là 380 V. a/ Tính dòng điện I_p và I_d. b/ Tính P, Q, S toàn mạch.",
    ask: ["I_p", "I_d", "P", "Q", "S"],
    note: "U_AC là điện áp giữa hai dây pha nên chính là điện áp dây U_d = 380 V; tải Δ nên U_p = U_d."
  }
];
