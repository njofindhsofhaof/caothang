/* Sinh trang /dethithudientucoban (7 de thi thu 60 phut, tu luan; mon nay khong thi trac nghiem).
   De 1 - 5: 7 cau theo de cuong. De 6, 7: 6 cau, lay bai va so lieu trong file on tap cua lop (dethithu-dtcb-ontap.mjs).
   Chay: node scripts/dethithu-dtcb.mjs && npm run prerender
   So lieu nam trong EXAMS; dap an, loi giai va so do deu tinh / ve tu so lieu, dung lai ham cua cac trang bai tap. */
import { readFileSync, writeFileSync } from 'node:fs';
import { identify, reading } from './dethithu-dtcb-parts.mjs';
import { ontap } from './dethithu-dtcb-ontap.mjs';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');

/* ---------- DOM toi thieu de cac ham ve SVG tra ve chuoi ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
class Node {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.kids = []; }
  setAttribute(k, v) { this.attrs[k] = v; }
  appendChild(n) { this.kids.push(n); return n; }
  set textContent(t) { this.kids = [{ toString: () => esc(t) }]; }
  toString() {
    const attrs = Object.entries(this.attrs).filter(([, v]) => v !== '').map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
    return `<${this.tag}${attrs}>${this.kids.join('')}</${this.tag}>`;
  }
}
globalThis.window = globalThis;
globalThis.document = { createElementNS: (_, tag) => new Node(tag), createTextNode: (t) => ({ toString: () => esc(t) }) };
for (const f of ['phanap-calc', 'phanap-svg', 'diode-calc', 'diode-svg', 'zener-svg', 'bjt-calc', 'bjt-svg', 'opamp-calc', 'opamp-svg']) {
  new Function(read(`assets/${f}.js`))();
}
const { PA_SVG, DIODE_CALC, DIODE_SVG, ZENER_SVG, BJT_CALC, BJT_SVG, OPAMP_CALC, OPAMP_SVG } = globalThis;

/* ---------- trinh bay ---------- */
const round = (x, d) => Math.round((x + Math.sign(x) * 1e-9) * 10 ** d) / 10 ** d;
const vn = (x, d = 2) => String(round(x, d)).replace('.', ',').replace('-', '−');
const sub = (s) => s.replace(/_\{([^}]+)\}/g, '<sub>$1</sub>').replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>')
  .replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, '<span class="frac"><span>$1</span><span>$2</span></span>');
const ans = (s) => `<span class="ans">${s}</span>`;
const ohm = (r) => (r >= 1000 ? `${vn(r / 1000)} kΩ` : `${vn(r)} Ω`);
const E12 = [1, 10, 100, 1000].flatMap((m) => [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82].map((v) => v * m));
const nearest = (r) => E12.reduce((b, v) => (Math.abs(v - r) < Math.abs(b - r) ? v : b));
const pt = (p) => `<span class="dt-pt">(${vn(p)} đ)</span>`;
const step = (title, p, ...lines) => `<h4>${title}${p ? ` ${pt(p)}` : ''}</h4>\n${lines.map((l) => `<p>${l}</p>`).join('\n')}`;
/* De thi thu ve dien tro zigzag nhu trong vo; cac ham ve dung chung van tra ve o chu nhat nen doi lai o day. */
const WIRE = { 'dd-res': 'dd-wire', 'pa-res': 'pa-wire', 'op-r': 'op-w' };
const zigzag = (svg) => String(svg).replace(/<rect\b[^>]*class="(dd-res|pa-res|op-r)"[^>]*(?:\/>|><\/rect>)/g, (tag, cls) => {
  const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => Number(tag.match(new RegExp(` ${k}="([^"]+)"`))[1]));
  const down = h > w, len = down ? h : w, lead = len * 0.12, step = (len - 2 * lead) / 12;
  const pts = [[0, 0], [lead, 0], ...[0, 1, 2, 3, 4, 5].map((i) => [lead + step * (2 * i + 1), i % 2 ? -8 : 8]), [len - lead, 0], [len, 0]];
  const r1 = (n) => Math.round(n * 10) / 10;
  const d = pts.map(([a, o]) => (down ? `${r1(x + w / 2 + o)} ${r1(y + a)}` : `${r1(x + a)} ${r1(y + h / 2 + o)}`)).join('L');
  /* nen che day dan chay xuyen qua cho dat dien tro */
  const cover = `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:var(--surface-2)"></rect>`;
  return `${cover}<path d="M${d}" class="${WIRE[cls]}" fill="none"></path>`;
});
const fig = (svg, cap) => `<figure>${zigzag(svg)}<figcaption>${cap}</figcaption></figure>`;
/* moi cau: { title, points, minutes, intro, figure, asks: [[noi dung, diem]], solution } */

const part12 = (sym, val) => [identify(sym, { step, ans }), reading(val, { step, ans })];

/* ---------- Cau 3: dien tro ---------- */
function resistors(p) {
  const names = p.stages.flat();
  const v = (n) => p.values[n];
  const idx = (n) => n.slice(1);
  const group = (st) => st.map(idx).join('');
  const eq = p.stages.map((st) => 1 / st.reduce((a, n) => a + 1 / v(n), 0));
  const total = eq.reduce((a, b) => a + b, 0);
  const mA = (p.vcc / total) * 1000;
  const U = eq.map((r) => (mA * r) / 1000);
  const par = p.stages.map((st, k) => ({ st, k })).filter((s) => s.st.length > 1);
  const nm = (st) => `R_{${group(st)}}`;
  const taps = p.taps.map((t) => ({ ...t, parts: U.slice(t.node), names: p.stages.slice(t.node).map((s) => `U_{${group(s)}}`) }));
  return {
    title: 'Mạch điện trở nối tiếp, song song', points: 1.5, minutes: 8,
    intro: `Cho mạch như hình, V_{CC} = ${p.vcc} V, ${names.map((n) => `R_{${idx(n)}} = ${ohm(v(n))}`).join(', ')}.`,
    figure: fig(PA_SVG.draw({ id: 'điện trở nối tiếp, song song', ...p }), 'Mạch điện trở nối tiếp, song song'),
    asks: [['Tính điện trở tương đương R_{tđ} và dòng điện toàn mạch I.', 0.5],
      [`Tính điện áp trên từng phần của mạch và ${taps.map((t) => `V_{${t.name}}`).join(', ')}.`, 0.5],
      ['Tính dòng điện qua từng nhánh song song.', 0.5]],
    solution: [
      step('a. Điện trở tương đương và dòng toàn mạch', 0.5,
        ...par.flatMap(({ st, k }) => [
          `[[1|${nm(st)}]] = ${st.map((n) => `[[1|R_{${idx(n)}}]]`).join(' + ')} = ${st.map((n) => `[[1|${v(n)}]]`).join(' + ')} = [[1|${vn(eq[k])}]]`,
          `${nm(st)} = ${vn(eq[k])} Ω`]),
        `R_{tđ} = ${p.stages.map(nm).join(' + ')} = ${eq.map((r) => vn(r)).join(' + ')} = ${ans(ohm(total))}`,
        `I = [[V_{CC}|R_{tđ}]] = [[${p.vcc}|${vn(total)}]] = ${vn(mA / 1000, 4)} A = ${ans(`${vn(mA)} mA`)}`),
      step('b. Điện áp từng phần', 0.5,
        ...p.stages.map((st, k) => `U_{${group(st)}} = I × ${nm(st)} = ${vn(mA)} mA × ${vn(eq[k] / 1000, 3)} kΩ = ${ans(`${vn(U[k])} V`)}`),
        ...taps.map((t) => `V_{${t.name}} = ${t.names.join(' + ')}${t.parts.length > 1 ? ` = ${t.parts.map((x) => vn(x)).join(' + ')}` : ''} = ${ans(`${vn(t.parts.reduce((a, b) => a + b, 0))} V`)}`)),
      step('c. Dòng điện các nhánh song song', 0.5,
        ...par.flatMap(({ st, k }) => st.map((n) => `I_{${idx(n)}} = [[U_{${group(st)}}|R_{${idx(n)}}]] = [[${vn(U[k])} V|${vn(v(n) / 1000, 3)} kΩ]] = ${ans(`${vn((U[k] / v(n)) * 1000)} mA`)}`))),
      step('Kiểm tra', 0, `${U.map((u) => vn(u)).join(' + ')} = ${vn(U.reduce((a, b) => a + b, 0))} V = V_{CC} ✓`,
        ...par.map(({ st, k }) => `${st.map((n) => vn((U[k] / v(n)) * 1000)).join(' + ')} = ${vn(mA)} mA = I ✓`)),
    ].join('\n'),
  };
}

/* ---------- Cau 4: diode ---------- */
const si = (name) => ({ name, vf: 0.7, kind: 'si', rev: false });
const led = (name, vf = 2) => ({ name, vf, kind: 'led', rev: false });
const dn = (d) => `D_{${d.name.slice(1)}}`;
const kindName = (d) => (d.kind === 'led' ? `LED (${vn(d.vf)} V)` : `diode Si (${vn(d.vf)} V)`);
function diode(p) {
  const all = p.levels.flat();
  const st = DIODE_CALC.solve(p.levels, 100, 1);
  const sum = st.sumV;
  const parallel = p.levels.some((l) => l.length > 1);
  const taps = p.levels.map((_, k) => ({ node: k, name: `O${p.levels.length - k}` })).reverse();
  const asks = [];
  const sol = [];
  sol.push(step('Điều kiện dẫn', 0.2,
    ...p.levels.filter((l) => l.length > 1).map((l) => {
      const fwd = l.filter((d) => !d.rev);
      const rev = l.filter((d) => d.rev);
      const min = Math.min(...fwd.map((d) => d.vf));
      const on = fwd.filter((d) => d.vf === min);
      if (rev.length) {
        if (on.length !== 1 || fwd.length !== 1) throw new Error('Cum co diode nguoc: chi ho tro 1 diode thuan');
        return `Cụm song song: ${rev.map(dn).join(', ')} phân cực nghịch ⇒ không dẫn, chỉ ${dn(on[0])} dẫn, điện áp cả cụm là ${vn(min)} V`;
      }
      return on.length === l.length
        ? `${l.map(dn).join(' và ')} cùng loại, mắc song song: cùng dẫn, điện áp cả cụm là ${vn(min)} V, dòng chia đều`
        : `Cụm song song: ${on.map(dn).join(', ')} có ngưỡng nhỏ hơn nên dẫn trước và giữ điện áp cả cụm là ${vn(min)} V ⇒ ${l.filter((d) => d.vf !== min).map(dn).join(', ')} không dẫn${on.length > 1 ? `, dòng chia đều cho ${on.map(dn).join(' và ')}` : ''}`;
    }),
    `ΣV_{D} = ${st.states.map((s) => vn(s.v)).join(' + ')} = ${ans(`${vn(sum)} V`)}`));
  const parts = p.cases.length + (p.find ? p.find.vcc.length : 0);
  const share = parts === 3 ? 0.3 : 0.8 / parts;
  const casePts = (vcc) => (parts === 3 && vcc <= sum ? 0.2 : share); // truong hop khong dan it buoc tinh hon
  p.cases.forEach((vcc) => {
    const r = DIODE_CALC.solve(p.levels, vcc, p.r);
    const lines = r.mode === 'on'
      ? [`V_{CC} = ${vn(vcc)} V &gt; ${vn(sum)} V ⇒ mạch dẫn`,
        `I = [[V_{CC} − ΣV_{D}|R]] = [[${vn(vcc)} − ${vn(sum)}|${p.r}]] ≈ ${ans(`${vn(r.iR * 1000)} mA`)}`,
        ...(parallel ? p.levels.filter((l) => l.length > 1).flat().map((d) => `I_{D${d.name.slice(1)}} = ${r.id[d.name] ? ans(`${vn(r.id[d.name] * 1000)} mA`) : `${ans('0')} (không dẫn)`}`) : []),
        ...taps.map((t) => `V_{${t.name}} = ${st.states.slice(t.node).map((s) => vn(s.v)).join(' + ')}${t.node < p.levels.length - 1 ? ` = ${vn(r.nodes[t.node])}` : ''} V`.replace(/([\d,]+) V$/, (m) => ans(m)))]
      : [`V_{CC} = ${vn(vcc)} V &lt; ${vn(sum)} V ⇒ mạch không dẫn`, `I = ${ans('0')}${parallel ? ', dòng qua mọi diode bằng 0' : ''} ⇒ U_{R} = 0`, `${taps.map((t) => `V_{${t.name}}`).join(' = ')} = V_{CC} = ${ans(`${vn(vcc)} V`)}`];
    sol.push(step(`Khi V_{CC} = ${vn(vcc)} V`, casePts(vcc), ...lines));
  });
  if (p.cases.length) {
    const cur = parallel ? `I, ${p.levels.filter((l) => l.length > 1).flat().map((d) => `I_{D${d.name.slice(1)}}`).join(', ')}` : 'I';
    asks.push([`Với R = ${ohm(p.r)}, tính ${cur}, ${taps.map((t) => `V_{${t.name}}`).join(', ')} khi V_{CC} = ${p.cases.map((c) => `${vn(c)} V`).join(' và ')}.`, 0.2 + p.cases.reduce((a, c) => a + casePts(c), 0)]);
  }
  if (p.find) {
    asks.push([`Chọn R (giá trị chuẩn gần nhất) để dòng điện I = ${p.find.mA} mA khi V_{CC} = ${p.find.vcc.map((c) => `${vn(c)} V`).join(' và ')}.`, (p.cases.length ? 0 : 0.2) + share * p.find.vcc.length]);
    p.find.vcc.forEach((vcc) => {
      const r = ((vcc - sum) / p.find.mA) * 1000;
      sol.push(step(`Chọn R khi V_{CC} = ${vn(vcc)} V`, share,
        `R = [[V_{CC} − ΣV_{D}|I]] = [[${vn(vcc)} − ${vn(sum)}|${p.find.mA} × 10^{−3}]] = ${ans(`${vn(r)} Ω`)}`,
        `Chọn giá trị chuẩn ${ans(ohm(nearest(r)))}`));
    });
  }
  return {
    title: 'Mạch phân cực diode và LED', points: 1, minutes: 6,
    intro: `Cho mạch như hình: ${all.map((d) => `${dn(d)} là ${kindName(d)}`).join(', ')}.`,
    figure: fig(DIODE_SVG.draw({ levels: p.levels, taps }), 'Mạch phân cực diode'),
    asks, solution: sol.join('\n'),
  };
}

/* ---------- Cau 5: Zener ---------- */
function zener(p) {
  const maxMa = p.pz ? round((p.pz / p.vz) * 1000, 2) : p.max;
  const il = round((p.vz / p.rl) * 1000, 2);
  const cur = (vs) => {
    const is = round(((vs - p.vz) / p.rs) * 1000, 2);
    const iz = round(is - il, 2);
    return { is, iz, pz: round((iz * p.vz) / 1000, 3), ok: iz >= p.min && iz <= maxMa };
  };
  const range = !!p.range;
  const share = range ? 0.9 : 1.5 / p.vs.length;
  const sol = [];
  p.vs.forEach((vs, k) => {
    const c = cur(vs);
    sol.push(step(`${p.vs.length > 1 || range ? `${'abc'[k]}. ` : ''}Khi V_{S} = ${vn(vs)} V`, share,
      ...(p.pz && k === 0 ? [`I_{Zmax} = [[P_{Zmax}|V_{Z}]] = [[${vn(p.pz)}|${vn(p.vz)}]] = ${ans(`${vn(maxMa)} mA`)}`] : []),
      'K2 vòng 1: −V_{S} + I_{S} · R_{S} + V_{Z} = 0',
      `I_{S} = [[V_{S} − V_{Z}|R_{S}]] = [[${vn(vs)} − ${vn(p.vz)}|${p.rs}]] = ${ans(`${vn(c.is)} mA`)}`,
      `I_{RL} = [[V_{Z}|R_{L}]] = [[${vn(p.vz)}|${p.rl}]] = ${ans(`${vn(il)} mA`)}`,
      `K1 tại nút A: I_{Z} = I_{S} − I_{RL} = ${vn(c.is)} − ${vn(il)} = ${ans(`${vn(c.iz)} mA`)}`,
      `P_{Z} = I_{Z} · V_{Z} = ${vn(c.iz)} × 10^{−3} × ${vn(p.vz)} = ${ans(`${vn(c.pz, 3)} W`)}`,
      c.ok ? `${vn(p.min)} mA ≤ ${vn(c.iz)} mA ≤ ${vn(maxMa)} mA ⇒ ${ans(`mạch ổn áp, V_{O} = ${vn(p.vz)} V`)}`
        : `${vn(c.iz)} mA &gt; I_{Zmax} = ${vn(maxMa)} mA ⇒ ${ans('mạch không ổn áp')}, Zener quá công suất`));
  });
  if (range) {
    const lim = (iz) => round((round(iz + il, 2) * p.rs) / 1000 + p.vz, 2);
    sol.push(step('b. Khoảng thay đổi của V_{S}', 0.6,
      '(I_{Zmin} + I_{RL}) · R_{S} + V_{Z} ≤ V_{S} ≤ (I_{Zmax} + I_{RL}) · R_{S} + V_{Z}',
      `V_{Smin} = (${vn(p.min)} + ${vn(il)}) × 10^{−3} × ${p.rs} + ${vn(p.vz)} = ${vn(lim(p.min))} V`,
      `V_{Smax} = (${vn(maxMa)} + ${vn(il)}) × 10^{−3} × ${p.rs} + ${vn(p.vz)} = ${vn(lim(maxMa))} V`,
      `⇒ ${ans(`${vn(lim(p.min))} V ≤ V_{S} ≤ ${vn(lim(maxMa))} V`)}`));
  }
  const want = 'tính I_{S}, I_{RL}, I_{Z}, P_{Z}. Mạch có ổn áp không?';
  return {
    title: 'Mạch ổn áp dùng diode Zener', points: 1.5, minutes: 8,
    intro: `Cho mạch như hình: R_{S} = ${ohm(p.rs)}, R_{L} = ${ohm(p.rl)}, diode Zener có V_{Z} = ${vn(p.vz)} V, I_{Zmin} = ${vn(p.min)} mA, ${p.pz ? `công suất tối đa P_{Zmax} = ${vn(p.pz)} W` : `I_{Zmax} = ${vn(p.max)} mA`}.`,
    figure: fig(ZENER_SVG.zener(), 'Mạch ổn áp dùng diode Zener'),
    asks: [...p.vs.map((vs) => [`Khi V_{S} = ${vn(vs)} V, ${want}`, share]),
      ...(range ? [['Giữ nguyên R_{S}, R_{L}. V_{S} được thay đổi trong khoảng nào để mạch vẫn ổn áp?', 0.6]] : [])],
    solution: sol.join('\n'),
  };
}

/* ---------- Cau 6: BJT ---------- */
function bjt(p) {
  const conf = p.cases.map((c) => ({ rb: p.rb, re: p.re, vbb: p.vcc, ...c }));
  const loads = [...new Set(conf.map((c) => c.re))];
  const icmax = (re) => round((p.vcc / (p.rc + re)) * 1000, 2);
  const k = (r) => vn(r / 1000, 3);
  const loadPts = 0.4;
  const share = (c) => (conf.length === 3 ? (c.vbb < 0.7 ? 0.2 : 0.45) : 0.55);
  const res = conf.map((c, i) => {
    const max = icmax(c.re);
    const name = `Q_{${i + 1}}`;
    const vb = p.single ? 'V_{CC}' : 'V_{BB}';
    const rc = c.re ? '(R_{C} + R_{E})' : 'R_{C}';
    if (c.vbb < 0.7) return { ic: 0, vce: p.vcc, mode: 'cut', lines: [`${vb} = ${vn(c.vbb)} V &lt; 0,7 V ⇒ I_{B} = 0, I_{C} = 0`, `V_{CE} = V_{CC} = ${p.vcc} V`, `Transistor ngưng dẫn, ${ans(`${name}(0 mA; ${p.vcc} V)`)}`] };
    const ib = round(((c.vbb - 0.7) / (c.rb + (1 + p.beta) * c.re)) * 1000, 4);
    const bib = round(p.beta * ib, 2);
    const head = c.re
      ? `K2 vòng 1: I_{B} = [[${vb} − V_{BE}|R_{B} + (1 + β) · R_{E}]] = [[${vn(c.vbb)} − 0,7|${k(c.rb)} + ${1 + p.beta} × ${k(c.re)}]] = ${ans(`${vn(ib, 4)} mA`)}`
      : `K2 vòng 1: I_{B} = [[${vb} − V_{BE}|R_{B}]] = [[${vn(c.vbb)} − 0,7|${k(c.rb)}]] = ${ans(`${vn(ib, 4)} mA`)}`;
    const mul = `β · I_{B} = ${p.beta} × ${vn(ib, 4)} = ${vn(bib)} mA`;
    if (bib >= max) return { ic: max, vce: 0.2, mode: 'sat', lines: [head, `${mul} &gt; I_{Cmax} = ${vn(max)} mA ⇒ transistor bão hoà`, `I_{C} = I_{Cmax} = ${vn(max)} mA, V_{CE} = 0,2 V ⇒ ${ans(`${name}(${vn(max)} mA; 0,2 V)`)}`] };
    const vce = round(p.vcc - (bib * (p.rc + c.re)) / 1000, 2);
    return { ic: bib, vce, mode: 'active', lines: [head, `${mul} &lt; I_{Cmax} = ${vn(max)} mA ⇒ transistor khuếch đại`, `I_{C} = ${vn(bib)} mA`, `K2 vòng 2: V_{CE} = V_{CC} − I_{C} · ${rc} = ${p.vcc} − ${vn(bib)} × ${k(p.rc + c.re)} = ${vn(vce)} V`, `⇒ ${ans(`${name}(${vn(bib)} mA; ${vn(vce)} V)`)}`] };
  });
  /* doi chieu voi ham cua trang /baitaptransistor */
  conf.forEach((c, i) => {
    const q = BJT_CALC.qPoint({ vcc: p.vcc, rc: p.rc, beta: p.beta, ...c });
    if (q.mode !== res[i].mode || Math.abs(q.ic * 1000 - res[i].ic) > 0.02 || Math.abs(q.vce - res[i].vce) > 0.02) throw new Error(`BJT lệch: ${JSON.stringify([c, q, res[i]])}`);
  });
  const label = (c, i) => (p.single ? (i ? `Thay R_{B} = ${ohm(c.rb)} và nối thẳng cực E xuống mass (R_{E} = 0)` : `Với R_{B} = ${ohm(c.rb)}, R_{E} = ${ohm(c.re)}`) : `Khi V_{BB} = ${vn(c.vbb)} V`);
  const graph = (re) => fig(BJT_SVG.loadLine(p.vcc, icmax(re), res.flatMap((r, i) => (conf[i].re === re ? [{ vce: r.vce, icMa: r.ic, name: `Q${i + 1}` }] : []))),
    `Đường tải tĩnh DCLL${loads.length > 1 ? (re ? ' khi có R_{E}' : ' khi R_{E} = 0') : ''}`);
  return {
    title: 'Phân cực cho transistor BJT', points: 1.5, minutes: 10,
    intro: `Cho mạch như hình: V_{CC} = ${p.vcc} V, ${p.single ? '' : `R_{B} = ${ohm(p.rb)}, `}R_{C} = ${ohm(p.rc)}, ${p.single ? '' : p.re ? `R_{E} = ${ohm(p.re)}, ` : 'R_{E} = 0, '}β = ${p.beta}, V_{BE} = 0,7 V.`,
    figure: fig(BJT_SVG.bias({ two: !p.single, re: loads[0] > 0 }), p.single ? 'Mạch phân cực cố định dùng một nguồn' : 'Mạch phân cực cố định'),
    asks: p.single
      ? conf.map((c, i) => [`${label(c, i)}: vẽ đường tải tĩnh DCLL, xác định điểm làm việc Q(I_{C}; V_{CE}) và vùng làm việc của transistor.`, 0.75])
      : [['Vẽ đường tải tĩnh DCLL.', loadPts], [`Xác định điểm làm việc Q(I_{C}; V_{CE}) và vùng làm việc của transistor khi V_{BB} = ${conf.map((c) => `${vn(c.vbb)} V`).join('; ')}.`, 1.1]],
    solution: [
      ...loads.map((re) => step(`Đường tải tĩnh${loads.length > 1 ? (re ? ' khi có R_{E}' : ' khi R_{E} = 0') : ''}`, loadPts / loads.length,
        `V_{CE} = 0 ⇒ I_{Cmax} = ${re ? `[[V_{CC}|R_{C} + R_{E}]] = [[${p.vcc}|${p.rc} + ${re}]]` : `[[V_{CC}|R_{C}]] = [[${p.vcc}|${p.rc}]]`} = ${ans(`${vn(icmax(re))} mA`)}`,
        `I_{C} = 0 ⇒ V_{CE} = V_{CC} = ${ans(`${p.vcc} V`)}`)),
      ...res.map((r, i) => step(label(conf[i], i), share(conf[i]), ...r.lines)),
      ...loads.map(graph),
    ].join('\n'),
  };
}

/* ---------- Cau 7: opamp ---------- */
const mv = (x) => (Math.abs(x) >= 1000 ? `${vn(x / 1000, 3)} V` : `${vn(x)} mV`);
const inp = (i) => (i.sin !== undefined ? `${vn(i.sin)} sin 100πt (mV)` : `${vn(i.dc)} mV`);
const volts = (v, ac) => (ac ? `${vn(v)} sin 100πt (V)` : `${vn(v)} V`);
const paren = (x) => (x < 0 ? `(${vn(x)})` : vn(x));
function twoStage(p) {
  const gains = OPAMP_CALC.twoStage(p, 1);
  const cases = p.cases.map((c) => ({ c, ac: c.sin !== undefined, x: c.sin ?? c.dc, r: OPAMP_CALC.twoStage(p, c.sin ?? c.dc) }));
  const last = cases.find((c) => c.ac);
  const share = 0.4;
  return {
    title: 'Opamp khuếch đại hai tầng', points: 1.5, minutes: 12,
    intro: `Cho mạch như hình, opamp lý tưởng, nguồn cấp ±${p.vcc} V.`,
    figure: fig(OPAMP_SVG.twoStage(p), 'Tầng 1 và tầng 2 mắc nối tiếp'),
    asks: [['Cho biết mỗi tầng là mạch khuếch đại gì, tính hệ số khuếch đại A_{v1}, A_{v2}.', 0.3],
      [`Tính V_{o1}, V_{o2} khi V_{in} = ${cases.map(({ c }) => inp(c)).join('; ')}. Vẽ dạng sóng cho trường hợp ngõ vào là sóng sin.`, 1.2]],
    solution: [
      step('a. Hệ số khuếch đại', 0.3,
        `Tầng 1 khuếch đại đảo: A_{v1} = −[[R_{2}|R_{1}]] = −[[${vn(p.r2)}|${vn(p.r1)}]] = ${ans(vn(gains.a1))}`,
        `Tầng 2 khuếch đại không đảo: A_{v2} = 1 + [[R_{6}|R_{5}]] = 1 + [[${vn(p.r6)}|${vn(p.r5)}]] = ${ans(vn(gains.a2))}`),
      ...cases.map(({ c, ac, x, r }) => step(`b. V_{in} = ${inp(c)}`, share,
        `V_{o1} = A_{v1} · V_{in} = ${vn(r.a1)} × ${ac ? `${vn(x)} sin 100πt` : paren(x)} = ${ac ? `${vn(r.a1 * x)} sin 100πt (mV)` : `${vn(r.a1 * x)} mV`} = ${ans(volts(r.o1, ac))}`,
        `V_{o2} = A_{v2} · V_{o1} = ${vn(r.a2)} × ${ac ? `(${vn(r.o1)} sin 100πt)` : paren(r.o1)} = ${r.sat ? volts(r.raw2, ac) : ans(volts(r.raw2, ac))}`,
        ...(r.sat ? [r.raw2 > 0 ? `${vn(r.raw2)} V &gt; +${p.vcc} V ⇒ bão hoà dương, ${ans(`V_{o2} = +${p.vcc} V`)}` : `${vn(r.raw2)} V &lt; −${p.vcc} V ⇒ bão hoà âm, ${ans(`V_{o2} = −${p.vcc} V`)}`] : []))),
      fig(OPAMP_SVG.waveAmp(last.x, last.r, p.vcc), 'Dạng sóng: V_{o1} và V_{o2} ngược pha với V_{in}'),
    ].join('\n'),
  };
}
function comparator(p) {
  const [a, b] = p.cases.map((c) => ({ c, r: OPAMP_CALC.compare(p, c[0], c[1]) }));
  const gain = (r) => [`Opamp 1 khuếch đại đảo: A_{v1} = −[[R_{2}|R_{1}]] = −[[${vn(p.r2)}|${vn(p.r1)}]] = ${ans(vn(r.a1))}`,
    `Opamp 2 khuếch đại không đảo: A_{v2} = 1 + [[R_{4}|R_{3}]] = 1 + [[${vn(p.r4)}|${vn(p.r3)}]] = ${ans(vn(r.a2))}`,
    'Opamp 3 so sánh: V_{+} = V_{o1}, V_{−} = V_{o2}'];
  const out = (n, g, i, v) => {
    const ac = i.sin !== undefined;
    const x = i.sin ?? i.dc;
    return `V_{o${n}} = A_{v${n}} · V_{in${n}} = ${vn(g)} × ${ac ? `${x < 0 ? `(${vn(x)} sin 100πt)` : `${vn(x)} sin 100πt`}` : paren(x)} = ${ac ? `${vn(g * x)} sin 100πt (mV)` : `${vn(g * x)} mV`} = ${ans(volts(v, ac))}`;
  };
  const rail = (s) => ans(`V_{o3} = ${s > 0 ? '+' : '−'}${p.vcc} V`);
  const cmp = (s) => (s > 0 ? 'V_{+} ≥ V_{−} ⇒ bão hoà dương' : 'V_{+} &lt; V_{−} ⇒ bão hoà âm');
  if (b.r.mode !== 'pulse') throw new Error('Câu so sánh phải có hai đường cắt nhau');
  const peak = b.r.ac === 1 ? b.r.o1 : b.r.o2;
  const level = b.r.ac === 1 ? b.r.o2 : b.r.o1;
  return {
    title: 'Opamp khuếch đại rồi so sánh', points: 1.5, minutes: 12,
    intro: `Cho mạch như hình, opamp lý tưởng, nguồn cấp ±${p.vcc} V.`,
    figure: fig(OPAMP_SVG.comparator(p), 'Opamp 1 và opamp 2 khuếch đại, opamp 3 so sánh'),
    asks: [[`Tính V_{o1}, V_{o2}, V_{o3} khi V_{in1} = ${inp(a.c[0])}, V_{in2} = ${inp(a.c[1])}.`, 0.6],
      [`Tính V_{o1}, V_{o2}, V_{o3} và vẽ cả ba trên cùng một hệ trục khi V_{in1} = ${inp(b.c[0])}, V_{in2} = ${inp(b.c[1])}.`, 0.9]],
    solution: [
      step('Hệ số khuếch đại', 0.3, ...gain(a.r)),
      step('a. Hai ngõ vào một chiều', 0.3, out(1, a.r.a1, a.c[0], a.r.o1), out(2, a.r.a2, a.c[1], a.r.o2),
        `V_{+} = ${vn(a.r.o1)} V ${a.r.first > 0 ? '&gt;' : '&lt;'} V_{−} = ${vn(a.r.o2)} V ⇒ ${rail(a.r.first)}`),
      step(`b. V_{in${b.r.ac}} là sóng sin`, 0.5, out(1, b.r.a1, b.c[0], b.r.o1), out(2, b.r.a2, b.c[1], b.r.o2),
        `Đỉnh V_{o${b.r.ac}} = ${vn(Math.abs(peak))} V &gt; ${vn(level)} V nên hai đường cắt nhau tại t_{1}, t_{2}, t_{3}, t_{4}`,
        ...['Từ 0 đến t_{1}', 'Từ t_{1} đến t_{2}', 'Từ t_{2} đến t_{3}', 'Từ t_{3} đến t_{4}'].map((t, i) => {
          const s = i % 2 ? -b.r.first : b.r.first;
          return `${t}: ${cmp(s)} ⇒ ${rail(s)}`;
        })),
      step('Vẽ dạng sóng', 0.4, 'Gióng các điểm cắt t_{1}, t_{2}, t_{3}, t_{4} lên và xuống để vẽ V_{o3}.'),
      fig(OPAMP_SVG.waveCmp(b.r, p.vcc), 'V_{o1}, V_{o2}, V_{o3} vẽ chung một hệ trục'),
    ].join('\n'),
  };
}

/* ---------- so lieu cac de ---------- */
const ON = ontap({ step, ans, vn, ohm, nearest, round, fig, DIODE_CALC, DIODE_SVG, BJT_CALC, BJT_SVG, OPAMP_CALC, OPAMP_SVG });
const OP = { r: [1, 22, 10, 10, 1, 15], vcc: 12 };
const EXAMS = [
  [
    ...part12({ show: ['led', 'npn', 'zener', 'opto', 'jn'], draw: ['en', 'jp'] },
      { four: ['Đỏ', 'Đỏ', 'Cam', 'Vàng kim'], five: ['Nâu', 'Xanh lục', 'Đen', 'Nâu', 'Nâu'], value: ['Cam', 'Cam', 'Nâu', 'Vàng kim'], smd: '153', cap: '104K', capWrite: '333J' }),
    resistors({ vcc: 20, stages: [['R1'], ['R2', 'R3'], ['R4']], values: { R1: 600, R2: 1500, R3: 1000, R4: 800 }, taps: [{ name: 'O1', node: 2 }, { name: 'O2', node: 1 }] }),
    diode({ levels: [[si('D1')], [led('D2'), led('D3', 3), led('D4')]], r: 330, cases: [2, 12] }),
    zener({ vz: 9.1, min: 2, max: 35, rs: 180, rl: 1200, vs: [16] }),
    bjt({ vcc: 12, rb: 47000, rc: 560, re: 120, beta: 100, cases: [{ vbb: 5 }, { vbb: 12 }] }),
    twoStage({ r1: 1, r2: 12, r5: 1, r6: 7, vcc: 12, cases: [{ dc: 100 }, { dc: -150 }, { sin: 50 }] }),
  ],
  [
    ...part12({ show: ['photo', 'pnp', 'capPol', 'opamp', 'ep'], draw: ['jn', 'dn'] },
      { four: ['Nâu', 'Xám', 'Vàng', 'Bạc'], five: ['Vàng', 'Tím', 'Đen', 'Đen', 'Nâu'], value: ['Xanh lục', 'Xanh lam', 'Đỏ', 'Vàng kim'], smd: '2202', cap: '222J', capWrite: '473K' }),
    resistors({ vcc: 30, stages: [['R1'], ['R2', 'R3', 'R4', 'R5'], ['R6']], values: { R1: 750, R2: 2000, R3: 2000, R4: 1000, R5: 500, R6: 500 }, taps: [{ name: 'O1', node: 2 }, { name: 'O2', node: 1 }] }),
    diode({ levels: [[led('D1'), led('D2')], [si('D3'), led('D4')]], r: 390, cases: [12], find: { mA: 20, vcc: [12] } }),
    zener({ vz: 5.1, min: 1, max: 50, rs: 100, rl: 300, vs: [10], range: true }),
    bjt({ vcc: 10, rb: 56000, rc: 470, re: 0, beta: 120, cases: [{ vbb: 0 }, { vbb: 6 }, { vbb: 12 }] }),
    comparator({ r1: 1, r2: 10, r3: 1, r4: 14, vcc: 12, cases: [[{ dc: -80 }, { dc: 60 }], [{ sin: 200 }, { dc: 60 }]] }),
  ],
  [
    ...part12({ show: ['ldr', 'phototr', 'diode', 'coil', 'dn'], draw: ['jp', 'ep'] },
      { four: ['Cam', 'Cam', 'Đỏ', 'Vàng kim'], five: ['Đỏ', 'Vàng', 'Đen', 'Nâu', 'Nâu'], value: ['Xám', 'Đỏ', 'Vàng', 'Vàng kim'], smd: '6R8', cap: '153K', capWrite: '103M' }),
    resistors({ vcc: 36, stages: [['R1'], ['R2'], ['R3', 'R4', 'R5'], ['R6']], values: { R1: 150, R2: 250, R3: 1800, R4: 1800, R5: 900, R6: 350 }, taps: [{ name: 'O1', node: 3 }, { name: 'O2', node: 2 }] }),
    diode({ levels: [[si('D1')], [si('D2'), led('D3')]], r: 470, cases: [10] }),
    zener({ vz: 10, min: 5, pz: 0.5, rs: 100, rl: 500, vs: [15, 18] }),
    bjt({ vcc: 15, rb: 68000, rc: 820, re: 180, beta: 150, cases: [{ vbb: 3 }, { vbb: 12 }] }),
    comparator({ r1: 1, r2: 15, r3: 1, r4: 19, vcc: 15, cases: [[{ dc: -100 }, { dc: 100 }], [{ dc: -80 }, { sin: 150 }]] }),
  ],
  [
    ...part12({ show: ['zener', 'pot', 'led', 'npn', 'en'], draw: ['dp', 'jn'] },
      { four: ['Cam', 'Trắng', 'Nâu', 'Vàng kim'], five: ['Đỏ', 'Đỏ', 'Đen', 'Cam', 'Nâu'], value: ['Nâu', 'Xanh lục', 'Đỏ', 'Bạc'], smd: '820', cap: '335M', capWrite: '681J' }),
    resistors({ vcc: 24, stages: [['R1', 'R2'], ['R3'], ['R4', 'R5']], values: { R1: 1800, R2: 900, R3: 1000, R4: 1200, R5: 600 }, taps: [{ name: 'O1', node: 2 }, { name: 'O2', node: 1 }] }),
    diode({ levels: [[led('D1')], [led('D2'), { ...si('D3'), rev: true }]], r: 390, cases: [3, 12], find: { mA: 10, vcc: [12] } }),
    zener({ vz: 12, min: 5, max: 40, rs: 200, rl: 1200, vs: [18], range: true }),
    bjt({ single: true, vcc: 12, rc: 680, beta: 100, cases: [{ rb: 180000, re: 220 }, { rb: 56000, re: 0 }] }),
    twoStage({ r1: 2, r2: 30, r5: 2, r6: 18, vcc: 15, cases: [{ dc: 60 }, { dc: -120 }, { sin: 80 }] }),
  ],
  [
    ...part12({ show: ['opto', 'capPol', 'pnp', 'photo', 'jp'], draw: ['dn', 'en'] },
      { four: ['Vàng', 'Tím', 'Cam', 'Bạc'], five: ['Cam', 'Cam', 'Đen', 'Cam', 'Nâu'], value: ['Xanh lam', 'Xám', 'Đen', 'Vàng kim'], smd: '1503', cap: '682K', capWrite: '331J' }),
    resistors({ vcc: 45, stages: [['R1'], ['R2', 'R3', 'R4'], ['R5'], ['R6']], values: { R1: 400, R2: 1200, R3: 1200, R4: 1200, R5: 200, R6: 500 }, taps: [{ name: 'O1', node: 3 }, { name: 'O2', node: 1 }] }),
    diode({ levels: [[led('D1')], [si('D2'), si('D3')]], r: 330, cases: [9], find: { mA: 10, vcc: [9] } }),
    zener({ vz: 9.1, min: 2, max: 35, rs: 220, rl: 470, vs: [14], range: true }),
    bjt({ vcc: 9, rb: 33000, rc: 330, re: 100, beta: 80, cases: [{ vbb: 0.5 }, { vbb: 4 }, { vbb: 12 }] }),
    comparator({ r1: 1, r2: 20, r3: 1, r4: 11, vcc: 12, cases: [[{ dc: 50 }, { dc: -100 }], [{ sin: -100 }, { dc: 100 }]] }),
  ],
  [
    ...part12({ show: ['photo', 'ep', 'opto', 'ldr', 'pnp'], draw: ['dp', 'jn'] },
      { four: ['Vàng', 'Tím', 'Vàng kim', 'Vàng kim'], five: ['Xanh lam', 'Xám', 'Xanh lục', 'Nâu', 'Đỏ'], value: ['Tím', 'Xanh lục', 'Vàng kim', 'Vàng kim'], smd: 'M33', cap: '224K', capWrite: '471J' }),
    ON.diodes({ layout: [1, 1, 1], kinds: ['si', 'led', 'led'], showV: true, points: 1.5, minutes: 8,
      intro: 'Cho mạch như hình: V_{CC} = 12 V, D_{1} là diode Si (V_{D1} = 0,7 V), D_{2} và D_{3} là LED có V_{D2} = 2,7 V, V_{D3} = 3,5 V.',
      asks: [['Tính I_{R}, I_{D1}, I_{D2}, I_{D3}, V_{O1}, V_{O2}, V_{O3}, biết R = 330 Ω.', 0.8], ['Chọn điện trở R (giá trị chuẩn) để dòng qua mỗi diode là 18 mA. Tính V_{O1}, V_{O2}, V_{O3}.', 0.7]],
      cases: [{ part: 'a', vcc: 12, vd: [0.7, 2.7, 3.5], r: 330, pts: 0.8 }, { part: 'b', vcc: 12, vd: [0.7, 2.7, 3.5], each: 18, pts: 0.7 }] }),
    zener({ vz: 9.1, min: 5, max: 35, rs: 150, rl: 910, vs: [15], range: true }),
    ON.bjtPoint({ vcc: 9, rb: 47000, rc: 330, re: 120, beta: 120 }),
    ON.opamp({ ...OP, minutes: 14, cases: [{ in1: { dc: -50 }, in2: { dc: 100 }, pts: 0.5 }, { in1: { sin: 50 }, in2: { dc: 200 }, pts: 1.1 }] }),
  ],
  [
    ...part12({ show: ['zener', 'phototr', 'coil', 'pot', 'dp'], draw: ['en', 'jp'] },
      { four: ['Xám', 'Đỏ', 'Bạc', 'Vàng kim'], five: ['Nâu', 'Đỏ', 'Đen', 'Bạc', 'Nâu'], value: ['Xanh lục', 'Xanh lam', 'Vàng', 'Bạc'], smd: '5K6', cap: '33J', capWrite: '223K' }),
    ON.diodes({ layout: [2], kinds: ['led', 'led'], points: 1.5, minutes: 10,
      intro: 'Cho mạch như hình, D_{1} và D_{2} là LED.',
      asks: [['Với R = 330 Ω, tính I_{R}, I_{D1}, I_{D2}, V_{O} khi V_{CC} = 5 V (V_{D1} = 1,8 V, V_{D2} = 3,5 V) và khi V_{CC} = 9 V (V_{D1} = V_{D2} = 1,8 V).', 0.8],
        ['Chọn điện trở R (giá trị chuẩn) để LED dẫn sáng bình thường với dòng 10 mA và tính V_{O} khi V_{CC} = 9 V (V_{D1} = 1,8 V, V_{D2} = 3,5 V) và khi V_{CC} = 12 V (V_{D1} = V_{D2} = 3,5 V).', 0.7]],
      cases: [{ part: 'a', vcc: 5, vd: [1.8, 3.5], r: 330, pts: 0.4, say: 'V_{D1} = 1,8 V, V_{D2} = 3,5 V' }, { part: 'a', vcc: 9, vd: [1.8, 1.8], r: 330, pts: 0.4, say: 'V_{D1} = V_{D2} = 1,8 V' },
        { part: 'b', vcc: 9, vd: [1.8, 3.5], each: 10, pts: 0.35, say: 'V_{D1} = 1,8 V, V_{D2} = 3,5 V' }, { part: 'b', vcc: 12, vd: [3.5, 3.5], each: 10, pts: 0.35, say: 'V_{D1} = V_{D2} = 3,5 V' }] }),
    ON.diodes({ layout: [5], kinds: ['led', 'led', 'led', 'led', 'led'], showV: true, points: 1.5, minutes: 10,
      intro: 'Cho mạch như hình: V_{D1} = V_{D5} = 3,5 V, V_{D2} = V_{D3} = V_{D4} = 1,8 V.',
      asks: [['Với R = 220 Ω, tính I_{R}, I_{D1}, I_{D2}, I_{D3}, I_{D4}, I_{D5}, V_{O} khi V_{CC} = 5 V và 12 V.', 0.8], ['Chọn điện trở R (giá trị chuẩn) để dòng qua mỗi diode dẫn là 10 mA khi V_{CC} = 5 V và 12 V.', 0.7]],
      cases: [[5, 0], [12, 0], [5, 10], [12, 10]].map(([vcc, each]) => ({ part: each ? 'b' : 'a', vcc, vd: [3.5, 1.8, 1.8, 1.8, 3.5], ...(each ? { each, pts: 0.35 } : { r: 220, pts: 0.4 }) })) }),
    ON.bjtDesign({ vcc: 9, a: { ic: 30, beta: 120 }, b: { ic: 50, beta: 60, k: 2 } }),
    ON.opamp({ ...OP, minutes: 13, cases: [{ in1: { dc: -50 }, in2: { dc: -100 }, pts: 0.3 }, { in1: { sin: 50 }, in2: { dc: -200 }, pts: 0.4 }, { in1: { sin: 500 }, in2: { dc: 200 }, pts: 0.9 }] }),
  ],
];

/* ---------- ghep trang ---------- */
function question(q, e, i) {
  return `<article class="kh-prob pa-prob ss-prob" id="de${e}c${i + 1}">
<div class="kh-head"><span class="kh-num">Câu ${i + 1} · ${vn(q.points)} điểm · ${q.minutes} phút</span><h4 class="kh-ask">${q.title}</h4></div>
<p class="ss-ask">${sub(q.intro)}</p>
${sub(q.figure)}
<ul class="pa-asks">${q.asks.map(([t, p], k) => `<li>${q.asks.length > 1 ? `${'abcdef'[k]}. ` : ''}${sub(t)} ${pt(p)}</li>`).join('')}</ul>
<details class="kh-sol"><summary>Xem đáp án &amp; thang điểm</summary><div class="ss-steps">
${sub(q.solution)}
</div></details>
</article>`;
}
function exam(qs, k) {
  const e = k + 1;
  const pts = qs.reduce((a, q) => a + q.points, 0);
  const min = qs.reduce((a, q) => a + q.minutes, 0);
  if (round(pts, 2) !== 10 || min > 58) throw new Error(`Đề ${e}: ${pts} điểm, ${min} phút`);
  return `<section class="ss-list dt-exam" role="tabpanel" id="de${e}" aria-label="Đề ${e}" hidden>
<div class="dt-clock" role="group" aria-label="Đồng hồ làm bài"></div>
<h2 class="ss-part">Đề ${e} · ${qs.length} câu tự luận (10 điểm)</h2>
<p class="ss-ask">Làm bài khoảng ${min} phút, còn ${60 - min} phút để đọc đề và soát bài.</p>
${qs.map((q, i) => question(q, e, i)).join('\n')}
</section>`;
}

const TITLE = `${EXAMS.length} đề thi thử Điện tử cơ bản (60 phút)`;
const DESC = `${EXAMS.length} đề thi thử môn Điện tử cơ bản, 60 phút, 10 điểm, tự luận: nhận dạng linh kiện, đọc điện trở và tụ, mạch điện trở, diode, Zener, BJT, opamp; có lời giải.`;
const base = read('dethithudoluongdien.html');
const pick = (re) => { const m = base.match(re); if (!m) throw new Error(`Không thấy ${re} trong dethithudoluongdien.html`); return m[0]; };
const head = pick(/^[\s\S]*?(?=<style>)/)
  .replaceAll('5 đề thi thử Đo lường điện (60 phút)', TITLE)
  .replace(/(name="description" content=")[^"]*/, `$1${DESC}`).replace(/(property="og:description" content=")[^"]*/, `$1${DESC}`)
  .replaceAll('/dethithudoluongdien', '/dethithudientucoban')
  .replace(/<link rel="stylesheet" href="\/assets\/quiz\.css[^>]*>\n/, '')
  .replace('<link rel="stylesheet" href="/assets/saiso.css">', ['saiso.css', 'diode.css?v=3', 'zener.css', 'bjt.css?v=2', 'opamp.css'].map((f) => `<link rel="stylesheet" href="/assets/${f}">`).join('\n'));
const dtCss = base.match(/<style>([\s\S]*?)<\/style>/)[1].split('\n').filter((l) => /^\.(dt-|ss-)/.test(l)).join('\n');
const CSS = `${dtCss}
.ss-prob figure{overflow-x:auto;}
.ks{display:block;width:120px;height:auto;}
.ks path{fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}
.ks path.f,.ks circle.f{fill:var(--ink);stroke:none;}
.ks path.l{stroke:var(--accent-warm);stroke-width:1.8;}
.ks text{font-family:var(--sans);font-size:12px;font-weight:600;fill:var(--ink);}
.qres{display:block;width:200px;height:auto;}
.qres .lead{fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round;}
.qres rect{stroke:var(--ink-faint);stroke-width:.8;}`;
const header = pick(/<div class="wrap">[\s\S]*?<div class="backbar">/).replaceAll('5 đề thi thử Đo lường điện (60 phút)', TITLE);
const tabs = `<div class="kh-tabs" role="tablist" aria-label="Chọn đề">${EXAMS.map((_, k) => `<button type="button" role="tab" aria-controls="de${k + 1}">Đề ${k + 1}</button>`).join('')}</div>`;
const tabScript = pick(/<script>\(function\(\)\{var t=[\s\S]*?<\/script>/);

writeFileSync(new URL('dethithudientucoban.html', root), `${head}<style>
${CSS}
</style>
  <script src="/assets/theme.js"></script>
</head>
<body>
${header}
    <a class="backlink" href="/dientucoban">&larr; Điện Tử Cơ Bản</a>
  </div>
  <p class="kh-intro">Mỗi đề <strong>60 phút, 10 điểm</strong>, làm tự luận. Đề 1 đến 5 có 7 câu: nhận dạng linh kiện và ký hiệu FET, đọc điện trở và tụ điện, mạch điện trở, diode, Zener, BJT, opamp. Đề 6 và 7 có 6 câu, gồm các bài ôn tập cuối môn: diode, Zener, BJT một nguồn, opamp nguồn +12 V và 0 V. Đây là đề luyện tập, không phải đề thi chính thức. Làm hết đề ra giấy rồi mới bấm <strong>Xem đáp án &amp; thang điểm</strong> để tự chấm.</p>
${tabs}
<main>
${EXAMS.map(exam).join('\n')}
</main>
  <p class="kh-intro">Ôn thêm: <a href="/vongmaudientro">vòng màu điện trở</a> · <a href="/dientrodansmd">điện trở dán</a> · <a href="/madientudien">mã tụ điện</a> · <a href="/phanapphandong">phân áp, phân dòng</a> · <a href="/baitapdiode">mạch diode</a> · <a href="/baitapzener">diode Zener</a> · <a href="/baitaptransistor">transistor BJT</a> · <a href="/baitapopamp">opamp</a>.</p>
</div>
${tabScript}
<script src="/assets/dethi.js?v=2"></script>
<script src="/assets/posts.js?v=20261108d"></script>
<script src="/assets/site.js?v=20261108d"></script>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`);
