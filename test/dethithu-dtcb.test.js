import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { capValue, decodeBands, farad, ohm, smdValue } from '../scripts/dethithu-dtcb-parts.mjs';

const html = readFileSync(new URL('../dethithudientucoban.html', import.meta.url), 'utf8');
const sections = html.split('<section class="ss-list dt-exam"').slice(1);
const sum = (s) => [...s.matchAll(/class="dt-pt">\(([\d,]+) đ\)/g)].reduce((a, m) => a + Number(m[1].replace(',', '.')), 0);

test('reads resistor bands, SMD and capacitor codes', () => {
  assert.deepEqual(decodeBands(['Đỏ', 'Đỏ', 'Cam', 'Vàng kim']), { digits: 22, e: 3, r: 22000, tol: 5 });
  assert.equal(decodeBands(['Cam', 'Cam', 'Đen', 'Cam', 'Nâu']).r, 330000);
  assert.throws(() => decodeBands(['Hồng', 'Đỏ', 'Cam', 'Bạc']));
  assert.deepEqual(['153', '2202', '6R8', '820'].map((c) => ohm(smdValue(c))), ['15 kΩ', '22 kΩ', '6,8 Ω', '82 Ω']);
  assert.deepEqual(['M33', '5K6', '82K', '1001'].map((c) => smdValue(c)), [330000, 5600, 82000, 1000]);
  assert.equal(ohm(decodeBands(['Vàng', 'Tím', 'Vàng kim', 'Vàng kim']).r), '4,7 Ω');
  assert.equal(ohm(decodeBands(['Xám', 'Đỏ', 'Bạc', 'Vàng kim']).r), '0,82 Ω');
  assert.equal(farad(capValue('33J')), '33 pF');
  assert.deepEqual(['104K', '335M', '331J'].map((c) => farad(capValue(c))), ['100 nF', '3,3 µF', '330 pF']);
});

test('7 exams, 7 essay questions in 1-5 and 6 in 6-7, no multiple choice', () => {
  assert.deepEqual(sections.map((s) => s.match(/<article/g).length), [7, 7, 7, 7, 7, 6, 6]);
  assert.doesNotMatch(html, /trắc nghiệm|data-q|dt-mc/i);
});

test('points add up to 10 in both asks and rubric of every exam', () => {
  for (const s of sections) {
    const rubric = sum([...s.matchAll(/<details[\s\S]*?<\/details>/g)].map((m) => m[0]).join(''));
    assert.ok(Math.abs(rubric - 10) < 1e-6, `thang điểm ${rubric}`);
    assert.ok(Math.abs(sum(s) - rubric - 10) < 1e-6, `đề ${sum(s) - rubric}`);
  }
});

test('page has no leftover markup or broken numbers', () => {
  assert.doesNotMatch(html, /_\{|\^\{|\[\[|NaN|undefined|Infinity/);
});
