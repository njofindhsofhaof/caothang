import { redis, keys } from './_lib/redis.js';
import { timingSafeEqual } from 'node:crypto';
import { send, handler, clientIp } from './_lib/http.js';
import { audit } from './_lib/audit.js';
import { mailer, fromAddress, siteUrl } from './_lib/mailer.js';
import {
  COURSES, isCourse, isEmail, isCodeShape, normalizeCode, generateCode, hashCode, makeRecord, parseImport, buildOntapEmail,
  contentKey, UNLOCK_MAX_FAILS, UNLOCK_LOCK_S,
} from './_lib/ontap.js';

// Gộp 1 function (gói Hobby tối đa 12 function):
//   POST ?op=unlock {course, code}         → học viên mở bài (không cần PIN)
// Quản lý mã ôn tập (cần PIN admin riêng ONTAP_ADMIN_PIN, khác PIN điểm danh):
//   GET                                   → danh sách mã đã cấp (chỉ có bản băm + ghi chú, không có mã gốc)
//   POST {action:'issue', email, courses} → tạo 1 mã mỗi bài, lưu Redis, gửi email cho người mua
//   POST {action:'import', course, text}  → nhập mã có sẵn (mỗi dòng 1 mã, sau # là ghi chú)
//   DELETE {id}                           → thu hồi mã

// Kiểm tra mã ôn tập; đúng thì trả khoá nội dung để trang tự giải mã bài.
// IP nhập sai UNLOCK_MAX_FAILS lần bị khoá UNLOCK_LOCK_S giây (kể cả nhập đúng) để chống dò mã.
export async function unlockCode({ course, code, ip }, db = redis(), secret = process.env.ONTAP_KEY, now = Date.now()) {
  if (!isCourse(course)) return { status: 400, body: { ok: false, message: 'Bài không hợp lệ.' } };
  const failKey = keys.rate(`ontapfail:${ip}`);
  if ((Number(await db.get(failKey)) || 0) >= UNLOCK_MAX_FAILS) {
    return { status: 429, body: { ok: false, message: 'Nhập sai quá nhiều lần. Đợi 15 phút rồi thử lại.' } };
  }
  const norm = normalizeCode(code);
  const rec = isCodeShape(norm) ? await db.hget(keys.ontapCodes, hashCode(norm)) : null;
  if (!rec || rec.course !== course) {
    const n = await db.incr(failKey);
    if (n === 1) await db.expire(failKey, UNLOCK_LOCK_S);
    return { status: 401, body: { ok: false, message: 'Mã không đúng, kiểm tra lại.' } };
  }
  // Ghi lần mở để giáo viên biết người mua đã nhận mã và vào học; lỗi ghi không chặn việc mở bài.
  try {
    await db.hset(keys.ontapCodes, { [hashCode(norm)]: { ...rec, lastUsedAt: now, uses: (Number(rec.uses) || 0) + 1 } });
  } catch (err) {
    console.error('[ontap] ghi lần mở lỗi:', err.message);
  }
  return { status: 200, body: { ok: true, key: contentKey(secret, course).toString('base64') } };
}

// PIN admin trang /ontap-admin: biến ONTAP_ADMIN_PIN trên Vercel, gửi trong header x-ontap-pin.
// IP sai ADMIN_MAX_FAILS lần bị khoá ADMIN_LOCK_S giây (kể cả nhập đúng). Chưa đặt biến thì không ai vào được.
const ADMIN_MAX_FAILS = 8;
const ADMIN_LOCK_S = 15 * 60;

export async function ontapAdminGate(req, db = redis(), pin = process.env.ONTAP_ADMIN_PIN) {
  const failKey = keys.rate(`ontapadminfail:${clientIp(req)}`);
  if ((Number(await db.get(failKey)) || 0) >= ADMIN_MAX_FAILS) {
    return { status: 429, message: 'Nhập sai PIN quá nhiều lần. Đợi 15 phút rồi thử lại.' };
  }
  const given = req.headers?.['x-ontap-pin'];
  const a = Buffer.from(String(pin ?? ''));
  const b = Buffer.from(typeof given === 'string' ? given : '');
  if (pin && a.length === b.length && timingSafeEqual(a, b)) return null;
  const n = await db.incr(failKey);
  if (n === 1) await db.expire(failKey, ADMIN_LOCK_S);
  return { status: 401, message: pin ? 'Sai mã PIN admin.' : 'Chưa đặt ONTAP_ADMIN_PIN trên Vercel.' };
}

export async function issueCodes({ email, courses }, db = redis(), now = Date.now()) {
  const list = [...new Set(Array.isArray(courses) ? courses : [])];
  if (!isEmail(email)) return { error: 'Email người mua không hợp lệ.' };
  if (!list.length || !list.every(isCourse)) return { error: 'Chọn ít nhất 1 bài ôn tập.' };
  const items = [];
  for (const course of list) {
    let code;
    // 31^10 tổ hợp nên gần như không trùng; vẫn kiểm tra cho chắc.
    do code = generateCode();
    while (await db.hget(keys.ontapCodes, hashCode(code)));
    await db.hset(keys.ontapCodes, { [hashCode(code)]: makeRecord(course, email, now) });
    items.push({ course, code });
  }
  return { items };
}

export async function importCodes({ course, text }, db = redis(), now = Date.now()) {
  if (!isCourse(course)) return { error: 'Chọn bài ôn tập.' };
  const { rows, bad } = parseImport(text);
  if (!rows.length) return { error: 'Không thấy mã hợp lệ nào (mã từ 8 ký tự chữ/số).' };
  const fields = Object.fromEntries(rows.map((r) => [hashCode(r.code), makeRecord(course, r.note, now)]));
  await db.hset(keys.ontapCodes, fields);
  return { added: rows.length, bad };
}

export async function listCodes(db = redis()) {
  const all = (await db.hgetall(keys.ontapCodes)) ?? {};
  return Object.entries(all)
    .map(([id, r]) => ({ id, ...r }))
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

async function sendCodesEmail(email, items) {
  const mail = buildOntapEmail(items, siteUrl());
  await mailer().sendMail({ from: fromAddress(), to: email, ...mail });
}

async function handlePost(req, res) {
  const body = req.body ?? {};
  if (body.action === 'import') {
    const r = await importCodes(body);
    if (r.error) return send(res, 400, { ok: false, message: r.error });
    await audit(req, { action: 'ontapImport', course: body.course, count: r.added });
    return send(res, 200, { ok: true, ...r });
  }
  if (body.action !== 'issue') return send(res, 400, { ok: false, message: 'Thao tác không hợp lệ.' });
  const r = await issueCodes(body);
  if (r.error) return send(res, 400, { ok: false, message: r.error });
  await audit(req, { action: 'ontapIssue', email: body.email, courses: r.items.map((i) => i.course) });
  try {
    await sendCodesEmail(body.email, r.items);
  } catch (err) {
    console.error('[ontap] gửi email lỗi:', err.message);
    return send(res, 200, { ok: true, items: r.items, mailed: false, message: 'Đã tạo mã nhưng gửi email lỗi. Gửi mã cho người mua bằng cách khác.' });
  }
  send(res, 200, { ok: true, items: r.items, mailed: true });
}

export default handler(async (req, res) => {
  if (req.query?.op === 'unlock') {
    if (req.method !== 'POST') return send(res, 405, { ok: false, message: 'Method not allowed' });
    const { course, code } = req.body ?? {};
    const { status, body } = await unlockCode({ course, code, ip: clientIp(req) });
    return send(res, status, body);
  }
  const denied = await ontapAdminGate(req);
  if (denied) return send(res, denied.status, { ok: false, message: denied.message });
  if (req.method === 'GET') return send(res, 200, { ok: true, courses: COURSES, codes: await listCodes() });
  if (req.method === 'POST') return handlePost(req, res);
  if (req.method === 'DELETE') {
    const id = String(req.body?.id ?? '');
    if (!/^[0-9a-f]{64}$/.test(id)) return send(res, 400, { ok: false, message: 'Mã không hợp lệ.' });
    const removed = await redis().hdel(keys.ontapCodes, id);
    await audit(req, { action: 'ontapRevoke', id: id.slice(0, 12) });
    return send(res, 200, { ok: true, removed });
  }
  send(res, 405, { ok: false, message: 'Method not allowed' });
});
