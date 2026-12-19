import { redis, keys } from './_lib/redis.js';
import { teacherGate } from './_lib/store.js';
import { send, handler } from './_lib/http.js';
import { audit } from './_lib/audit.js';
import { mailer, fromAddress, siteUrl } from './_lib/mailer.js';
import { COURSES, isCourse, isEmail, generateCode, hashCode, makeRecord, parseImport, buildOntapEmail } from './_lib/ontap.js';

// Quản lý mã ôn tập (cần PIN giáo viên):
//   GET                                   → danh sách mã đã cấp (chỉ có bản băm + ghi chú, không có mã gốc)
//   POST {action:'issue', email, courses} → tạo 1 mã mỗi bài, lưu Redis, gửi email cho người mua
//   POST {action:'import', course, text}  → nhập mã có sẵn (mỗi dòng 1 mã, sau # là ghi chú)
//   DELETE {id}                           → thu hồi mã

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
  const denied = await teacherGate(req);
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
