import { Redis } from '@upstash/redis';

let client;

// Vercel Marketplace (Upstash) gắn KV_REST_API_*; tích hợp cũ dùng UPSTASH_REDIS_REST_*.
export function redis() {
  if (client) return client;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Thiếu cấu hình Redis (KV_REST_API_URL / KV_REST_API_TOKEN).');
  client = new Redis({ url, token });
  return client;
}

export const keys = {
  roster: 'roster',
  schedule: 'sessions:schedule', // zset: id theo thời điểm bắt đầu
  places: 'places', // hash: placeId -> {name, lat, lng}
  template: 'template:xlsx', // {name, data(base64)} — file BẢNG ĐIỂM DANH trống để xuất Excel
  session: (id) => `session:${id}`,
  monthSessions: (ym) => `sessions:${ym}`,
  droppedSessions: (ym) => `sessions:dropped:${ym}`, // buổi test bị bỏ khỏi thống kê (vẫn giữ dữ liệu)
  att: (id) => `att:${id}`,
  attRemoved: (id) => `att:removed:${id}`, // bản ghi bị giáo viên bỏ trong bảng tháng — giữ lại để khôi phục
  deviceInSession: (id) => `devsess:${id}`,
  device: (deviceId) => `device:${deviceId}`,
  excuse: (date) => `excuse:${date}`,
  rate: (who) => `rl:${who}`,
  teacherPin: 'teacher:pin', // PIN giáo viên đổi trên trang (băm scrypt); xoá key này để quay về TEACHER_PIN trên Vercel
  duty: 'duty', // hash: YYYY-MM-DD -> [{mssv, stt}] hai bạn trực nhật ngày đó (api/_lib/duty.js)
  audit: 'audit', // list: nhật ký thao tác của giáo viên, mới nhất trước
  subscribers: 'subscribers', // set: email đã xác nhận nhận bài mới
  notifySent: 'notify:sent', // set: href bài đã gửi email báo
  ontapCodes: 'ontap:codes', // hash: sha256(mã ôn tập) -> {course, note, createdAt} (api/_lib/ontap.js)
};
