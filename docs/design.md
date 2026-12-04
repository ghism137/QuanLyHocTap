# Thiết kế (tóm tắt)

Tài liệu phân tích – thiết kế đầy đủ nằm trên claude.ai: *Phân tích và thiết kế: Website quản lý lộ trình tự học* (https://claude.ai/artifact/5YC7qWCsFiMR9MkhmEKe8P). Tài liệu liên quan: bộ đề kiểm tra năng lực, lộ trình 4h/ngày, checklist theo checkpoint.

## Quyết định đã chốt

| Hạng mục | Quyết định |
|---|---|
| Người dùng | Duy nhất chủ repo; quay lại code tay sau hơn 1 năm |
| Lưu dữ liệu | localStorage luôn có; đồng bộ theo tài khoản khi chạy trên claude.ai |
| Nội dung v1 | Môn Thuật toán, đầy đủ Newbie → Expert (mục tiêu performance 1900); bậc cao hơn chỉ liệt kê |
| Ngôn ngữ | Nội dung Việt + Anh; code bằng cả C++ và Python |
| Lịch | Phút mỗi ngày chỉnh được; tuần nhẹ 50% mỗi 4 tuần; kiểm tra không gắn ngày cố định |
| Bấm giờ | Kiểu Forest: cây lớn theo thời gian, bỏ ngang thì chết; đếm số lần rời tab |
| Chất lượng học | Tự chấm tập trung 1–5, năng lượng, số lần phân tâm; tính giờ hiệu dụng và gợi ý điều chỉnh |
| Giao diện | Quant terminal, sáng/tối, dùng được trên điện thoại |

## Mô hình dữ liệu cá nhân

Lưu thành các document (cùng tên ở localStorage `lt:<tên>` và ở db `data/users/<uid>/<tên>`):

| Document | Nội dung |
|---|---|
| `core` | settings, trạng thái chủ đề, trạng thái bài tập (kèm lịch ôn), checkpoint, thư viện, điểm kiểm tra |
| `notes` | ghi chú Markdown theo chủ đề |
| `sessions-YYYY-MM` | các phiên học trong tháng |

Mỗi document có `_ts` (thời điểm sửa cuối). Khi mở trang trên claude.ai, bản nào mới hơn thì thắng; bản local mới hơn được đẩy lên.

## Backlog (chưa làm)

- Nội dung T0, T1a, P1 (cần trước GĐ1, 28/12/2026), rồi các môn còn lại theo thứ tự giai đoạn.
- Nối màn Hôm nay / Thống kê với nhiều môn (hiện cố định `algo`).
- Đồ thị tiên quyết dạng sơ đồ trên Roadmap.
- Tìm kiếm toàn cục (chủ đề, bài, ghi chú).
- Thông báo trình duyệt khi hết giờ Focus.
- Chạy `scripts/check_links.py` và sửa link hỏng.
