# Thiết kế (tóm tắt)

Tài liệu phân tích – thiết kế đầy đủ nằm trên claude.ai: *Phân tích và thiết kế: Website quản lý lộ trình tự học* (https://claude.ai/artifact/5YC7qWCsFiMR9MkhmEKe8P). Tài liệu liên quan: bộ đề kiểm tra năng lực, lộ trình 4h/ngày, checklist theo checkpoint.

## Quyết định đã chốt

| Hạng mục | Quyết định |
|---|---|
| Người dùng | Duy nhất chủ repo; quay lại code tay sau hơn 1 năm |
| Lưu dữ liệu | localStorage luôn có; đồng bộ theo tài khoản khi chạy trên claude.ai. Dùng hằng ngày: bản claude.ai hoặc app máy tính cài từ nó (cùng một kho) |
| Nội dung v1 | Môn Thuật toán, đầy đủ Newbie → Expert (mục tiêu performance 1900); bậc cao hơn chỉ liệt kê. A3 Thuật toán cho AI: 7 chủ đề đầy đủ theo đề A3 (mục tiêu L2, Python), tầng Chiều sâu dạng đề cương. P1 Python chuyên sâu: 18 chủ đề đầy đủ theo đề P1 (mục tiêu L3), tầng Chiều sâu dạng đề cương |
| Ngôn ngữ | Nội dung Việt + Anh; code bằng cả C++ và Python |
| Lịch | Phút mỗi ngày chỉnh được; tuần nhẹ 50% mỗi 4 tuần; kiểm tra không gắn ngày cố định |
| Bấm giờ | Kiểu Forest: cây lớn theo thời gian, bỏ ngang thì chết; đếm số lần rời tab |
| Chất lượng học | Tự chấm tập trung 1–5, năng lượng, số lần phân tâm; tính giờ hiệu dụng và gợi ý điều chỉnh |
| Giao diện | Quant terminal, sáng/tối, dùng được trên điện thoại. Chữ giao diện dùng sans (dễ đọc tiếng Việt), số liệu dùng mono |
| Điều hướng | Học: Rừng · Roadmap · Focus · Lịch. Theo dõi: Thống kê · Kiểm tra · Tài liệu. Hồ sơ ở cuối. Điện thoại: 4 mục + "Thêm" |
| Trang chủ | Rừng: mỗi phiên một cây (bộ sưu tập 7 màu × 3 loài cây/hoa; chọn loài khi bắt đầu Focus, mặc định theo khối đặt ở Lịch; cỡ theo số phút, bỏ ngang = cây chết; Hồ sơ hiện bộ sưu tập), xem theo ngày/tuần/tháng |
| Roadmap | Chia theo module (môn) và nhóm; module có nội dung mở trang riêng với bậc + chủ đề |
| Lịch | Mẫu lịch theo thứ (tổng phút, tập + thứ tự khối, phút từng khối, giờ bắt đầu) và ngoại lệ cho riêng một ngày; sửa/thêm/xoá khối và giai đoạn lộ trình ngay trong màn Lịch |

## Mô hình dữ liệu cá nhân

Lưu thành các document (cùng tên ở localStorage `lt:<tên>` và ở db `data/users/<uid>/<tên>`):

| Document | Nội dung |
|---|---|
| `core` | settings (kể cả `name`, `dayPlans`, `dayMins`, `dayStart`, `dayOverrides` (`plan`, `mins`, `minutes`, `start`), `phases` (null = theo `schedule.yaml`), `blocks[].tree`), trạng thái chủ đề, trạng thái bài tập (kèm lịch ôn), checkpoint, thư viện, điểm kiểm tra, `dataLog` (nhật ký xuất/gộp/ghi đè/khôi phục, 100 dòng) |
| `notes` | ghi chú Markdown theo chủ đề |
| `sessions-YYYY-MM` | các phiên học trong tháng (phiên mới có `tree` = loài cây) |

Mỗi document có `_ts` (thời điểm sửa cuối). Khi mở trang trên claude.ai, bản nào mới hơn thì thắng; bản local mới hơn được đẩy lên.

Bản chạy trên máy và bản trên claude.ai không tự đồng bộ với nhau. Chuyển dữ liệu bằng **Hồ sơ → Dữ liệu**: Sao chép JSON ở một bên, dán vào ô *Gộp* ở bên kia.
- Gộp (`store.mergeJSON`): phiên học và lần kiểm tra gộp theo `id` (trùng thì bỏ qua, nên gộp nhiều lần vẫn an toàn); chủ đề/bài/checkpoint/thư viện gộp theo khoá, trùng khoá thì bản sửa sau thắng; cài đặt lấy của bản mới hơn (lịch riêng theo ngày thì gộp); ghi chú khác nhau thì nối cả hai. Trên claude.ai, gộp xong là gửi lên db.
- Trước mỗi lần gộp/ghi đè/xoá, bản hiện tại được lưu ở `lt:backup` (chỉ trên thiết bị đó, một bản) để *Khôi phục*.

## Database bên ngoài (ghi chú cho bản app riêng sau này)

Đã kiểm tra quy tắc của artifact claude.ai (12/2026): trang chạy dưới content security policy, **fetch, XMLHttpRequest và WebSocket tới host khác đều bị chặn**. Script chỉ tải được từ vài CDN cố định (cdnjs, jsDelivr, unpkg…), nên SDK như supabase-js tải về được nhưng không gọi được API. Vì vậy bản claude.ai không nối thẳng được Supabase/Firebase/API riêng.

Đường vòng nếu vẫn muốn bản claude.ai dùng chung một database:
- Capability `mcp`: trang gọi các connector claude.ai của người xem bằng quyền của họ (không lộ token). Cần một connector cho database đó, có sẵn hoặc tự viết một MCP server từ xa rồi thêm vào claude.ai. Chưa thử.
- Capability `desktop` với quyền `full-access` (chỉ trong app đã cài): được chạy lệnh và đọc ghi file trên máy (ví dụ một script đồng bộ, hoặc `git`). Chỉ chạy trong app trên máy tính đó, không chạy trên trình duyệt hay điện thoại.

Khi làm app riêng (host riêng, không phải artifact) thì không có giới hạn này. Lúc đó store.js đã tách theo document (`core`, `notes`, `sessions-YYYY-MM`, mỗi cái có `_ts`), nên chỉ cần thêm một lớp remote thứ hai cạnh `tryRemote()` (ví dụ bảng `documents(user_id, name, body jsonb, ts)` trên Postgres/Supabase, bật row-level security theo user). Hàm gộp `mergeJSON` dùng lại được để hợp nhất dữ liệu đang có.

## Backlog (chưa làm)

- Nội dung T0, T1a (cần trước GĐ1, 28/12/2026), rồi các môn còn lại theo thứ tự giai đoạn. Nguồn và roadmap chi tiết cho T0–T5: [math-roadmaps.md](math-roadmaps.md); roadmap dạng đề cương (87 chủ đề) đã có trong app ở `content-src/math/`, còn thiếu nội dung chi tiết từng chủ đề.
- Nhóm Lập trình: nguồn và roadmap P1–P4 ở [prog-roadmaps.md](prog-roadmaps.md); đề cương 88 chủ đề ở `content-src/prog/`. **P1 đã có nội dung chi tiết** (18 chủ đề, tầng Chiều sâu còn đề cương); P2–P4 còn đề cương.
- Nhóm System Design: nguồn và roadmap S1–S3 ở [sysdesign-roadmaps.md](sysdesign-roadmaps.md); đề cương 78 chủ đề ở `content-src/sysdesign/`. **S1 đã có nội dung chi tiết** (24 chủ đề, tầng Chiều sâu còn đề cương); S2, S3 còn đề cương, chờ chọn Track B của GĐ4.
- Nhóm ML/AI: nguồn và roadmap M1–M3 ở [ml-roadmaps.md](ml-roadmaps.md); đề cương 75 chủ đề ở `content-src/ml/`. **M1, M2 đã có nội dung chi tiết** (mỗi môn 17 chủ đề, tầng Chiều sâu còn đề cương); M3 còn đề cương, có bảng gợi ý học song song với S3 trong `summary`.
- Tiên quyết khác môn cho chủ đề chi tiết (hiện chỉ đề cương mới ghi được `P4·…`). (Tab Go cho lab MIT 6.5840 đã làm: `languages` theo chủ đề.)
- Nối màn Rừng / Thống kê với nhiều môn (hiện cố định `algo`; Focus đã chọn được chủ đề mọi môn).
- Đồ thị tiên quyết dạng sơ đồ trên Roadmap.
- Tìm kiếm toàn cục (chủ đề, bài, ghi chú).
- Thông báo trình duyệt khi hết giờ Focus.
- Chạy `scripts/check_links.py` và sửa link hỏng. (2026-12-06: chỉ còn trang ESL `hastie.su.domains/ElemStatLearn/` từ chối kết nối; giữ link vì đó là bản miễn phí chính thức.)
