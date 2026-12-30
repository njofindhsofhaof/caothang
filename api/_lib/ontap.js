import { createHash, createHmac, randomBytes } from 'node:crypto';
import { escapeHtml, shell } from './subscribe.js';

// Bài ôn tập có khoá: nội dung trong trang .html được mã hoá AES-GCM bằng "khoá nội dung" của từng bài.
// Khoá nội dung = HMAC(ONTAP_KEY, bài) nên máy build (caothang-private) và API tính ra cùng một khoá.
// Mã truy cập lưu trên Redis (băm SHA-256): thêm / thu hồi mã không cần build hay deploy lại.

export const COURSES = {
  dld: { icon: '📘', title: 'Ôn tập công thức Đo lường điện', path: '/doluongdien-ontap' },
  ltm: { icon: '📗', title: 'Ôn tập công thức Lý thuyết mạch', path: '/lythuyetmach-ontap' },
  dtcb: { icon: '📙', title: 'Ôn tập Điện tử cơ bản', path: '/dientucoban-ontap' },
};

export const CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'; // bỏ i, l, o, 0, 1 cho khỏi nhầm
export const CODE_LENGTH = 10;
export const UNLOCK_MAX_FAILS = 10;
export const UNLOCK_LOCK_S = 15 * 60;
export const MAX_IMPORT = 200;
const NOTE_MAX = 120;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_RE = /^[a-z0-9]{8,32}$/;

export const isCourse = (c) => typeof c === 'string' && Object.hasOwn(COURSES, c);
export const isEmail = (s) => typeof s === 'string' && s.length <= 254 && EMAIL_RE.test(s);
export const normalizeCode = (s) => String(s ?? '').trim().toLowerCase();
export const isCodeShape = (s) => CODE_RE.test(s);
export const hashCode = (code) => createHash('sha256').update(normalizeCode(code)).digest('hex');
const cleanNote = (s) => String(s ?? '').replace(/[\r\n#]/g, ' ').trim().slice(0, NOTE_MAX);

export function generateCode(rand = randomBytes) {
  let code = '';
  for (const b of rand(CODE_LENGTH)) code += CODE_ALPHABET[b % CODE_ALPHABET.length];
  return code;
}

export function contentKey(secret, course) {
  if (!secret) throw new Error('Thiếu biến môi trường ONTAP_KEY.');
  return createHmac('sha256', secret).update(`ontap-content:${course}`).digest();
}

// Dán nội dung file mã cũ: mỗi dòng 1 mã, sau dấu # là ghi chú.
export function parseImport(text) {
  const rows = [];
  const bad = [];
  for (const line of String(text ?? '').split('\n')) {
    const [rawCode, ...rest] = line.split('#');
    const code = normalizeCode(rawCode);
    if (!code) continue;
    if (isCodeShape(code)) rows.push({ code, note: cleanNote(rest.join(' ')) });
    else bad.push(code.slice(0, 20));
  }
  return { rows: rows.slice(0, MAX_IMPORT), bad };
}

export const makeRecord = (course, note, now = Date.now()) => ({ course, note: cleanNote(note), createdAt: now });

const para = (html, margin = '0 0 8px') => `<p style="font-size:14px;line-height:1.6;margin:${margin}">${html}</p>`;

function courseBlock(c) {
  return `<div style="border-top:1px solid #D2DADE;padding:14px 0">
<p style="margin:0 0 6px;font-size:17px;font-weight:bold">${c.icon} ${escapeHtml(c.title)}</p>
<p style="margin:0 0 4px;font-size:14px">Link: <a href="${escapeHtml(c.url)}" style="color:#2F6690">${escapeHtml(c.url)}</a></p>
<p style="margin:0;font-size:14px">Mã truy cập: <span style="font-family:Consolas,Menlo,monospace;font-size:17px;font-weight:bold;letter-spacing:.06em;background:#EDF0F0;border:1px solid #D2DADE;border-radius:6px;padding:3px 9px">${escapeHtml(c.code)}</span></p>
</div>`;
}

const USAGE = 'mở link tương ứng, nhập mã truy cập vào ô yêu cầu là xem được tài liệu.';
const WARN = 'mã truy cập chỉ dành riêng cho bạn, vui lòng không chia sẻ cho người khác.';
const HELP = 'Nếu gặp lỗi khi đăng nhập hoặc có thắc mắc về nội dung ôn tập, bạn cứ trả lời email mình sẽ hỗ trợ sớm nhất.';
const INTRO = 'Cảm ơn bạn đã đăng ký <b>khoá ôn tập</b>! Đơn của bạn đã được xác nhận. Dưới đây là thông tin để bạn vào xem tài liệu:';
const WISH = 'Chúc bạn ôn tập hiệu quả và đạt kết quả cao!';

// items: [{ course, code }]
export function buildOntapEmail(items, siteUrl) {
  const list = items.map(({ course, code }) => ({ ...COURSES[course], url: siteUrl + COURSES[course].path, code }));
  const html = shell(
    `<h1 style="font-size:20px;margin:0 0 12px">Đăng ký thành công 🎉</h1>
${para(`Chào bạn,<br>${INTRO}`, '0 0 12px')}
${list.map(courseBlock).join('')}
${para(`<b>Cách sử dụng:</b> ${USAGE}`, '14px 0 8px')}
${para(`⚠️ <b>Lưu ý:</b> ${WARN}`)}
${para(HELP)}
${para(`${WISH}<br><br>Thân mến`, '0 0 14px')}`,
    `Email gửi từ <a href="${escapeHtml(siteUrl)}" style="color:#51626F">${escapeHtml(siteUrl)}</a>.`
  );
  const text = [
    'Chào bạn,',
    INTRO.replace(/<\/?b>/g, ''),
    '',
    ...list.map((c) => `${c.icon} ${c.title}\n- Link: ${c.url}\n- Mã truy cập: ${c.code}\n`),
    `Cách sử dụng: ${USAGE}`,
    `Lưu ý: ${WARN}`,
    HELP,
    '',
    WISH,
    '',
    'Thân mến',
  ].join('\n');
  return { subject: 'Xác nhận đăng ký khoá ôn tập – Mã truy cập tài liệu', html, text };
}
