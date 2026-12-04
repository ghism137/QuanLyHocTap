# Thiết kế (tóm tắt)

Tài liệu phân tích – thiết kế đầy đủ nằm trên claude.ai: *Phân tích và thiết kế: Website quản lý lộ trình tự học* (https://claude.ai/artifact/5YC7qWCsFiMR9MkhmEKe8P). Tài liệu liên quan: bộ đề kiểm tra năng lực, lộ trình 4h/ngày, checklist theo checkpoint.

## Quyết định đã chốt

| Hạng mục | Quyết định |
|---|---|
| Người dùng | Duy nhất chủ repo; quay lại code tay sau hơn 1 năm |
| Lưu dữ liệu | localStorage luôn có; đồng bộ theo tài khoản khi chạy trên claude.ai |
| Nội dung v1 | Môn Thuật toán, đầy đủ Newbie → Expert (mục tiêu performance 1900); bậc cao hơn chỉ liệt kê. A3 Thuật toán cho AI: 7 chủ đề đầy đủ theo đề A3 (mục tiêu L2, Python), tầng Chiều sâu dạng đề cương |
| Ngôn ngữ | Nội dung Việt + Anh; code bằng cả C++ và Python |
| Lịch | Phút mỗi ngày chỉnh được; tuần nhẹ 50% mỗi 4 tuần; kiểm tra không gắn ngày cố định |
| Bấm giờ | Kiểu Forest: cây lớn theo thời gian, bỏ ngang thì chết; đếm số lần rời tab |
| Chất lượng học | Tự chấm tập trung 1–5, năng lượng, số lần phân tâm; tính giờ hiệu dụng và gợi ý điều chỉnh |
| Giao diện | Quant terminal, sáng/tối, dùng được trên điện thoại. Chữ giao diện dùng sans (dễ đọc tiếng Việt), số liệu dùng mono |
| Điều hướng | Học: Rừng · Roadmap · Focus · Lịch. Theo dõi: Thống kê · Kiểm tra · Tài liệu. Hồ sơ ở cuối. Điện thoại: 4 mục + "Thêm" |
| Trang chủ | Rừng: mỗi phiên một cây (bộ sưu tập 7 màu × 3 loài cây/hoa; chọn loài khi bắt đầu Focus, mặc định theo khối đặt ở Lịch; cỡ theo số phút, bỏ ngang = cây chết; Hồ sơ hiện bộ sưu tập), xem theo ngày/tuần/tháng |
| Roadmap | Chia theo module (môn) và nhóm; module có nội dung mở trang riêng với bậc + chủ đề |
| Lịch | Mẫu lịch theo thứ (số phút + thứ tự/tập khối) và ngoại lệ cho riêng một ngày |

## Mô hình dữ liệu cá nhân

Lưu thành các document (cùng tên ở localStorage `lt:<tên>` và ở db `data/users/<uid>/<tên>`):

| Document | Nội dung |
|---|---|
| `core` | settings (kể cả `name`, `dayPlans`, `dayOverrides`, `blocks[].tree`), trạng thái chủ đề, trạng thái bài tập (kèm lịch ôn), checkpoint, thư viện, điểm kiểm tra, `dataLog` (nhật ký xuất/gộp/ghi đè/khôi phục, 100 dòng) |
| `notes` | ghi chú Markdown theo chủ đề |
| `sessions-YYYY-MM` | các phiên học trong tháng (phiên mới có `tree` = loài cây) |

Mỗi document có `_ts` (thời điểm sửa cuối). Khi mở trang trên claude.ai, bản nào mới hơn thì thắng; bản local mới hơn được đẩy lên.

Bản chạy trên máy và bản trên claude.ai không tự đồng bộ với nhau. Chuyển dữ liệu bằng **Hồ sơ → Dữ liệu**: Sao chép JSON ở một bên, dán vào ô *Gộp* ở bên kia.
- Gộp (`store.mergeJSON`): phiên học và lần kiểm tra gộp theo `id` (trùng thì bỏ qua, nên gộp nhiều lần vẫn an toàn); chủ đề/bài/checkpoint/thư viện gộp theo khoá, trùng khoá thì bản sửa sau thắng; cài đặt lấy của bản mới hơn (lịch riêng theo ngày thì gộp); ghi chú khác nhau thì nối cả hai. Trên claude.ai, gộp xong là gửi lên db.
- Trước mỗi lần gộp/ghi đè/xoá, bản hiện tại được lưu ở `lt:backup` (chỉ trên thiết bị đó, một bản) để *Khôi phục*.

## Backlog (chưa làm)

- Nội dung T0, T1a, P1 (cần trước GĐ1, 28/12/2026), rồi các môn còn lại theo thứ tự giai đoạn. Nguồn và roadmap chi tiết cho T0–T5: [math-roadmaps.md](math-roadmaps.md); roadmap dạng đề cương (87 chủ đề) đã có trong app ở `content-src/math/`, còn thiếu nội dung chi tiết từng chủ đề.
- Nối màn Rừng / Thống kê với nhiều môn (hiện cố định `algo`; Focus đã chọn được chủ đề mọi môn).
- Nút "Ra đề kiểm tra" (Hỏi Claude) luôn ra 2 bài lập trình + 1 câu chứng minh; với A3 nên thêm dạng thí nghiệm đo.
- Đồ thị tiên quyết dạng sơ đồ trên Roadmap.
- Tìm kiếm toàn cục (chủ đề, bài, ghi chú).
- Thông báo trình duyệt khi hết giờ Focus.
- Chạy `scripts/check_links.py` và sửa link hỏng.
