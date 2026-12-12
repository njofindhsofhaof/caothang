// Trực nhật: mỗi ngày học lý thuyết có 2 bạn trực, đi ngược từ cuối danh sách lớp lên đầu rồi quay vòng.
// Ngày học lý thuyết = ngày có buổi điểm danh của một môn lý thuyết (tuần thực hành không có buổi nào).
import { redis, keys } from './redis.js';
import { getRoster, listSessions } from './store.js';
import { normalizeMssv } from './checkin-rules.js';
import { nameKey } from './alias.js';
import { vnDate } from './http.js';
import '../../assets/subjects.js'; // đặt globalThis.DDSubjects

export const PER_DAY = 2;
const DAY_MS = 86_400_000;
const HOMEROOM = 'Sinh hoạt chủ nhiệm';
const PRACTICE_RE = /thực hành|thuc hanh/i;

// Các bạn không xếp trực: băm hai chữ cuối của họ tên (repo công khai nên không ghi tên thật).
const SKIPPED = new Set(['a3a42b17d7853a66']);

const { SUBJECTS, subjectName } = globalThis.DDSubjects;
const fullName = (s) => `${s.ho ?? ''} ${s.ten ?? ''}`.trim();
const tailKey = (s) => nameKey(fullName(s).split(/\s+/).slice(-2).join(' '));
const idOf = (s) => normalizeMssv(s.mssv);

export const isTheory = (session) => {
  const name = subjectName(session);
  return name !== HOMEROOM && SUBJECTS.includes(name) && !PRACTICE_RE.test(session.label ?? '');
};

/**
 * Hai bạn trực kế tiếp, tiếp sau lượt gần nhất `last`.
 * Bạn trực lượt trước đã bị xoá khỏi lớp thì tiếp từ vị trí (STT) cũ của bạn đó.
 * @param {{mssv: string, stt: number, ho: string, ten: string}[]} roster theo thứ tự danh sách lớp
 * @param {{mssv: string, stt: number}[] | null} last
 */
export function nextDuty(roster, last, skipped = SKIPPED) {
  const order = roster.map((s, i) => ({ s, i })).filter(({ s }) => !skipped.has(tailKey(s))).reverse();
  if (!order.length) return [];
  const prev = last?.at(-1);
  let start = 0;
  if (prev) {
    const at = roster.findIndex((s) => idOf(s) === prev.mssv);
    const before = at >= 0 ? at : prev.stt - 1;
    start = Math.max(0, order.findIndex(({ i }) => i < before)); // hết danh sách (-1) thì quay lại cuối
  }
  return Array.from({ length: Math.min(PER_DAY, order.length) }, (_, k) => order[(start + k) % order.length])
    .map(({ s, i }) => ({ mssv: idOf(s), stt: i + 1 }));
}

/** Lượt trực gần nhất trước ngày `date` trong bảng { 'YYYY-MM-DD': [...] }. */
export function lastBefore(table, date) {
  const prev = Object.keys(table).filter((d) => d < date).sort().at(-1);
  return prev ? table[prev] : null;
}

/**
 * Trực nhật hôm nay cho một MSSV trong lớp; null nếu hôm nay không học lý thuyết hoặc MSSV không thuộc lớp.
 * Lượt chỉ được ghi lại khi đã có bạn điểm danh, để buổi đặt lịch mà lớp nghỉ không làm mất lượt.
 */
export async function loadDuty(mssv, now, db = redis()) {
  const today = vnDate(now);
  const from = Date.parse(`${today}T00:00:00+07:00`);
  const [roster, sessions] = await Promise.all([getRoster(), listSessions(from, from + DAY_MS - 1)]);
  const me = normalizeMssv(mssv);
  const theory = sessions.filter(isTheory);
  if (!theory.length || !roster.some((s) => idOf(s) === me)) return null;

  const table = (await db.hgetall(keys.duty)) ?? {};
  let picks = table[today];
  if (!picks) {
    picks = nextDuty(roster, lastBefore(table, today));
    const counts = await Promise.all(theory.map((s) => db.hlen(keys.att(s.id))));
    if (picks.length && counts.some((n) => n > 0)) await db.hsetnx(keys.duty, today, picks);
  }
  const byId = new Map(roster.map((s) => [idOf(s), s]));
  const names = picks.filter((p) => byId.has(String(p.mssv)))
    .map((p) => ({ name: fullName(byId.get(String(p.mssv))), me: String(p.mssv) === me }));
  return names.length ? { date: today, names } : null;
}
