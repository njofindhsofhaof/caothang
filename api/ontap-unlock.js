import { redis, keys } from './_lib/redis.js';
import { send, handler, clientIp } from './_lib/http.js';
import { isCourse, isCodeShape, normalizeCode, hashCode, contentKey, UNLOCK_MAX_FAILS, UNLOCK_LOCK_S } from './_lib/ontap.js';

// Kiểm tra mã ôn tập; đúng thì trả khoá nội dung để trang tự giải mã bài.
// IP nhập sai UNLOCK_MAX_FAILS lần bị khoá UNLOCK_LOCK_S giây (kể cả nhập đúng) để chống dò mã.
export async function unlockCode({ course, code, ip }, db = redis(), secret = process.env.ONTAP_KEY) {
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
  return { status: 200, body: { ok: true, key: contentKey(secret, course).toString('base64') } };
}

export default handler(async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false, message: 'Method not allowed' });
  const { course, code } = req.body ?? {};
  const { status, body } = await unlockCode({ course, code, ip: clientIp(req) });
  send(res, status, body);
});
