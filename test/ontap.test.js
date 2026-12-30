import { test } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto as crypto } from 'node:crypto';
import { generateCode, hashCode, parseImport, contentKey, buildOntapEmail, CODE_ALPHABET, CODE_LENGTH, UNLOCK_MAX_FAILS } from '../api/_lib/ontap.js';
import { unlockCode, issueCodes, importCodes, listCodes, ontapAdminGate } from '../api/ontap.js';

const SECRET = 'test-ontap-secret';

function fakeDb() {
  const kv = new Map();
  const hashes = new Map();
  const h = (k) => hashes.get(k) ?? hashes.set(k, new Map()).get(k);
  return {
    get: async (k) => kv.get(k) ?? null,
    incr: async (k) => { kv.set(k, (kv.get(k) ?? 0) + 1); return kv.get(k); },
    expire: async () => 1,
    hget: async (k, f) => h(k).get(f) ?? null,
    hset: async (k, obj) => { Object.entries(obj).forEach(([f, v]) => h(k).set(f, v)); return Object.keys(obj).length; },
    hgetall: async (k) => (h(k).size ? Object.fromEntries(h(k)) : null),
    hdel: async (k, f) => Number(h(k).delete(f)),
  };
}

test('generated codes use the unambiguous alphabet', () => {
  for (let i = 0; i < 50; i += 1) {
    const c = generateCode();
    assert.equal(c.length, CODE_LENGTH);
    assert.ok([...c].every((ch) => CODE_ALPHABET.includes(ch)), c);
  }
});

test('hashCode ignores case and surrounding spaces', () => {
  assert.equal(hashCode('  AbCd2345Ef '), hashCode('abcd2345ef'));
});

test('parseImport reads "code  # note" lines and reports bad ones', () => {
  const { rows, bad } = parseImport('abcd2345ef  # ban A\n\nshort\nXYZW98765K\n');
  assert.deepEqual(rows, [{ code: 'abcd2345ef', note: 'ban A' }, { code: 'xyzw98765k', note: '' }]);
  assert.deepEqual(bad, ['short']);
});

test('issued code unlocks only its own course', async () => {
  const db = fakeDb();
  const { items } = await issueCodes({ email: 'buyer@example.edu.vn', courses: ['dld', 'ltm'] }, db);
  assert.equal(items.length, 2);
  const dld = items.find((i) => i.course === 'dld').code;
  const ok = await unlockCode({ course: 'dld', code: dld.toUpperCase(), ip: '1.1.1.1' }, db, SECRET);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.key, contentKey(SECRET, 'dld').toString('base64'));
  assert.equal((await unlockCode({ course: 'ltm', code: dld, ip: '1.1.1.1' }, db, SECRET)).status, 401);
});

test('Điện tử cơ bản code unlocks only dtcb and the email links to its page', async () => {
  const db = fakeDb();
  const { items } = await issueCodes({ email: 'buyer@example.edu.vn', courses: ['dtcb'] }, db);
  const ok = await unlockCode({ course: 'dtcb', code: items[0].code, ip: '1.1.1.1' }, db, SECRET);
  assert.equal(ok.body.key, contentKey(SECRET, 'dtcb').toString('base64'));
  assert.equal((await unlockCode({ course: 'dld', code: items[0].code, ip: '1.1.1.1' }, db, SECRET)).status, 401);
  const mail = buildOntapEmail(items, 'https://example.test');
  assert.match(mail.html, /https:\/\/example\.test\/dientucoban-ontap/);
  assert.doesNotMatch(mail.subject + mail.html + mail.text, /DLD|LTM/);
});

test('issueCodes rejects bad email or course', async () => {
  assert.ok((await issueCodes({ email: 'nope', courses: ['dld'] }, fakeDb())).error);
  assert.ok((await issueCodes({ email: 'a@b.vn', courses: ['xyz'] }, fakeDb())).error);
  assert.ok((await issueCodes({ email: 'a@b.vn', courses: [] }, fakeDb())).error);
});

test('locks an IP after too many wrong codes, even if the next one is right', async () => {
  const db = fakeDb();
  await importCodes({ course: 'ltm', text: 'abcd2345ef # x' }, db);
  for (let i = 0; i < UNLOCK_MAX_FAILS; i += 1) {
    assert.equal((await unlockCode({ course: 'ltm', code: 'wrong' + i + 'aaaa', ip: '9.9.9.9' }, db, SECRET)).status, 401);
  }
  assert.equal((await unlockCode({ course: 'ltm', code: 'abcd2345ef', ip: '9.9.9.9' }, db, SECRET)).status, 429);
  assert.equal((await unlockCode({ course: 'ltm', code: 'abcd2345ef', ip: '8.8.8.8' }, db, SECRET)).status, 200);
});

test('revoked code stops working and list hides the raw code', async () => {
  const db = fakeDb();
  await importCodes({ course: 'dld', text: 'abcd2345ef # buyer' }, db);
  const [row] = await listCodes(db);
  assert.equal(row.note, 'buyer');
  assert.ok(!JSON.stringify(row).includes('abcd2345ef'));
  await db.hdel('ontap:codes', row.id);
  assert.equal((await unlockCode({ course: 'dld', code: 'abcd2345ef', ip: '1.1.1.1' }, db, SECRET)).status, 401);
});

test('content key returned by the API decrypts what the build encrypted', async () => {
  const raw = contentKey(SECRET, 'ltm');
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode('<h2>Bài ôn</h2>'));
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, k, ct);
  assert.equal(new TextDecoder().decode(pt), '<h2>Bài ôn</h2>');
  assert.notDeepEqual(contentKey(SECRET, 'dld'), raw);
});

test('email lists each course link and code', () => {
  const mail = buildOntapEmail([{ course: 'dld', code: 'abcd2345ef' }, { course: 'ltm', code: 'xyzw98765k' }], 'https://example.test');
  assert.match(mail.html, /https:\/\/example\.test\/doluongdien-ontap/);
  assert.match(mail.html, /xyzw98765k/);
  assert.match(mail.text, /Mã truy cập: abcd2345ef/);
  assert.match(mail.text, /Thân mến$/);
});

test('successful unlock records last open time and count', async () => {
  const db = fakeDb();
  await importCodes({ course: 'dld', text: 'abcd2345ef # buyer' }, db);
  assert.equal((await listCodes(db))[0].lastUsedAt, undefined);
  await unlockCode({ course: 'dld', code: 'abcd2345ef', ip: '1.1.1.1' }, db, SECRET, 1000);
  await unlockCode({ course: 'dld', code: 'abcd2345ef', ip: '1.1.1.1' }, db, SECRET, 2000);
  await unlockCode({ course: 'dld', code: 'wrongcode1', ip: '1.1.1.1' }, db, SECRET, 3000);
  const [row] = await listCodes(db);
  assert.equal(row.lastUsedAt, 2000);
  assert.equal(row.uses, 2);
  assert.equal(row.note, 'buyer');
});

test('admin gate uses its own PIN, not the teacher PIN, and locks after 8 misses', async () => {
  const db = fakeDb();
  const req = (pin, ip = '2.2.2.2') => ({ headers: { 'x-ontap-pin': pin, 'x-teacher-pin': 'teacher', 'x-forwarded-for': ip }, socket: {} });
  assert.equal(await ontapAdminGate(req('admin-pin-1'), db, 'admin-pin-1'), null);
  assert.equal((await ontapAdminGate(req('teacher'), db, 'admin-pin-1')).status, 401);
  assert.equal((await ontapAdminGate(req('anything'), fakeDb(), undefined)).status, 401);
  for (let i = 0; i < 7; i += 1) await ontapAdminGate(req('x' + i), db, 'admin-pin-1');
  assert.equal((await ontapAdminGate(req('admin-pin-1'), db, 'admin-pin-1')).status, 429);
  assert.equal(await ontapAdminGate(req('admin-pin-1', '3.3.3.3'), db, 'admin-pin-1'), null);
});
