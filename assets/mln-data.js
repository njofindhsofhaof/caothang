/* Bai tap Ly thuyet mach Chuong 3: dong mat luoi (bai 1, 2) va dien the nut (bai 3, 4).
   - Mo hinh mach (method, loops/nodes, resistors, vsources, isources, vbranches, currents): xem assets/mln-calc.js.
     Dap an cac o nhap tinh tu mo hinh, khong ghi tay.
   - draw: so do ve bang assets/mln-svg.js
     ["w", x1, y1, x2, y2] day | ["r", x, y, "h"|"v", nhan, vi tri nhan?] dien tro
     ["v", x, y, huong cuc + (u/d/l/r), nhan, vi tri nhan?] nguon ap | ["i", x, y, huong mui ten, nhan, vi tri nhan?] nguon dong
     ["a", x, y, huong, nhan] chieu dong nhanh | ["n", x, y, ten] nut | ["k", cx, cy, ten] dong mat luoi (chieu kim dong ho)
     vi tri nhan: "l" trai, "t" tren, "b" duoi (mac dinh: phan tu doc ghi ben phai, phan tu ngang ghi ben tren)
   - steps: [{ title, lines }]; "_x" trong dong = chi so duoi (I_m1, V_A, P_tải). */
window.MLN_SETS = [
  { id: 1, title: "Dòng mắt lưới", problems: [1, 2] },
  { id: 2, title: "Điện thế nút", problems: [3, 4] },
  { id: 3, title: "Ôn tập KT 54 phút lần 2", problems: [5, 6, 7] }
];

window.MLN_PROBLEMS = [
  {
    id: 1,
    method: "mesh",
    title: "Hai nguồn áp, ba mắt lưới",
    ask: "Dùng phương pháp dòng mắt lưới tính dòng điện I₁ … I₅ trong các nhánh. Kiểm tra lại bằng K1 và cân bằng công suất.",
    loops: 3,
    resistors: [
      { sym: "R_1", value: 6, loops: [0] },
      { sym: "R_2", value: 2, loops: [0, 1] },
      { sym: "R_3", value: 12, loops: [1, 2] },
      { sym: "R_4", value: 4, loops: [2] }
    ],
    vsources: [
      { sym: "E_1", value: 28, loop: 0, sign: 1 },
      { sym: "E_2", value: 8, loop: 1, sign: 1 }
    ],
    currents: [
      { name: "I_1", of: "R_1" }, { name: "I_2", of: "R_2" }, { name: "I_3", of: "E_2" },
      { name: "I_4", of: "R_3" }, { name: "I_5", of: "R_4" }
    ],
    size: [560, 260],
    draw: [
      ["w", 40, 40, 460, 40], ["w", 40, 220, 460, 220], ["w", 40, 40, 40, 220], ["w", 180, 40, 180, 220], ["w", 320, 40, 320, 220], ["w", 460, 40, 460, 220],
      ["v", 40, 130, "u", "E₁ = 28 V"], ["r", 110, 40, "h", "R₁ = 6 Ω"], ["r", 180, 130, "v", "R₂ = 2 Ω"],
      ["v", 250, 40, "r", "E₂ = 8 V"], ["r", 320, 130, "v", "R₃ = 12 Ω"], ["r", 460, 130, "v", "R₄ = 4 Ω"],
      ["a", 155, 40, "r", "I₁"], ["a", 180, 182, "d", "I₂"], ["a", 293, 40, "r", "I₃"], ["a", 320, 182, "d", "I₄"], ["a", 460, 182, "d", "I₅"],
      ["n", 180, 40, ""], ["n", 320, 40, ""], ["n", 180, 220, ""], ["n", 320, 220, ""],
      ["k", 110, 176, "Iₘ₁"], ["k", 250, 176, "Iₘ₂"], ["k", 390, 176, "Iₘ₃"]
    ],
    steps: [
      { title: "Bước 1. Chọn dòng mắt lưới", lines: [
        "Mạch có 3 mắt lưới. Chọn 3 dòng mắt lưới I_m1, I_m2, I_m3 cùng chiều kim đồng hồ (hình).",
        "E₁ và E₂ đều đẩy dòng cùng chiều mắt của nó nên mang dấu + ở vế phải."
      ] },
      { title: "Bước 2. Viết phương trình K2 cho từng mắt", lines: [
        "Mắt 1: (R_1 + R_2)I_m1 − R_2·I_m2 = E_1 ⇒ (6 + 2)I_m1 − 2I_m2 = 28 ⇒ 8I_m1 − 2I_m2 = 28   (1)",
        "Mắt 2: (R_2 + R_3)I_m2 − R_2·I_m1 − R_3·I_m3 = E_2 ⇒ 14I_m2 − 2I_m1 − 12I_m3 = 8   (2)",
        "Mắt 3: (R_3 + R_4)I_m3 − R_3·I_m2 = 0 ⇒ 16I_m3 − 12I_m2 = 0   (3)"
      ] },
      { title: "Bước 3. Giải hệ phương trình", lines: [
        "Từ (3): I_m3 = 12/16 × I_m2 = 0,75I_m2",
        "Thay vào (2): 14I_m2 − 2I_m1 − 9I_m2 = 8 ⇒ −2I_m1 + 5I_m2 = 8   (4)",
        "Từ (1): I_m1 = (28 + 2I_m2)/8 ; thay vào (4): 5I_m2 − (28 + 2I_m2)/4 = 8 ⇒ 20I_m2 − 28 − 2I_m2 = 32 ⇒ 18I_m2 = 60",
        "⇒ I_m2 = 10/3 ≈ 3,33 A ; I_m1 = (28 + 20/3)/8 = 13/3 ≈ 4,33 A ; I_m3 = 0,75 × 10/3 = 2,5 A"
      ] },
      { title: "Bước 4. Dòng điện các nhánh", lines: [
        "Nhánh chỉ thuộc 1 mắt: I_1 = I_m1 = 4,33 A ; I_3 = I_m2 = 3,33 A ; I_5 = I_m3 = 2,5 A",
        "Nhánh chung 2 mắt: I_2 = I_m1 − I_m2 = 13/3 − 10/3 = 1 A ; I_4 = I_m2 − I_m3 = 10/3 − 2,5 ≈ 0,83 A"
      ] },
      { title: "Bước 5. Kiểm tra", lines: [
        "K1 tại nút trên R_2: I_1 = I_2 + I_3 ⇒ 4,33 = 1 + 3,33 ✓",
        "K1 tại nút trên R_3: I_3 = I_4 + I_5 ⇒ 3,33 = 0,83 + 2,5 ✓",
        "P_nguồn = E_1 × I_1 + E_2 × I_3 = 28 × 13/3 + 8 × 10/3 = 121,33 + 26,67 = 148 W",
        "P_tải = R_1 × I_1² + R_2 × I_2² + R_3 × I_4² + R_4 × I_5² = 6 × 4,33² + 2 × 1² + 12 × 0,83² + 4 × 2,5² = 112,67 + 2 + 8,33 + 25 = 148 W",
        "⇒ P_nguồn = P_tải ✓"
      ] }
    ]
  },
  {
    id: 2,
    method: "mesh",
    title: "Hai nguồn áp và một nguồn dòng",
    ask: "Dùng phương pháp dòng mắt lưới tính dòng điện I₁ … I₅ trong các nhánh. Kiểm tra lại bằng K1 và cân bằng công suất.",
    loops: 3,
    resistors: [
      { sym: "R_1", value: 5, loops: [0] },
      { sym: "R_2", value: 4, loops: [1] },
      { sym: "R_3", value: 20, loops: [0, 1] },
      { sym: "R_4", value: 7, loops: [0, 2] },
      { sym: "R_5", value: 1, loops: [1, 2] }
    ],
    vsources: [
      { sym: "E_1", value: 240, loop: 0, sign: 1 },
      { sym: "E_2", value: 84, loop: 1, sign: 1 }
    ],
    isources: [{ sym: "J", value: 16, loop: 2 }],
    currents: [
      { name: "I_1", of: "R_1" }, { name: "I_2", of: "R_2" }, { name: "I_3", of: "R_3" },
      { name: "I_4", of: "R_4" }, { name: "I_5", of: "R_5" }
    ],
    size: [680, 350],
    draw: [
      ["w", 110, 40, 550, 40], ["w", 110, 170, 550, 170], ["w", 110, 300, 550, 300],
      ["w", 110, 40, 110, 300], ["w", 550, 40, 550, 300], ["w", 330, 40, 330, 170],
      ["v", 110, 105, "u", "E₁ = 240 V", "l"], ["v", 550, 105, "d", "E₂ = 84 V"],
      ["r", 220, 40, "h", "R₁ = 5 Ω"], ["r", 440, 40, "h", "R₂ = 4 Ω"], ["r", 330, 105, "v", "R₃ = 20 Ω"],
      ["r", 220, 170, "h", "R₄ = 7 Ω"], ["r", 440, 170, "h", "R₅ = 1 Ω"],
      ["i", 330, 300, "l", "J = 16 A", "b"],
      ["a", 285, 40, "r", "I₁"], ["a", 375, 40, "r", "I₂"], ["a", 330, 150, "d", "I₃"], ["a", 160, 170, "l", "I₄"], ["a", 380, 170, "l", "I₅"],
      ["n", 330, 40, ""], ["n", 330, 170, ""], ["n", 110, 170, ""], ["n", 550, 170, ""],
      ["k", 200, 100, "Iₘ₁"], ["k", 465, 100, "Iₘ₂"], ["k", 330, 232, "Iₘ₃"]
    ],
    steps: [
      { title: "Bước 1. Chọn dòng mắt lưới", lines: [
        "Mạch có 3 mắt lưới, chọn I_m1, I_m2, I_m3 cùng chiều kim đồng hồ (hình).",
        "Mắt 3 có nguồn dòng J = 16 A nằm riêng và cùng chiều mắt ⇒ I_m3 = J = 16 A, không cần viết K2 cho mắt 3.",
        "E₁ (+ ở trên) và E₂ (+ ở dưới) đều đẩy dòng cùng chiều mắt của nó nên mang dấu +."
      ] },
      { title: "Bước 2. Viết phương trình K2 cho mắt 1 và mắt 2", lines: [
        "Mắt 1: (R_1 + R_3 + R_4)I_m1 − R_3·I_m2 − R_4·I_m3 = E_1 ⇒ (5 + 20 + 7)I_m1 − 20I_m2 − 7 × 16 = 240",
        "⇒ 32I_m1 − 20I_m2 = 352   (1)",
        "Mắt 2: (R_2 + R_3 + R_5)I_m2 − R_3·I_m1 − R_5·I_m3 = E_2 ⇒ (4 + 20 + 1)I_m2 − 20I_m1 − 1 × 16 = 84",
        "⇒ −20I_m1 + 25I_m2 = 100   (2)"
      ] },
      { title: "Bước 3. Giải hệ phương trình", lines: [
        "Từ (2): I_m1 = (25I_m2 − 100)/20 = 1,25I_m2 − 5",
        "Thay vào (1): 32 × (1,25I_m2 − 5) − 20I_m2 = 352 ⇒ 40I_m2 − 160 − 20I_m2 = 352 ⇒ 20I_m2 = 512",
        "⇒ I_m2 = 25,6 A ; I_m1 = 1,25 × 25,6 − 5 = 27 A ; I_m3 = 16 A"
      ] },
      { title: "Bước 4. Dòng điện các nhánh", lines: [
        "I_1 = I_m1 = 27 A ; I_2 = I_m2 = 25,6 A",
        "I_3 = I_m1 − I_m2 = 27 − 25,6 = 1,4 A",
        "I_4 = I_m1 − I_m3 = 27 − 16 = 11 A ; I_5 = I_m2 − I_m3 = 25,6 − 16 = 9,6 A"
      ] },
      { title: "Bước 5. Kiểm tra", lines: [
        "K1 tại nút trên R_3: I_1 = I_3 + I_2 ⇒ 27 = 1,4 + 25,6 ✓",
        "K1 tại nút dưới R_3: I_3 + I_5 = I_4 ⇒ 1,4 + 9,6 = 11 ✓",
        "K1 tại nút trái giữa: I_4 + J = I_1 ⇒ 11 + 16 = 27 ✓",
        "Điện áp trên nguồn dòng (đầu + phía mũi tên), K2 cho mắt 3: U_J = R_4(I_m3 − I_m1) + R_5(I_m3 − I_m2) = 7 × (−11) + 1 × (−9,6) = −86,6 V",
        "U_J âm ⇒ nguồn dòng đang nhận công suất: P_J = U_J × J = −86,6 × 16 = −1385,6 W",
        "P_nguồn = E_1 × I_1 + E_2 × I_2 + U_J × J = 240 × 27 + 84 × 25,6 − 1385,6 = 6480 + 2150,4 − 1385,6 = 7244,8 W",
        "P_tải = 5 × 27² + 4 × 25,6² + 20 × 1,4² + 7 × 11² + 1 × 9,6² = 3645 + 2621,44 + 39,2 + 847 + 92,16 = 7244,8 W",
        "⇒ P_nguồn = P_tải ✓"
      ] }
    ]
  },
  {
    id: 3,
    method: "nodal",
    title: "Hai nguồn dòng, hai nút",
    ask: "Chọn C làm nút gốc (V_C = 0). Dùng phương pháp điện thế nút tính V_A, V_B và dòng điện I₁ … I₄. Kiểm tra lại bằng K1 và cân bằng công suất.",
    nodes: ["A", "B"],
    resistors: [
      { sym: "R_1", value: 10, nodes: [0] },
      { sym: "R_2", value: 5, nodes: [0] },
      { sym: "R_3", value: 2, nodes: [1, 0] },
      { sym: "R_4", value: 4, nodes: [1] }
    ],
    isources: [
      { sym: "J_1", value: 6, from: 0, to: 1 },
      { sym: "J_2", value: 3, from: null, to: 1 }
    ],
    currents: [
      { name: "I_1", of: "R_1" }, { name: "I_2", of: "R_2" }, { name: "I_3", of: "R_3" }, { name: "I_4", of: "R_4" }
    ],
    size: [600, 310],
    draw: [
      ["w", 40, 120, 510, 120], ["w", 40, 270, 510, 270],
      ["w", 40, 120, 40, 270], ["w", 170, 120, 170, 270], ["w", 390, 120, 390, 270], ["w", 510, 120, 510, 270],
      ["w", 230, 120, 230, 46], ["w", 230, 46, 390, 46], ["w", 390, 46, 390, 120],
      ["r", 40, 195, "v", "R₁ = 10 Ω"], ["r", 170, 195, "v", "R₂ = 5 Ω"], ["r", 310, 120, "h", "R₃ = 2 Ω", "b"],
      ["r", 390, 195, "v", "R₄ = 4 Ω"], ["i", 310, 46, "r", "J₁ = 6 A", "t"], ["i", 510, 195, "u", "J₂ = 3 A"],
      ["a", 40, 152, "d", "I₁"], ["a", 170, 152, "d", "I₂"], ["a", 362, 120, "l", "I₃"], ["a", 390, 152, "d", "I₄"],
      ["n", 230, 120, "A"], ["n", 390, 120, "B"], ["n", 170, 120, ""], ["n", 170, 270, ""], ["n", 390, 270, "C"]
    ],
    steps: [
      { title: "Bước 1. Gọi điện thế các nút, chọn nút gốc", lines: [
        "Gọi V_A, V_B, V_C là điện thế tại các nút A, B, C. Chọn nút C làm nút gốc ⇒ V_C = 0. Ẩn còn lại là V_A, V_B.",
        "Vế trái: điện dẫn riêng của nút × điện thế nút − điện dẫn chung × điện thế nút kia. Vế phải: tổng nguồn dòng đổ vào nút (đi ra thì mang dấu −)."
      ] },
      { title: "Bước 2. Viết phương trình cho nút A và nút B", lines: [
        "Nút A (J_1 đi ra khỏi A): (1/R_1 + 1/R_2 + 1/R_3)V_A − (1/R_3)V_B = −J_1",
        "⇒ (1/10 + 1/5 + 1/2)V_A − (1/2)V_B = −6 ⇒ 0,8V_A − 0,5V_B = −6   (1)",
        "Nút B (J_1 và J_2 đổ vào B): −(1/R_3)V_A + (1/R_3 + 1/R_4)V_B = J_1 + J_2",
        "⇒ −(1/2)V_A + (1/2 + 1/4)V_B = 6 + 3 ⇒ −0,5V_A + 0,75V_B = 9   (2)"
      ] },
      { title: "Bước 3. Giải hệ phương trình", lines: [
        "Nhân (1) với 1,5: 1,2V_A − 0,75V_B = −9 ; cộng với (2): 0,7V_A = 0 ⇒ V_A = 0 V",
        "Thay vào (2): 0,75V_B = 9 ⇒ V_B = 12 V"
      ] },
      { title: "Bước 4. Dòng điện các nhánh (định luật Ohm)", lines: [
        "I_1 = V_A/R_1 = 0/10 = 0 A ; I_2 = V_A/R_2 = 0/5 = 0 A",
        "I_3 = (V_B − V_A)/R_3 = (12 − 0)/2 = 6 A (chiều từ B về A)",
        "I_4 = V_B/R_4 = 12/4 = 3 A"
      ] },
      { title: "Bước 5. Kiểm tra", lines: [
        "K1 tại nút A: I_3 = J_1 + I_1 + I_2 ⇒ 6 = 6 + 0 + 0 ✓",
        "K1 tại nút B: J_1 + J_2 = I_3 + I_4 ⇒ 6 + 3 = 6 + 3 ✓",
        "Công suất nguồn dòng = điện áp trên nguồn × dòng nguồn: P_J1 = U_BA × J_1 = (12 − 0) × 6 = 72 W ; P_J2 = U_BC × J_2 = (12 − 0) × 3 = 36 W",
        "P_nguồn = 72 + 36 = 108 W ; P_tải = R_3 × I_3² + R_4 × I_4² = 2 × 6² + 4 × 3² = 72 + 36 = 108 W (R_1, R_2 không có dòng)",
        "⇒ P_nguồn = P_tải ✓"
      ] }
    ]
  },
  {
    id: 4,
    method: "nodal",
    title: "Hai nhánh nguồn áp nối tiếp điện trở, một nguồn dòng",
    ask: "Chọn C làm nút gốc (V_C = 0). Dùng phương pháp điện thế nút tính V_A, V_B và dòng điện I₁ … I₅. Kiểm tra lại bằng K1 và cân bằng công suất.",
    nodes: ["A", "B"],
    resistors: [
      { sym: "R_3", value: 1, nodes: [0, 1] },
      { sym: "R_4", value: 2, nodes: [0] },
      { sym: "R_5", value: 2, nodes: [1] }
    ],
    isources: [{ sym: "J", value: 4, from: null, to: 0 }],
    vbranches: [
      { sym: "E_1", value: 24, rSym: "R_1", r: 2, node: 0 },
      { sym: "E_2", value: 16, rSym: "R_2", r: 1, node: 1 }
    ],
    currents: [
      { name: "I_1", of: "E_1" }, { name: "I_2", of: "E_2" }, { name: "I_3", of: "R_3" },
      { name: "I_4", of: "R_4" }, { name: "I_5", of: "R_5" }
    ],
    size: [680, 290],
    draw: [
      ["w", 40, 60, 570, 60], ["w", 40, 240, 570, 240],
      ["w", 40, 60, 40, 240], ["w", 180, 60, 180, 240], ["w", 290, 60, 290, 240], ["w", 430, 60, 430, 240], ["w", 570, 60, 570, 240],
      ["v", 40, 150, "u", "E₁ = 24 V"], ["r", 110, 60, "h", "R₁ = 2 Ω"], ["r", 180, 150, "v", "R₄ = 2 Ω"],
      ["i", 290, 150, "u", "J = 4 A"], ["r", 360, 60, "h", "R₃ = 1 Ω"], ["r", 430, 150, "v", "R₅ = 2 Ω"],
      ["r", 500, 60, "h", "R₂ = 1 Ω"], ["v", 570, 150, "u", "E₂ = 16 V"],
      ["a", 155, 60, "r", "I₁"], ["a", 180, 200, "d", "I₄"], ["a", 405, 60, "r", "I₃"], ["a", 430, 200, "d", "I₅"], ["a", 545, 60, "l", "I₂"],
      ["n", 180, 60, "A"], ["n", 290, 60, ""], ["n", 430, 60, "B"],
      ["n", 180, 240, ""], ["n", 290, 240, "C"], ["n", 430, 240, ""]
    ],
    /* Mach sau khi bien doi nguon, hien trong loi giai ngay sau buoc 1 (afterStep = chi so buoc). */
    transformed: {
      afterStep: 0,
      caption: "Mạch sau khi biến đổi nguồn áp thành nguồn dòng (các nút A, B, C giữ nguyên):",
      size: [900, 290],
      draw: [
        ["w", 110, 60, 790, 60], ["w", 110, 240, 790, 240],
        ["w", 110, 60, 110, 240], ["w", 210, 60, 210, 240], ["w", 310, 60, 310, 240], ["w", 410, 60, 410, 240],
        ["w", 590, 60, 590, 240], ["w", 690, 60, 690, 240], ["w", 790, 60, 790, 240],
        ["i", 110, 150, "u", "J₁ = 12 A", "l"], ["r", 210, 150, "v", "R₁ = 2 Ω"], ["r", 310, 150, "v", "R₄ = 2 Ω"],
        ["i", 410, 150, "u", "J = 4 A"], ["r", 500, 60, "h", "R₃ = 1 Ω"],
        ["r", 590, 150, "v", "R₅ = 2 Ω"], ["r", 690, 150, "v", "R₂ = 1 Ω"], ["i", 790, 150, "u", "J₂ = 16 A"],
        ["n", 210, 60, "A"], ["n", 310, 60, ""], ["n", 410, 60, ""], ["n", 590, 60, "B"], ["n", 690, 60, ""],
        ["n", 210, 240, ""], ["n", 310, 240, ""], ["n", 410, 240, "C"], ["n", 590, 240, ""], ["n", 690, 240, ""]
      ]
    },
    steps: [
      { title: "Bước 1. Gọi điện thế các nút, chọn nút gốc và biến đổi nguồn", lines: [
        "Gọi V_A, V_B, V_C là điện thế tại các nút A, B, C. Chọn nút C làm nút gốc ⇒ V_C = 0. Ẩn còn lại là V_A, V_B.",
        "Nhánh nguồn áp nối tiếp điện trở đổi thành nguồn dòng song song điện trở đó, rồi vẽ lại mạch (hình dưới):",
        "E_1 nối tiếp R_1 ⇒ nguồn dòng J_1 = E_1/R_1 = 24/2 = 12 A đổ vào A, song song R_1 = 2 Ω",
        "E_2 nối tiếp R_2 ⇒ nguồn dòng J_2 = E_2/R_2 = 16/1 = 16 A đổ vào B, song song R_2 = 1 Ω"
      ] },
      { title: "Bước 2. Viết phương trình cho nút A và nút B (trên mạch đã biến đổi)", lines: [
        "Nút A: (1/R_1 + 1/R_4 + 1/R_3)V_A − (1/R_3)V_B = J_1 + J",
        "⇒ (1/2 + 1/2 + 1)V_A − V_B = 12 + 4 ⇒ 2V_A − V_B = 16   (1)",
        "Nút B: −(1/R_3)V_A + (1/R_3 + 1/R_5 + 1/R_2)V_B = J_2",
        "⇒ −V_A + (1 + 1/2 + 1)V_B = 16 ⇒ −V_A + 2,5V_B = 16   (2)"
      ] },
      { title: "Bước 3. Giải hệ phương trình", lines: [
        "(1) + 2 × (2): −V_B + 5V_B = 16 + 32 ⇒ 4V_B = 48 ⇒ V_B = 12 V",
        "Thay vào (1): 2V_A = 16 + 12 ⇒ V_A = 14 V"
      ] },
      { title: "Bước 4. Dòng điện các nhánh", lines: [
        "I_3 = (V_A − V_B)/R_3 = (14 − 12)/1 = 2 A ; I_4 = V_A/R_4 = 14/2 = 7 A ; I_5 = V_B/R_5 = 12/2 = 6 A",
        "Nhánh có nguồn áp (I_1, I_2) tính bằng K1 trên mạch ban đầu (không lấy dòng qua R_1, R_2 của mạch đã biến đổi, vì đó không phải dòng thật):",
        "K1 tại nút A (tổng dòng vào = tổng dòng ra): I_1 + J = I_3 + I_4 ⇒ I_1 = I_3 + I_4 − J = 2 + 7 − 4 = 5 A",
        "K1 tại nút B: I_2 + I_3 = I_5 ⇒ I_2 = I_5 − I_3 = 6 − 2 = 4 A"
      ] },
      { title: "Bước 5. Kiểm tra cân bằng công suất", lines: [
        "P_nguồn = E_1 × I_1 + E_2 × I_2 + V_A × J = 24 × 5 + 16 × 4 + 14 × 4 = 120 + 64 + 56 = 240 W",
        "P_tải = R_1 × I_1² + R_2 × I_2² + R_3 × I_3² + R_4 × I_4² + R_5 × I_5² = 2 × 5² + 1 × 4² + 1 × 2² + 2 × 7² + 2 × 6² = 50 + 16 + 4 + 98 + 72 = 240 W",
        "⇒ P_nguồn = P_tải ✓"
      ] }
    ]
  },
  {
    id: 5,
    method: "nodal",
    title: "Nguồn áp lý tưởng nối thẳng vào nút gốc",
    ask: "Chọn C làm nút gốc (V_C = 0). Chỉ dùng phương pháp điện thế nút, tính dòng điện I qua nguồn E₂ = 6 V (cùng các điện thế V_A, V_B và dòng I₁, I₂).",
    nodes: ["A", "B"],
    resistors: [
      { sym: "R_2", value: 2, nodes: [1] },
      { sym: "R_3", value: 3, nodes: [0] },
      { sym: "R_4", value: 2, nodes: [0, 1] }
    ],
    /* E1 = 17 V noi tiep R1 giua B va C, cuc + quay ve phia C ⇒ value am. */
    vbranches: [{ sym: "E_1", value: -17, rSym: "R_1", r: 3, node: 1 }],
    vfixed: [{ sym: "E_2", value: 6, node: 0 }],
    isources: [{ sym: "J", value: 2, from: 0, to: 1 }],
    currents: [
      { name: "I", of: "E_2" }, { name: "I_1", of: "R_4" }, { name: "I_2", of: "R_3", sign: -1 },
      { name: "I_E1", of: "E_1", sign: -1 }
    ],
    show: ["V_A", "V_B", "I_1", "I_2", "I"],
    size: [640, 300],
    draw: [
      ["w", 40, 130, 540, 130], ["w", 40, 260, 540, 260],
      ["w", 40, 130, 40, 260], ["w", 220, 130, 220, 260], ["w", 420, 130, 420, 260], ["w", 540, 130, 540, 260],
      ["w", 220, 130, 220, 40], ["w", 220, 40, 420, 40], ["w", 420, 40, 420, 130],
      ["v", 40, 195, "u", "E₁ = 17 V"], ["r", 130, 130, "h", "R₁ = 3 Ω"], ["r", 220, 195, "v", "R₂ = 2 Ω"],
      ["r", 320, 40, "h", "R₃ = 3 Ω"], ["v", 320, 130, "r", "E₂ = 6 V", "b"], ["r", 420, 195, "v", "R₄ = 2 Ω"],
      ["i", 540, 195, "d", "J = 2 A"],
      ["a", 266, 130, "r", "I"], ["a", 420, 84, "d", "I₂"], ["a", 420, 156, "d", "I₁"],
      ["n", 220, 130, "C"], ["n", 420, 130, "A"], ["n", 220, 260, "B"], ["n", 420, 260, ""]
    ],
    transformed: {
      afterStep: 0,
      caption: "Mạch sau khi biến đổi nhánh E₁ nối tiếp R₁ thành nguồn dòng J₁ = E₁/R₁ = 17/3 A song song R₁ (J₁ chỉ về phía cực + của E₁, tức là đi từ B lên C).",
      size: [740, 300],
      draw: [
        ["w", 140, 130, 640, 130], ["w", 140, 260, 640, 260],
        ["w", 140, 130, 140, 260], ["w", 220, 130, 220, 260], ["w", 320, 130, 320, 260], ["w", 520, 130, 520, 260], ["w", 640, 130, 640, 260],
        ["w", 320, 130, 320, 40], ["w", 320, 40, 520, 40], ["w", 520, 40, 520, 130],
        ["i", 140, 195, "u", "J₁ = 17/3 A", "l"], ["r", 220, 195, "v", "R₁ = 3 Ω"], ["r", 320, 195, "v", "R₂ = 2 Ω"],
        ["r", 420, 40, "h", "R₃ = 3 Ω"], ["v", 420, 130, "r", "E₂ = 6 V", "b"], ["r", 520, 195, "v", "R₄ = 2 Ω"],
        ["i", 640, 195, "d", "J = 2 A"],
        ["n", 320, 130, "C"], ["n", 520, 130, "A"], ["n", 320, 260, "B"]
      ]
    },
    steps: [
      { title: "Bước 1. Gọi điện thế các nút, chọn nút gốc và biến đổi nguồn", lines: [
        "Gọi V_A, V_B, V_C là điện thế tại các nút A, B, C. Chọn nút C làm nút gốc ⇒ V_C = 0.",
        "Giữa C và A chỉ có nguồn áp lý tưởng E_2 = 6 V (cực − ở C, cực + ở A) ⇒ V_A − V_C = E_2 ⇒ V_A = 6 V. Nút A đã biết điện thế nên không cần viết phương trình cho nút A; ẩn còn lại chỉ là V_B.",
        "Nhánh E_1 nối tiếp R_1 (giữa B và C, cực + quay về phía C) đổi thành nguồn dòng J_1 = E_1/R_1 = 17/3 A song song R_1. J_1 chỉ về phía cực + nên đi từ B lên C, tức là đi ra khỏi nút B."
      ] },
      { title: "Bước 2. Viết phương trình cho nút B (trên mạch đã biến đổi)", lines: [
        "Nút B (J = 2 A đổ vào, J_1 đi ra): (1/R_1 + 1/R_2 + 1/R_4)V_B − (1/R_4)V_A − (1/R_1 + 1/R_2)V_C = J − J_1",
        "⇒ (1/3 + 1/2 + 1/2)V_B − (1/2) × 6 − 0 = 2 − 17/3 ⇒ (4/3)V_B − 3 = −11/3   (1)"
      ] },
      { title: "Bước 3. Giải phương trình", lines: [
        "(4/3)V_B = 3 − 11/3 = −2/3 ⇒ V_B = −0,5 V"
      ] },
      { title: "Bước 4. Dòng điện các nhánh", lines: [
        "Dòng qua điện trở tính bằng định luật Ohm, theo chiều mũi tên trên hình:",
        "I_1 = (V_A − V_B)/R_4 = (6 − (−0,5))/2 = 3,25 A (từ A xuống B)",
        "I_2 = (V_C − V_A)/R_3 = (0 − 6)/3 = −2 A ⇒ dòng thật 2 A đi từ A về C, ngược chiều mũi tên",
        "Nhánh có nguồn áp E_2 tính bằng định luật Kirchhoff 1 (K1) tại nút A: dòng vào A = dòng ra khỏi A",
        "I + I_2 = I_1 + J ⇒ I = I_1 + J − I_2 = 3,25 + 2 − (−2) = 7,25 A"
      ] },
      { title: "Bước 5. Kiểm tra", lines: [
        "Dòng qua R_2 (từ C xuống B, định luật Ohm): I_R2 = (V_C − V_B)/R_2 = (0 − (−0,5))/2 = 0,25 A",
        "Dòng nhánh E_1, R_1 (từ B lên C) tính bằng K1 tại nút B: dòng vào B = dòng ra khỏi B ⇒ J + I_1 + I_R2 = I_E1 ⇒ I_E1 = 2 + 3,25 + 0,25 = 5,5 A",
        "K1 tại nút C: dòng vào C = I_E1 = 5,5 A ; dòng ra khỏi C = I + I_2 + I_R2 = 7,25 − 2 + 0,25 = 5,5 A ✓",
        "Công suất nguồn: P_E1 = E_1 × I_E1 = 17 × 5,5 = 93,5 W ; P_E2 = E_2 × I = 6 × 7,25 = 43,5 W ; P_J = U_BA × J = (−0,5 − 6) × 2 = −13 W (nguồn dòng đang thu công suất)",
        "P_nguồn = 93,5 + 43,5 − 13 = 124 W",
        "P_tải = R_1 × 5,5² + R_2 × 0,25² + R_3 × 2² + R_4 × 3,25² = 90,75 + 0,125 + 12 + 21,125 = 124 W ⇒ P_nguồn = P_tải ✓"
      ] }
    ]
  },
  {
    id: 6,
    method: "nodal",
    title: "Hai nguồn dòng, tính dòng và công suất trên R₁",
    ask: "Chọn C làm nút gốc (V_C = 0). a) Chỉ dùng phương pháp điện thế nút, tính dòng điện I qua R₁. b) Tính công suất P_R1 trên điện trở R₁.",
    nodes: ["A", "B"],
    resistors: [
      { sym: "R_1", value: 4, nodes: [1, 0] },
      { sym: "R_2", value: 2, nodes: [0] },
      { sym: "R_3", value: 2, nodes: [1] }
    ],
    isources: [
      { sym: "J_1", value: 1, from: null, to: 0 },
      { sym: "J_2", value: 6, from: 0, to: 1 }
    ],
    currents: [{ name: "I", of: "R_1" }, { name: "I_2", of: "R_2" }, { name: "I_3", of: "R_3" }],
    show: ["V_A", "V_B", "I"],
    size: [480, 300],
    draw: [
      ["w", 60, 130, 400, 130], ["w", 60, 260, 400, 260],
      ["w", 60, 130, 60, 260], ["w", 200, 130, 200, 260], ["w", 400, 130, 400, 260],
      ["w", 200, 130, 200, 50], ["w", 200, 50, 400, 50], ["w", 400, 50, 400, 130],
      ["i", 60, 195, "u", "J₁ = 1 A"], ["r", 200, 195, "v", "R₂ = 2 Ω"], ["r", 300, 130, "h", "R₁ = 4 Ω", "b"],
      ["r", 400, 195, "v", "R₃ = 2 Ω"], ["i", 300, 50, "r", "J₂ = 6 A"],
      ["a", 248, 130, "l", "I"], ["a", 200, 160, "d", "I₂"], ["a", 400, 160, "d", "I₃"],
      ["n", 200, 130, "A"], ["n", 400, 130, "B"], ["n", 200, 260, ""], ["n", 400, 260, "C"]
    ],
    steps: [
      { title: "Bước 1. Gọi điện thế các nút, chọn nút gốc", lines: [
        "Gọi V_A, V_B, V_C là điện thế tại các nút A, B, C. Chọn nút C làm nút gốc ⇒ V_C = 0. Ẩn còn lại là V_A, V_B.",
        "Mạch chỉ có nguồn dòng nên không cần biến đổi nguồn: viết thẳng phương trình nút."
      ] },
      { title: "Bước 2. Viết phương trình cho nút A và nút B", lines: [
        "Nút A (J_1 đổ vào, J_2 đi ra): (1/R_1 + 1/R_2)V_A − (1/R_1)V_B = J_1 − J_2",
        "⇒ (1/4 + 1/2)V_A − (1/4)V_B = 1 − 6 ⇒ 0,75V_A − 0,25V_B = −5   (1)",
        "Nút B (J_2 đổ vào): −(1/R_1)V_A + (1/R_1 + 1/R_3)V_B = J_2",
        "⇒ −(1/4)V_A + (1/4 + 1/2)V_B = 6 ⇒ −0,25V_A + 0,75V_B = 6   (2)"
      ] },
      { title: "Bước 3. Giải hệ phương trình (định thức)", lines: [
        "Δ = 0,75 × 0,75 − (−0,25) × (−0,25) = 0,5",
        "Δ_A = (−5) × 0,75 − (−0,25) × 6 = −2,25 ⇒ V_A = Δ_A/Δ = −4,5 V",
        "Δ_B = 0,75 × 6 − (−0,25) × (−5) = 3,25 ⇒ V_B = Δ_B/Δ = 6,5 V"
      ] },
      { title: "Bước 4. Dòng điện I và công suất trên R₁", lines: [
        "a) I chạy từ B sang A qua R_1 (định luật Ohm): I = (V_B − V_A)/R_1 = (6,5 − (−4,5))/4 = 2,75 A",
        "b) P_R1 = R_1 × I² = 4 × 2,75² = 30,25 W"
      ] },
      { title: "Bước 5. Kiểm tra", lines: [
        "I_2 = V_A/R_2 = −4,5/2 = −2,25 A ; I_3 = V_B/R_3 = 6,5/2 = 3,25 A",
        "K1 tại nút A: J_1 + I = J_2 + I_2 ⇒ 1 + 2,75 = 6 + (−2,25) = 3,75 ✓ ; K1 tại nút B: J_2 = I + I_3 ⇒ 6 = 2,75 + 3,25 ✓",
        "P_J1 = U_AC × J_1 = −4,5 × 1 = −4,5 W (thu) ; P_J2 = U_BA × J_2 = (6,5 − (−4,5)) × 6 = 66 W ⇒ P_nguồn = 61,5 W",
        "P_tải = 4 × 2,75² + 2 × 2,25² + 2 × 3,25² = 30,25 + 10,125 + 21,125 = 61,5 W ⇒ P_nguồn = P_tải ✓"
      ] }
    ]
  },
  {
    id: 7,
    method: "nodal",
    title: "Ba nguồn dòng, tính điện áp V₁, V₂, V₃",
    ask: "Chọn C làm nút gốc (V_C = 0). Dùng phương pháp điện thế nút, tính các điện áp V₁, V₂, V₃ (cực + ghi trên hình).",
    nodes: ["A", "B"],
    resistors: [
      { sym: "R_1", value: 4, nodes: [0, 1] },
      { sym: "R_2", value: 2, nodes: [1] },
      { sym: "R_3", value: 4, nodes: [0] }
    ],
    isources: [
      { sym: "J_1", value: 5, from: 1, to: 0 },
      { sym: "J_2", value: 3, from: 1, to: null },
      { sym: "J_3", value: 6, from: null, to: 0 }
    ],
    voltages: [{ name: "V_1", plus: "A", minus: "B" }, { name: "V_2", plus: "B", minus: null }, { name: "V_3", plus: "A", minus: null }],
    show: ["V_A", "V_B", "V_1", "V_2", "V_3"],
    size: [580, 330],
    draw: [
      ["w", 120, 50, 460, 50], ["w", 120, 290, 460, 290],
      ["w", 120, 50, 120, 290], ["w", 120, 170, 240, 170], ["w", 240, 50, 240, 290], ["w", 360, 50, 360, 290], ["w", 460, 50, 460, 290],
      ["r", 120, 110, "v", "R₁ = 4 Ω", "l"], ["i", 120, 230, "d", "J₂ = 3 A", "l"],
      ["i", 240, 110, "u", "J₁ = 5 A"], ["r", 240, 230, "v", "R₂ = 2 Ω"],
      ["i", 360, 170, "u", "J₃ = 6 A", "l"], ["r", 460, 170, "v", "R₃ = 4 Ω", "l"],
      ["t", 140, 92, "+"], ["t", 146, 115, "V₁", "start"], ["t", 140, 140, "−"],
      ["t", 228, 212, "+"], ["t", 222, 235, "V₂", "end"], ["t", 228, 258, "−"],
      ["t", 486, 130, "+"], ["t", 480, 175, "V₃", "start"], ["t", 486, 218, "−"],
      ["n", 240, 50, "A"], ["n", 240, 170, "B"], ["n", 120, 170, ""], ["n", 360, 290, "C"], ["n", 240, 290, ""]
    ],
    steps: [
      { title: "Bước 1. Gọi điện thế các nút, chọn nút gốc", lines: [
        "Gọi V_A, V_B, V_C là điện thế tại các nút A, B, C. Chọn nút C làm nút gốc ⇒ V_C = 0. Ẩn còn lại là V_A, V_B.",
        "Các điện áp cần tìm: V_1 = V_A − V_B ; V_2 = V_B − V_C = V_B ; V_3 = V_A − V_C = V_A."
      ] },
      { title: "Bước 2. Viết phương trình cho nút A và nút B", lines: [
        "Nút A (J_1 và J_3 đổ vào): (1/R_1 + 1/R_3)V_A − (1/R_1)V_B = J_1 + J_3",
        "⇒ (1/4 + 1/4)V_A − (1/4)V_B = 5 + 6 ⇒ 0,5V_A − 0,25V_B = 11   (1)",
        "Nút B (J_1 và J_2 đi ra): −(1/R_1)V_A + (1/R_1 + 1/R_2)V_B = −J_1 − J_2",
        "⇒ −(1/4)V_A + (1/4 + 1/2)V_B = −5 − 3 ⇒ −0,25V_A + 0,75V_B = −8   (2)"
      ] },
      { title: "Bước 3. Giải hệ phương trình (định thức)", lines: [
        "Δ = 0,5 × 0,75 − (−0,25) × (−0,25) = 0,3125",
        "Δ_A = 11 × 0,75 − (−0,25) × (−8) = 6,25 ⇒ V_A = 6,25/0,3125 = 20 V",
        "Δ_B = 0,5 × (−8) − (−0,25) × 11 = −1,25 ⇒ V_B = −1,25/0,3125 = −4 V"
      ] },
      { title: "Bước 4. Các điện áp", lines: [
        "V_1 = V_A − V_B = 20 − (−4) = 24 V",
        "V_2 = V_B = −4 V (đầu dưới của R_2 dương hơn đầu trên)",
        "V_3 = V_A = 20 V"
      ] },
      { title: "Bước 5. Kiểm tra", lines: [
        "Dòng qua các điện trở (định luật Ohm): I_R1 = V_1/R_1 = 24/4 = 6 A (A → B) ; I_R2 = V_2/R_2 = −4/2 = −2 A ; I_R3 = V_3/R_3 = 20/4 = 5 A",
        "K1 tại nút A: J_1 + J_3 = I_R1 + I_R3 ⇒ 5 + 6 = 6 + 5 ✓ ; K1 tại nút B: I_R1 = J_1 + J_2 + I_R2 ⇒ 6 = 5 + 3 − 2 ✓",
        "P_J1 = U_AB × J_1 = 24 × 5 = 120 W ; P_J2 = U_CB × J_2 = 4 × 3 = 12 W ; P_J3 = U_AC × J_3 = 20 × 6 = 120 W ⇒ P_nguồn = 252 W",
        "P_tải = 4 × 6² + 2 × 2² + 4 × 5² = 144 + 8 + 100 = 252 W ⇒ P_nguồn = P_tải ✓"
      ] }
    ]
  }
];
