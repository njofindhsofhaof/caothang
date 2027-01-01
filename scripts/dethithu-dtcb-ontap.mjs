/* Cac dang bai trong file on tap (diode, BJT mot nguon, opamp so sanh) cho de 6, 7 cua scripts/dethithu-dtcb.mjs. */
export function ontap({ step, ans, vn, ohm, nearest, round, fig, DIODE_CALC, DIODE_SVG, BJT_CALC, BJT_SVG, OPAMP_CALC, OPAMP_SVG }) {
  const mA = (x) => `${vn(x)} mA`;
  const E3 = '× 10^{−3}';
  const D = (d) => `D_{${d.name.slice(1)}}`;
  const sum = (a) => round(a.reduce((x, y) => x + y, 0), 2);

  /* ---------- diode ---------- */
  /** cases: [{ part: 'a'|'b', vcc, vd: [tung diode], r | each (mA qua moi diode dan) }]; loads = bo cuc cac tang */
  function diodes({ layout, kinds, cases, intro, asks, showV, points, minutes }) {
    const build = (vd) => { let i = 0; return layout.map((n) => Array.from({ length: n }, () => { const d = { name: `D${i + 1}`, vf: vd[i], kind: kinds[i], rev: false }; i += 1; return d; })); };
    const many = layout.length > 1;
    const taps = layout.map((_, k) => ({ node: k, name: many ? `O${layout.length - k}` : 'O' })).reverse();
    const solve = (c) => {
      const levels = build(c.vd);
      const st = DIODE_CALC.solve(levels, c.vcc, c.r || 1000);
      if (st.mode !== 'on') throw new Error('Trường hợp này phải dẫn');
      const s = st.sumV;
      const on = st.states[0].on;
      const all = levels.flat();
      const off = many ? [] : all.filter((d) => !on.includes(d.name));
      const why = many ? [] : [off.length
        ? `${all.filter((d) => on.includes(d.name)).map(D).join(', ')} có ngưỡng nhỏ nhất ${vn(s)} V nên dẫn trước và giữ V_{O} = ${vn(s)} V ⇒ ${off.map(D).join(', ')} không dẫn`
        : `${all.map(D).join(' và ')} cùng ngưỡng ${vn(s)} V ⇒ cùng dẫn, dòng chia đều`];
      const volts = taps.map((t) => `V_{${t.name}} = ${st.states.slice(t.node).map((x) => vn(x.v)).join(' + ')}${t.node < layout.length - 1 ? ` = ${vn(st.nodes[t.node])}` : ''} V`.replace(/([\d,]+ V)$/, (m) => ans(m)));
      const n = many ? 1 : on.length;
      const head = `Khi V_{CC} = ${vn(c.vcc)} V${c.say ? `, ${c.say}` : ''}`;
      const drop = many ? 'ΣV_{D}' : 'V_{O}';
      const first = many ? [`ΣV_{D} = ${st.states.map((x) => vn(x.v)).join(' + ')} = ${ans(`${vn(s)} V`)} &lt; V_{CC} ⇒ các diode đều dẫn`] : why;
      if (c.each) {
        const ir = n * c.each;
        const r = round(((c.vcc - s) / ir) * 1000, 2);
        return step(`${c.part}. ${head}`, c.pts, ...first,
          many ? `Mạch nối tiếp: I_{R} = I_{D} = ${mA(ir)}` : n > 1 ? `I_{R} = ${n} × ${c.each} = ${ans(mA(ir))}` : `I_{R} = I_{${on[0].replace('D', 'D')}} = ${ans(mA(ir))}`,
          `R = [[V_{CC} − ${drop}|I_{R}]] = [[${vn(c.vcc)} − ${vn(s)}|${ir} ${E3}]] ≈ ${vn(r)} Ω ⇒ chọn ${ans(`R = ${ohm(nearest(r))}`)}`, ...volts);
      }
      const ir = round(st.iR * 1000, 2);
      const cur = many ? [`Mạch nối tiếp: I_{D1} = I_{D2} = I_{D3} = I_{R} = ${ans(mA(ir))}`]
        : [`${all.filter((d) => on.includes(d.name)).map((d) => `I_{${d.name}}`).join(' = ')} = ${n > 1 ? `[[I_{R}|${n}]] = [[${vn(ir)}|${n}]] ≈ ` : 'I_{R} = '}${ans(mA(st.id[on[0]] * 1000))}`,
          ...(off.length ? [`${off.map((d) => `I_{${d.name}}`).join(' = ')} = ${ans('0')}`] : [])];
      return step(`${c.part}. ${head}`, c.pts, ...first,
        `I_{R} = [[V_{CC} − ${drop}|R]] = [[${vn(c.vcc)} − ${vn(s)}|${c.r}]] ≈ ${ans(mA(ir))}`, ...cur, ...volts);
    };
    const drawing = String(DIODE_SVG.draw({ levels: build(cases[0].vd), taps }));
    return {
      title: 'Tính toán phân cực cho diode', points, minutes, intro,
      figure: fig(showV ? drawing : drawing.replace(/<text[^>]*class="dd-val"[^>]*>[^<]*<\/text>/g, ''), many ? 'Ba diode mắc nối tiếp' : 'Các LED mắc song song'),
      asks, solution: cases.map(solve).join('\n'),
    };
  }

  /* ---------- BJT mot nguon ---------- */
  /** pts: diem tung buoc [DCLL, Q, V cac cuc, DCLL khi R_E = 0, Q, V cac cuc] */
  function bjtPoint({ pts = [0.4, 0.5, 0.3, 0.2, 0.35, 0.25], minutes = 13, ...p }) {
    const k = (r) => vn(r / 1000, 3);
    const one = (re, i) => {
      const max = round((p.vcc / (p.rc + re)) * 1000, 2);
      const ib = round(((p.vcc - 0.7) / (p.rb + (1 + p.beta) * re)) * 1000, 4);
      const ic = round(p.beta * ib, 2);
      const vce = round(p.vcc - (ic * (p.rc + re)) / 1000, 2);
      const q = BJT_CALC.qPoint({ ...p, re, vbb: p.vcc });
      if (q.mode !== 'active' || Math.abs(q.ic * 1000 - ic) > 0.02 || Math.abs(q.vce - vce) > 0.02) throw new Error(`BJT lệch: ${JSON.stringify(q)}`);
      const ve = round((ic * re) / 1000, 2);
      const vc = round(vce + ve, 2);
      const name = `Q_{${i}}`;
      return {
        max, ic, vce,
        line: [`V_{CE} = 0 ⇒ I_{Cmax} = ${re ? `[[V_{CC}|R_{C} + R_{E}]] = [[${p.vcc}|${p.rc} + ${re}]]` : `[[V_{CC}|R_{C}]] = [[${p.vcc}|${p.rc}]]`} = ${ans(mA(max))}`, `I_{C} = 0 ⇒ V_{CE} = V_{CC} = ${ans(`${p.vcc} V`)}`],
        q: [re ? `K2 vòng 1: I_{B} = [[V_{CC} − V_{BE}|R_{B} + (1 + β) · R_{E}]] = [[${p.vcc} − 0,7|${k(p.rb)} + ${1 + p.beta} × ${k(re)}]] = ${ans(`${vn(ib, 4)} mA`)}` : `K2 vòng 1: I_{B} = [[V_{CC} − V_{BE}|R_{B}]] = [[${p.vcc} − 0,7|${k(p.rb)}]] = ${ans(`${vn(ib, 4)} mA`)}`,
          `β · I_{B} = ${p.beta} × ${vn(ib, 4)} = ${mA(ic)} &lt; I_{Cmax} = ${mA(max)} ⇒ transistor khuếch đại, I_{C} = ${mA(ic)}`,
          `K2 vòng 2: V_{CE} = V_{CC} − I_{C} · ${re ? '(R_{C} + R_{E})' : 'R_{C}'} = ${p.vcc} − ${vn(ic)} × ${k(p.rc + re)} = ${vn(vce)} V`,
          `⇒ ${ans(`${name}(${mA(ic)}; ${vn(vce)} V)`)}`],
        v: [re ? `V_{E} = I_{E} · R_{E} ≈ I_{C} · R_{E} = ${vn(ic)} × ${k(re)} = ${ans(`${vn(ve)} V`)}` : `V_{E} = ${ans('0 V')} (cực E nối mass)`,
          `V_{B} = V_{BE} + V_{E} = 0,7 + ${vn(ve)} = ${ans(`${vn(0.7 + ve)} V`)}`, `V_{C} = V_{CE} + V_{E} = ${vn(vce)} + ${vn(ve)} = ${ans(`${vn(vc)} V`)}`],
      };
    };
    const a = one(p.re, 1);
    const b = one(0, 2);
    const g = (r, i, cap) => fig(BJT_SVG.loadLine(p.vcc, r.max, [{ vce: r.vce, icMa: r.ic, name: `Q${i}` }]), cap);
    return {
      title: 'Phân cực cho transistor BJT', points: sum(pts), minutes,
      intro: `Cho mạch phân cực cố định như hình: V_{CC} = ${p.vcc} V, R_{B} = ${ohm(p.rb)}, R_{C} = ${ohm(p.rc)}, R_{E} = ${ohm(p.re)}, β = ${p.beta}, V_{BE} = 0,7 V.`,
      figure: fig(BJT_SVG.bias({ two: false, re: true }), 'Mạch phân cực cố định dùng một nguồn'),
      asks: [['Vẽ đường tải tĩnh DCLL.', pts[0]], ['Xác định điểm làm việc Q trên đường tải tĩnh và tính các điện áp V_{E}, V_{B}, V_{C}.', sum(pts.slice(1, 3))],
        ['Cho R_{E} = 0. Vẽ lại đường tải tĩnh, xác định điểm làm việc Q và tính V_{E}, V_{B}, V_{C}.', sum(pts.slice(3))]],
      solution: [step('a. Đường tải tĩnh', pts[0], ...a.line), step('b. Điểm làm việc Q', pts[1], ...a.q), step('Điện áp tại các cực', pts[2], ...a.v), g(a, 1, 'Đường tải tĩnh DCLL khi có R_{E}'),
        step('c. Khi R_{E} = 0: đường tải tĩnh', pts[3], ...b.line), step('Điểm làm việc Q', pts[4], ...b.q), step('Điện áp tại các cực', pts[5], ...b.v), g(b, 2, 'Đường tải tĩnh DCLL khi R_{E} = 0')].join('\n'),
    };
  }
  /** pts: [tinh I_B, chon 3 dien tro], dung cho ca y a va b */
  function bjtDesign({ vcc, a, b, pts = [0.25, 0.75], minutes = 12 }) {
    const each = sum(pts);
    const ve = vcc / 10;
    const A = BJT_CALC.designActive({ vcc, ic: a.ic / 1000, vce: vcc / 2, beta: a.beta, ve });
    const B = BJT_CALC.designSat({ vcc, icmax: b.ic / 1000, beta: b.beta, k: b.k, ve });
    if (B.std.rb >= B.rb) throw new Error('R_B bão hoà phải nhỏ hơn giá trị tính');
    const pick = (n, r) => `⇒ chọn ${ans(`R_{${n}} = ${ohm(r)}`)}`;
    const ibA = vn(A.ib * 1000, 3), ibB = vn(B.ib * 1000, 2);
    return {
      title: 'Chọn điện trở phân cực cho transistor BJT', points: 2 * each, minutes,
      intro: `Cho mạch phân cực cố định như hình, V_{CC} = ${vcc} V. Chọn các điện trở R_{B}, R_{C}, R_{E} (giá trị chuẩn) để mạch phân cực:`,
      figure: fig(BJT_SVG.bias({ two: false, re: true }), 'Mạch phân cực cố định dùng một nguồn'),
      asks: [[`Ở chế độ khuếch đại có điểm làm việc Q(I_{C} = ${a.ic} mA; V_{CE} = V_{CC}/2), V_{E} = V_{CC}/10, β = ${a.beta}.`, each],
        [`Ở chế độ bão hoà có I_{Cmax} = ${b.ic} mA, V_{E} = V_{CC}/10, β = ${b.beta}, hệ số bão hoà sâu k = ${b.k}.`, each]],
      solution: [
        step('a. Chế độ khuếch đại', pts[0], `V_{E} = [[V_{CC}|10]] = ${vn(ve)} V, V_{CE} = [[V_{CC}|2]] = ${vn(vcc / 2)} V, V_{BE} = 0,7 V`, `I_{B} = [[I_{C}|β]] = [[${a.ic}|${a.beta}]] = ${ans(`${ibA} mA`)}`),
        step('Tính R_{E}, R_{C}, R_{B}', pts[1], `R_{E} = [[V_{E}|I_{E}]] ≈ [[V_{E}|I_{C}]] = [[${vn(ve)}|${a.ic} ${E3}]] = ${vn(A.re)} Ω ${pick('E', A.std.re)}`,
          `K2 vòng 2: R_{C} = [[V_{CC} − V_{CE} − V_{E}|I_{C}]] = [[${vcc} − ${vn(vcc / 2)} − ${vn(ve)}|${a.ic} ${E3}]] = ${vn(A.rc)} Ω ${pick('C', A.std.rc)}`,
          `K2 vòng 1: R_{B} = [[V_{CC} − V_{BE} − V_{E}|I_{B}]] = [[${vcc} − 0,7 − ${vn(ve)}|${ibA} ${E3}]] = ${ohm(A.rb)} ${pick('B', A.std.rb)}`),
        step('b. Chế độ bão hoà', pts[0], `V_{E} = ${vn(ve)} V, V_{CEsat} = 0,2 V, V_{BEsat} = 0,8 V`, `I_{B} = [[k · I_{Cmax}|β]] = [[${b.k} × ${b.ic}|${b.beta}]] ≈ ${ans(`${ibB} mA`)}`),
        step('Tính R_{E}, R_{C}, R_{B}', pts[1], `R_{E} = [[V_{E}|I_{Cmax}]] = [[${vn(ve)}|${b.ic} ${E3}]] = ${vn(B.re)} Ω ${pick('E', B.std.re)}`,
          `K2 vòng 2: R_{C} = [[V_{CC} − V_{CEsat} − V_{E}|I_{Cmax}]] = [[${vcc} − 0,2 − ${vn(ve)}|${b.ic} ${E3}]] = ${vn(B.rc)} Ω ${pick('C', B.std.rc)}`,
          `K2 vòng 1: R_{B} = [[V_{CC} − V_{BEsat} − V_{E}|I_{B}]] = [[${vcc} − 0,8 − ${vn(ve)}|${ibB} ${E3}]] ≈ ${ohm(B.rb)} ${pick('B', B.std.rb)} (nhỏ hơn giá trị tính để chắc chắn bão hoà)`),
      ].join('\n'),
    };
  }

  /* ---------- opamp ---------- */
  const inp = (i) => (i.sin !== undefined ? `${vn(i.sin)} sin 100πt (mV)` : `${vn(i.dc)} mV`);
  function opamp({ r, vcc, cases, minutes }) {
    const p = { r1: r[0], r2: r[1], r3: r[4], r4: r[5], rp: r[2], rs: r[3], vcc };
    const g = OPAMP_CALC.compare(p, { dc: 0 }, { dc: 0 });
    const val = (v, ac) => (ac ? `${vn(v)} sin 100πt (V)` : `${vn(v)} V`);
    const out = (n, gain, i, v) => {
      const ac = i.sin !== undefined; const x = i.sin ?? i.dc; const q = vn(x) + (ac ? ' sin 100πt' : '');
      return `V_{O${n}} = A_{v${n}} · V_{in${n}} = ${vn(gain)} × ${x < 0 ? `(${q})` : q} = ${vn(gain * x)}${ac ? ' sin 100πt (mV)' : ' mV'} = ${ans(val(v, ac))}`;
    };
    const rail = (s) => ans(`V_{O3} = ${s > 0 ? `+V_{CC} = +${vcc} V` : `−V_{CC} = −${vcc} V`}`);
    const cmp = (s) => (s > 0 ? 'V_{+} &gt; V_{−} ⇒ bão hoà dương' : 'V_{+} &lt; V_{−} ⇒ bão hoà âm');
    const sol = cases.map(({ in1, in2, pts }, k) => {
      const c = OPAMP_CALC.compare(p, in1, in2);
      const why = c.mode === 'pulse'
        ? [`Đỉnh V_{O${c.ac}} = ${vn(Math.abs(c.ac === 1 ? c.o1 : c.o2))} V &gt; ${vn(Math.abs(c.ac === 1 ? c.o2 : c.o1))} V nên hai đường cắt nhau tại t_{1}, t_{2}, t_{3}, t_{4}`,
          ...['Từ 0 đến t_{1}', 'Từ t_{1} đến t_{2}', 'Từ t_{2} đến t_{3}', 'Từ t_{3} đến t_{4}'].map((t, i) => { const s = i % 2 ? -c.first : c.first; return `${t}: ${cmp(s)} ⇒ ${rail(s)}`; })]
        : c.ac ? [`Đỉnh V_{O1} = ${vn(Math.abs(c.o1))} V &lt; ${vn(Math.abs(c.o2))} V nên hai đường không cắt nhau`, `${cmp(c.first).replace(' ⇒', ' suốt chu kỳ ⇒')} ⇒ ${rail(c.first)}`]
          : [`V_{+} = ${vn(c.o1)} V, V_{−} = ${vn(c.o2)} V: ${cmp(c.first)} ⇒ ${rail(c.first)}`];
      return `${step(`${'abc'[k]}. V_{in1} = ${inp(in1)}, V_{in2} = ${inp(in2)}`, pts, out(1, c.a1, in1, c.o1), out(2, c.a2, in2, c.o2), ...why)}\n${fig(OPAMP_SVG.waveCmp(c, vcc), 'V_{O1}, V_{O2}, V_{O3} vẽ chung một hệ trục')}`;
    });
    return {
      title: 'Opamp khuếch đại rồi so sánh', points: 2, minutes,
      intro: `Cho mạch như hình, opamp lý tưởng. Nguồn cấp (+V_{CC}; −V_{CC}) = (+${vcc} V; −${vcc} V). Tính V_{O1}, V_{O2}, V_{O3} và vẽ dạng sóng ngõ ra trong các trường hợp sau:`,
      figure: fig(OPAMP_SVG.comparator(p), 'Opamp 1 và opamp 2 khuếch đại, opamp 3 so sánh'),
      asks: cases.map(({ in1, in2, pts }, k) => [`V_{in1} = ${inp(in1)}, V_{in2} = ${inp(in2)}.`, round(pts + (k ? 0 : 0.4), 2)]),
      solution: [step('Hệ số khuếch đại', 0.4, `Opamp 1 khuếch đại đảo: A_{v1} = −[[R_{2}|R_{1}]] = −[[${vn(p.r2)}|${vn(p.r1)}]] = ${ans(vn(g.a1))}`,
        `Opamp 2 khuếch đại không đảo: A_{v2} = 1 + [[R_{6}|R_{5}]] = 1 + [[${vn(p.r4)}|${vn(p.r3)}]] = ${ans(vn(g.a2))}`, 'Opamp 3 so sánh: V_{+} = V_{O1}, V_{−} = V_{O2}'), ...sol].join('\n'),
    };
  }
  return { diodes, bjtPoint, bjtDesign, opamp };
}
