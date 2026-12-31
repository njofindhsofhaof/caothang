// Lịch sắp tới (kiểm tra, học quân sự…): chỉ trả qua /api/sinhvien cho MSSV có trong danh sách lớp
// (không để trong file JS công khai). Mỗi dòng:
//   date: 'YYYY-MM-DD' ngày bắt đầu · endDate (tuỳ chọn): ngày kết thúc nếu kéo dài nhiều ngày
//   subject: tên môn chuẩn trong assets/subjects.js (để gắn nhãn vào thẻ môn) hoặc title: tên sự kiện không phải môn
//   kind: dòng mô tả · detail (tuỳ chọn): dòng nhấn mạnh (vd. giờ tập trung)
//   time + rooms: [phòng ca 1, phòng ca 2] cho lịch thi chia đôi lớp; máy chủ chọn phòng theo STT (examForStudent)
//   review (tuỳ chọn): href các trang cha trong assets/posts.js (trang Ôn tập, trang bài lý thuyết của môn); trang sinh viên
//   tự liệt kê bài con của các trang này làm link ôn tập, nên thêm bài tập mới vào posts.js là tự hiện. Bài đứng riêng (không có trang cha) thì ghi thẳng href của bài.
export const SECOND_GROUP_FROM = 51; // STT từ đây trở đi thi ca 2 ("1/2L sau" trong lịch của trường)

export const EXAMS = [
  { date: '2026-11-29', endDate: '2026-12-06', title: 'Học quân sự', kind: 'Từ Chủ nhật 29/11 đến Chủ nhật 06/12', detail: 'Tập trung lúc 8h30 tại trường, Chủ nhật 29/11' },
  { date: '2026-12-07', subject: 'Điện tử cơ bản', kind: 'Kiểm tra 1 tiết', review: ['/dientucoban', '/namnhat-dientucoban'] },
  { date: '2026-12-09', subject: 'Lý thuyết mạch', kind: 'Kiểm tra 1 tiết', review: ['/lythuyetmach', '/namnhat-lythuyetmach'] },
  { date: '2026-12-17', subject: 'Đo lường điện', kind: 'Kiểm tra 1 tiết', review: ['/doluongdien', '/namnhat-doluongdien'] },
  { date: '2027-01-12', subject: 'Điện tử cơ bản', kind: 'Thi lần 1', time: '13:00', rooms: ['C2.1', 'C2.3'], review: ['/dientucoban', '/namnhat-dientucoban'] },
  { date: '2027-01-14', subject: 'Lý thuyết mạch', kind: 'Thi lần 1', time: '07:00', rooms: ['C6.4', 'C6.5'], review: ['/lythuyetmach', '/namnhat-lythuyetmach'] },
  { date: '2027-01-19', subject: 'Đo lường điện', kind: 'Thi lần 1', time: '07:00', rooms: ['C5.5', 'C5.6'], review: ['/doluongdien', '/namnhat-doluongdien'] },
  { date: '2027-01-21', subject: 'Nhập môn ĐĐT', kind: 'Thi lần 1', time: '07:00', rooms: ['C6.5', 'C6.6'], review: ['/onnhapmon'] },
];

/** Các mục chưa kết thúc tính đến hôm nay (YYYY-MM-DD, giờ Việt Nam), sớm nhất trước. */
export function upcomingExams(today, list = EXAMS) {
  return list.filter((e) => (e.endDate ?? e.date) >= today).sort((a, b) => a.date.localeCompare(b.date));
}

/** Lịch thi chia đôi lớp → giờ, phòng và ca của đúng sinh viên có số thứ tự `stt`; mục khác giữ nguyên. */
export function examForStudent(exam, stt) {
  if (!exam.rooms) return exam;
  const { rooms, time, ...rest } = exam;
  const group = Number(stt) >= SECOND_GROUP_FROM ? 1 : 0;
  return { ...rest, detail: `${time} · Phòng ${rooms[group]} · Ca ${group + 1} (STT ${stt})` };
}
