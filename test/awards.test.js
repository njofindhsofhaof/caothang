import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../assets/awards.js';

const { AWARDS, awardOf, congratsText } = globalThis.CTAwards;
const nov = AWARDS.find((a) => a.month === '2026-11');
const html = readFileSync(new URL('../tongket-thang11.html', import.meta.url), 'utf8');

test('November has the agreed ranks 1-3 and nobody appears twice', () => {
  assert.deepEqual(nov.ranks.map((r) => [r.rank, r.onTime, r.names.length]), [[1, 16, 26], [2, 15, 26], [3, 14, 17]]);
  const names = nov.ranks.flatMap((r) => r.names);
  assert.equal(new Set(names).size, names.length);
});

test('awardOf finds the rank of a winner and returns null for others', () => {
  const [first, second, third] = nov.ranks;
  const now = Date.parse('2026-12-13T00:00:00+07:00');
  assert.equal(awardOf(first.names[0], now).rank, 1);
  assert.equal(awardOf(second.names[0], now).rank, 2);
  assert.equal(awardOf(third.names[0], now).rank, 3);
  for (const alias of ['Không Có Ai', '', null, undefined]) assert.equal(awardOf(alias, now), null);
});

test('congratulations stop after the last display day', () => {
  const name = nov.ranks[0].names[0];
  assert.ok(awardOf(name, Date.parse(`${nov.showUntil}T23:00:00+07:00`)));
  assert.equal(awardOf(name, Date.parse(`${nov.showUntil}T23:59:59+07:00`) + 2000), null);
});

test('congratulation text names the rank and the on-time count', () => {
  const a = awardOf(nov.ranks[1].names[0], Date.parse('2026-12-13T00:00:00+07:00'));
  assert.match(congratsText(a), /hạng 2/);
  assert.match(congratsText(a), /15\/16 buổi/);
  assert.equal(a.href, '/tongket-thang11');
});

test('recap page lists exactly the winners in awards.js', () => {
  for (const r of nov.ranks) {
    const block = html.match(new RegExp(`data-rank="${r.rank}"[\\s\\S]*?</section>`))[0];
    const listed = [...block.matchAll(/<li data-alias="([^"]+)">/g)].map((m) => m[1]);
    assert.deepEqual(listed, [...r.names]);
  }
});
