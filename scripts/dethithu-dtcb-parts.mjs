/* Cau 1 (nhan dang linh kien, ve ky hieu FET) va Cau 2 (doc gia tri dien tro, tu dien) cho scripts/dethithu-dtcb.mjs. */

/* ---------- ky hieu linh kien ---------- */
const P = (d, cls) => `<path${cls ? ` class="${cls}"` : ''} d="${d}"/>`;
const T = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
const LEAD = 'M10 42 H46 M72 42 H110';
const TRI = P('M46 29 V55 L71 42 Z', 'f');
const LIGHT_IN = P('M34 6 L48 20 m-1 -7 l1 7 l-7 -1 M46 2 L60 16 m-1 -7 l1 7 l-7 -1', 'l');
const LIGHT_OUT = P('M64 20 L78 6 m-7 1 l7 -1 l-1 7 M74 24 L88 10 m-7 1 l7 -1 l-1 7', 'l');
const AK = T(12, 60, 'A') + T(108, 60, 'K');
const CE = T(94, 12, 'C') + T(94, 72, 'E');
const DS = T(94, 12, 'D') + T(94, 72, 'S');
const diode = (bar, light = '') => P(`${LEAD} ${bar}`) + TRI + light;
const BAR = 'M72 28 V56';
const bjt = (npn) => P('M16 38 H56 M56 18 V58 M56 30 L82 14 V4 M56 46 L82 62 V72') + P(npn ? 'M80 60.8 L66.9 59.7 L73.1 49.5 Z' : 'M60 48.5 L73.1 49.5 L66.9 59.7 Z', 'f');
const jfet = (n) => P('M16 38 H56 M56 16 V60 M56 24 H80 V4 M56 52 H80 V72') + P(n ? 'M54 38 L42 32 V44 Z' : 'M30 38 L42 32 V44 Z', 'f');
const mos = (n, enh) => P(`M16 56 H46 M46 18 V58 ${enh ? 'M54 14 V26 M54 32 V44 M54 50 V62' : 'M54 14 V62'} M54 20 H80 V4 M54 38 H80 V72 M54 56 H80`) +
  P(n ? 'M56 38 L68 32 V44 Z' : 'M80 38 L68 32 V44 Z', 'f') + '<circle class="f" cx="80" cy="56" r="2.4"/>';
const FET = 'D (máng), G (cổng), S (nguồn)';
const BJT = 'B (nền), C (thu), E (phát)';
/* body: hinh; pins: ten cuc ghi tren hinh (chi hien trong loi giai) */
const SYMBOLS = {
  diode: { name: 'Diode chỉnh lưu', body: diode(BAR), pins: AK, legs: 'A (anode), K (cathode)', sign: 'tam giác và vạch thẳng' },
  led: { name: 'LED', body: diode(BAR, LIGHT_OUT), pins: AK, legs: 'A (anode), K (cathode)', sign: 'mũi tên ánh sáng chỉ ra' },
  photo: { name: 'Photodiode', body: diode(BAR, LIGHT_IN), pins: AK, legs: 'A (anode), K (cathode)', sign: 'mũi tên ánh sáng chỉ vào' },
  zener: { name: 'Diode Zener', body: diode('M65 24 L72 29 V55 L79 60'), pins: AK, legs: 'A (anode), K (cathode)', sign: 'vạch cathode gãy hai đầu' },
  npn: { name: 'Transistor BJT loại NPN', body: bjt(true), pins: T(10, 42, 'B') + CE, legs: BJT, sign: 'mũi tên ở cực E hướng ra' },
  pnp: { name: 'Transistor BJT loại PNP', body: bjt(false), pins: T(10, 42, 'B') + CE, legs: BJT, sign: 'mũi tên ở cực E hướng vào' },
  jn: { name: 'JFET kênh N', body: jfet(true), pins: T(10, 42, 'G') + DS, legs: FET, sign: 'mũi tên ở cực G, hướng vào kênh' },
  jp: { name: 'JFET kênh P', body: jfet(false), pins: T(10, 42, 'G') + DS, legs: FET, sign: 'mũi tên ở cực G, hướng ra khỏi kênh' },
  dn: { name: 'D-MOSFET kênh N', body: mos(true, false), pins: T(10, 60, 'G') + DS, legs: FET, sign: 'G tách khỏi kênh, vạch kênh liền nét, mũi tên hướng vào' },
  dp: { name: 'D-MOSFET kênh P', body: mos(false, false), pins: T(10, 60, 'G') + DS, legs: FET, sign: 'G tách khỏi kênh, vạch kênh liền nét, mũi tên hướng ra' },
  en: { name: 'E-MOSFET kênh N', body: mos(true, true), pins: T(10, 60, 'G') + DS, legs: FET, sign: 'G tách khỏi kênh, vạch kênh đứt nét, mũi tên hướng vào' },
  ep: { name: 'E-MOSFET kênh P', body: mos(false, true), pins: T(10, 60, 'G') + DS, legs: FET, sign: 'G tách khỏi kênh, vạch kênh đứt nét, mũi tên hướng ra' },
  pot: { name: 'Biến trở', body: P('M8 48 H32 M88 48 H112 M32 37 H88 V59 H32 Z M60 8 V35 m-5 -8 l5 8 l5 -8'), pins: '', legs: '3 chân, chân giữa là con trượt', sign: 'điện trở có thêm mũi tên' },
  capPol: { name: 'Tụ điện phân cực', body: P('M10 38 H54 M64 38 H110 M54 18 V58 M72 18 Q56 38 72 58') + T(42, 24, '+'), pins: T(84, 24, '−'), legs: 'cực + và cực −', sign: 'hai bản cực, có dấu +' },
  coil: { name: 'Cuộn dây', body: P('M8 44 H24 a9 9 0 0 1 18 0 a9 9 0 0 1 18 0 a9 9 0 0 1 18 0 a9 9 0 0 1 18 0 H112'), pins: '', legs: '2 chân, không cực tính', sign: 'các vòng dây' },
  opamp: { name: 'Opamp', body: P('M36 10 V66 L86 38 Z M10 25 H36 M10 51 H36 M86 38 H112') + T(45, 30, '+') + T(45, 56, '−'),
    pins: T(14, 18, 'V+') + T(14, 68, 'V−') + T(104, 30, 'Vo'), legs: 'V_{+} (ngõ vào không đảo), V_{−} (ngõ vào đảo), V_{o} (ngõ ra)', sign: 'tam giác, 2 ngõ vào, 1 ngõ ra' },
  ldr: { name: 'Quang trở (LDR)', body: P('M10 42 H42 l3 -8 l6 16 l6 -16 l6 16 l6 -16 l6 16 l3 -8 H110 M34 42 a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0') +
    P('M14 2 L32 16 m-2 -7 l2 7 l-8 -1 M28 -4 L44 9 m-2 -7 l2 7 l-8 -1', 'l'), pins: '', legs: '2 chân, không cực tính', sign: 'điện trở trong vòng tròn, mũi tên ánh sáng chỉ vào' },
  phototr: { name: 'Phototransistor', body: P('M56 18 V58 M56 30 L82 14 V4 M56 46 L82 62 V72') + P('M80 60.8 L66.9 59.7 L73.1 49.5 Z', 'f') +
    P('M20 22 L44 32 m-6 -7 l6 7 l-9 1 M20 38 L44 48 m-6 -7 l6 7 l-9 1', 'l'), pins: CE, legs: 'C (thu), E (phát)', sign: 'ánh sáng chiếu vào thay cho cực B' },
  opto: { name: 'Opto (PC817)', body: P('M22 6 H98 V70 H22 Z M6 16 H40 V60 H6 M32 46 H48 M74 24 V52 M74 32 L86 16 H114 M74 44 L86 60 H114') + P('M32 31 H48 L40 45 Z', 'f') +
    P('M86 60 L76 56 L83 49 Z', 'f') + P('M52 32 H68 m-6 -4 l6 4 l-6 4 M52 44 H68 m-6 -4 l6 4 l-6 4', 'l') + T(5, 11, '1') + T(5, 73, '2') + T(115, 73, '3') + T(115, 11, '4'),
    pins: '', legs: 'chân 1 là A, chân 2 là K, chân 3 là E, chân 4 là C', sign: 'LED và phototransistor chung một khung' },
};
const svg = (key, solved) => {
  const s = SYMBOLS[key];
  return `<svg class="ks" viewBox="-4 -6 128 84" role="img" aria-label="${solved ? `Ký hiệu ${s.name}` : 'Ký hiệu linh kiện cần nhận dạng'}">${s.body}${solved ? s.pins : ''}</svg>`;
};
const cells = (keys, solved, caption) => `<div class="dt-sym">${keys.map((k, i) => `<span>${svg(k, solved)}${caption(k, i)}</span>`).join('')}</div>`;

export function identify({ show, draw }, { step, ans }) {
  return {
    title: 'Nhận dạng linh kiện, ký hiệu FET', points: 1.5, minutes: 6,
    intro: 'Cho các ký hiệu linh kiện như hình.',
    figure: `<figure>${cells(show, false, (_, i) => `(${i + 1})`)}</figure>`,
    asks: [['Ghi tên từng linh kiện và tên các cực (các chân) của nó.', 1],
      [`Vẽ ký hiệu ${draw.map((k) => SYMBOLS[k].name).join(' và ')}, ghi tên các cực.`, 0.5]],
    solution: [
      step('a. Tên linh kiện và các cực, mỗi hình 0,2 điểm', 1, ...show.map((k, i) => `(${i + 1}) ${ans(SYMBOLS[k].name)}: ${SYMBOLS[k].legs}. Dấu hiệu: ${SYMBOLS[k].sign}.`)),
      step('b. Vẽ ký hiệu, mỗi hình 0,25 điểm', 0.5, ...draw.map((k) => `${ans(SYMBOLS[k].name)}: ${SYMBOLS[k].sign}.`)),
      `<figure>${cells(draw, true, (k) => SYMBOLS[k].name)}</figure>`,
    ].join('\n'),
  };
}

/* ---------- doc gia tri ---------- */
const COLORS = ['Đen', 'Nâu', 'Đỏ', 'Cam', 'Vàng', 'Xanh lục', 'Xanh lam', 'Tím', 'Xám', 'Trắng'];
const FILL = { Đen: '#1b1b1b', Nâu: '#7a4a22', Đỏ: '#d1342f', Cam: '#f08a24', Vàng: '#f4d03f', 'Xanh lục': '#2e9e4f', 'Xanh lam': '#2d6cdf', Tím: '#8e44ad', Xám: '#8c8c8c', Trắng: '#f7f7f7', 'Vàng kim': '#c9a227', Bạc: '#c0c0c0' };
const TOL = { 'Vàng kim': 5, Bạc: 10, Nâu: 1, Đỏ: 2 };
const MULT = { 'Vàng kim': -1, Bạc: -2 };
const pow = (e) => String(e).replace('-', '−');
const CAP_TOL = { J: 5, K: 10, M: 20 };
const vn = (x) => String(parseFloat(x.toPrecision(6))).replace('.', ',');
export const ohm = (x) => (x >= 1e6 ? `${vn(x / 1e6)} MΩ` : x >= 1e3 ? `${vn(x / 1e3)} kΩ` : `${vn(x)} Ω`);
export const farad = (pf) => (pf >= 1e6 ? `${vn(pf / 1e6)} µF` : pf >= 1e3 ? `${vn(pf / 1e3)} nF` : `${vn(pf)} pF`);
export function decodeBands(bands) {
  const n = bands.length;
  /* vong nhan vang kim = x 0,1, bac = x 0,01 */
  const idx = bands.slice(0, n - 1).map((b, i) => (i === n - 2 && MULT[b] !== undefined ? MULT[b] : COLORS.indexOf(b)));
  if (idx.slice(0, -1).includes(-1) || (idx[n - 2] < 0 && MULT[bands[n - 2]] === undefined) || !TOL[bands[n - 1]]) throw new Error(`Màu sai: ${bands}`);
  const digits = Number(idx.slice(0, -1).join(''));
  const e = idx[n - 2];
  return { digits, e, r: digits * 10 ** e, tol: TOL[bands[n - 1]] };
}
const UNIT = { R: 1, K: 1e3, M: 1e6 };
const smdLetter = (c) => (c.match(/[RKM]/) || [])[0];
export const smdValue = (c) => (smdLetter(c) ? Number(c.replace(smdLetter(c), '.')) * UNIT[smdLetter(c)] : Number(c.slice(0, -1)) * 10 ** Number(c.slice(-1)));
export const capValue = (c) => Number(c.slice(0, 2)) * 10 ** (/\d/.test(c[2]) ? Number(c[2]) : 0);
function resistor(bands) {
  const pitch = bands.length === 4 ? 20 : 17;
  return `<svg class="qres" viewBox="0 0 240 70" role="img" aria-label="Điện trở có các vòng màu ${bands.join(', ')}"><path class="lead" d="M6 35 H54 M186 35 H234"/><rect x="54" y="17" width="132" height="36" rx="14" fill="#d9c39a"/>${bands.map((b, k) =>
    `<rect x="${k === bands.length - 1 ? 160 : 70 + k * pitch}" y="17" width="9" height="36" fill="${FILL[b]}"/>`).join('')}</svg>`;
}

export function reading({ four, five, value, smd, cap, capWrite }, { step, ans }) {
  const read = (b) => {
    const d = decodeBands(b);
    const last = b[b.length - 1];
    return [`${b.slice(0, -2).map((c) => `${c} = ${COLORS.indexOf(c)}`).join(', ')} → ${d.digits} · ${b[b.length - 2]} = × 10^{${pow(d.e)}} · ${last} = ± ${d.tol} %`,
      `R = ${d.digits} × 10^{${pow(d.e)}} = ${ans(`${ohm(d.r)} ± ${d.tol} %`)}`];
  };
  const v = decodeBands(value);
  const pc = 0.25;
  const tol = (c) => `${CAP_TOL[c.slice(-1)]} %`;
  const letter = smdLetter(smd);
  const smdLine = letter ? `Chữ ${letter} là dấu phẩy${letter === 'R' ? '' : `, đơn vị ${letter === 'K' ? 'kΩ' : 'MΩ'}`}: ${smd} = ${letter === 'M' ? `${vn(smdValue(smd) / 1e6)} MΩ = ${ans(`${vn(smdValue(smd) / 1e3)} kΩ`)}` : ans(ohm(smdValue(smd)))}` : `${smd} = ${smd.slice(0, -1)} × 10^{${smd.slice(-1)}} = ${ans(ohm(smdValue(smd)))}`;
  return {
    title: 'Đọc giá trị điện trở, tụ điện', points: 1.5, minutes: 6,
    intro: 'Đọc hoặc ghi giá trị các linh kiện sau, có kèm sai số nếu có.',
    figure: `<figure><div class="dt-sym"><span>${resistor(four)}(1) ${four.join(' – ')}</span><span>${resistor(five)}(2) ${five.join(' – ')}</span></div></figure>`,
    asks: [['Điện trở (1), 4 vòng màu.', pc], ['Điện trở (2), 5 vòng màu.', pc], [`Ghi 4 vòng màu của điện trở ${ohm(v.r)} ± ${v.tol} %.`, pc],
      [`Điện trở dán ghi mã ${smd}.`, pc], [`Tụ điện ghi mã ${cap}.`, pc], [`Ghi mã của tụ điện ${farad(capValue(capWrite))} ± ${tol(capWrite)}.`, pc]],
    solution: [
      step('a. Điện trở 4 vòng màu', pc, ...read(four)),
      step('b. Điện trở 5 vòng màu', pc, ...read(five)),
      step(`c. Vòng màu của ${ohm(v.r)} ± ${v.tol} %`, pc, `${ohm(v.r)} = ${v.digits} × 10^{${pow(v.e)}} Ω`,
        `${[...String(v.digits)].map((c) => `${c} = ${COLORS[c]}`).join(', ')}, 10^{${pow(v.e)}} = ${value[2]}, ± ${v.tol} % = ${value[3]}`, `Vòng màu: ${ans(value.join(' – '))}`),
      step('d. Điện trở dán', pc, smdLine),
      step('e. Tụ điện ghi mã', pc, cap.length === 3 ? `Mã 2 số đọc thẳng theo pF: ${cap.slice(0, 2)} = ${farad(capValue(cap))} · ${cap[2]} = ± ${tol(cap)}` : `${cap.slice(0, 3)} = ${cap.slice(0, 2)} × 10^{${cap[2]}} pF = ${farad(capValue(cap))} · ${cap[3]} = ± ${tol(cap)}`, `C = ${ans(`${farad(capValue(cap))} ± ${tol(cap)}`)}`),
      step('f. Ghi mã tụ điện', pc, `${farad(capValue(capWrite))} = ${capWrite.slice(0, 2)} × 10^{${capWrite[2]}} pF → ${capWrite.slice(0, 3)} · ± ${tol(capWrite)} → ${capWrite[3]}`, `Mã tụ: ${ans(capWrite)}`),
    ].join('\n'),
  };
}
