# Hướng dẫn viết nội dung

Môn **Thuật toán** (`content-src/algorithms/`) là mẫu chuẩn. Mọi môn khác làm theo cùng quy trình.

## Quy trình thêm một môn

1. Tạo thư mục `content-src/<tên>/` với `_subject.yaml` (metadata + danh sách bậc) và một file YAML cho mỗi bậc.
2. Trong `content-src/subjects.yaml`, đổi `status: ready` và thêm `source: <tên>` cho môn đó.
3. Chạy `python3 scripts/build_content.py` đến khi không còn lỗi.
4. Kiểm tra link: `python3 scripts/check_links.py`.
5. Mở web, xem từng chủ đề, chạy `tests/smoke.py`.

Hiện tại màn Hôm nay, Thống kê, Kiểm tra mới tính tiến độ cho môn `algo`. Khi thêm môn, cần nối các màn đó với môn mới (tìm `'algo'` trong `js/`).

## Bậc (tier)

Mỗi môn chia bậc từ thấp đến cao. Với Thuật toán dùng hạng Codeforces (Newbie → Grandmaster). Với môn khác, đặt tên bậc theo mức L0–L3 hoặc theo độ sâu (ví dụ Toán: Nền tảng → Tính toán → Chứng minh → Sách advanced). Bậc chưa soạn: `locked: true` + `topics: [...]` chỉ liệt kê tên.

## Cấu trúc một chủ đề

| Trường | Bắt buộc | Ý nghĩa |
|---|---|---|
| `id` | có | slug duy nhất trong môn, dùng làm khoá lưu tiến độ — **không đổi sau khi đã dùng** |
| `title`, `title_en` | có | tên Việt, tên Anh |
| `stars` | có | 1–5 (Thuật toán: ★ <1200, ★★ 1200–1599, ★★★ 1600–1999, ★★★★ 2000–2399, ★★★★★ ≥2400) |
| `hours` | có | giờ ước tính, dùng làm trọng số tiến độ |
| `prereq` | không | danh sách `id` chủ đề tiên quyết (script báo lỗi nếu không tồn tại hoặc tạo chu trình) |
| `goals` | có | 2–4 mục tiêu, bắt đầu bằng động từ đo được |
| `knowledge` | có | Markdown + LaTeX: định nghĩa hình thức, công thức, giải thích ngắn |
| `patterns` | không | dạng bài: `id`, `name`, `signs` (dấu hiệu), `approach` (hướng giải) |
| `problems` | có | `name`, `src`, `url` (https), `stars`, `pattern` (id dạng), `core` (bài cốt lõi tính tiến độ) |
| `implement` | không | bài cài đặt tay bằng C++ và Python |
| `lang.cpp`, `lang.py` | không | lưu ý riêng từng ngôn ngữ (Markdown) |
| `checkpoints` | có | `id`, `text`, `evidence` — chỉ tick khi có đầu ra kiểm chứng được |
| `tips`, `insights` | không | gợi ý học; insight và lỗi hay gặp, liên hệ chủ đề khác |
| `refs` | không | `title`, `url` (để trống nếu là sách in) |

Id bài tập được sinh tự động từ URL (`cses-1629`, `cf-1526C2`, `lc-two-sum`), nên một bài xuất hiện ở nhiều chủ đề vẫn dùng chung trạng thái.

## Quy ước YAML

- Văn bản dài dùng block scalar `|` — viết được backtick và LaTeX với một dấu `\`.
- Chuỗi ngắn có dấu `:` hoặc `#` thì đặt trong nháy đơn `'...'`; nháy đơn bên trong viết `''`.
- LaTeX trong chuỗi nháy đơn vẫn dùng một dấu `\` (YAML không xử lý escape trong nháy đơn).
- Không dùng HTML trong nội dung: web escape mọi HTML thô.

## Tiếng Việt và tiếng Anh

Viết tiếng Việt, giữ thuật ngữ tiếng Anh khi đó là tên chuẩn (exchange argument, segment tree). Lần đầu xuất hiện có thể ghi cả hai: "tham lam có hối tiếc (regret greedy)".

## Chất lượng

- Link bài tập phải dẫn tới đúng đề. Ưu tiên CSES, Codeforces, LeetCode, Codeforces EDU, USACO Guide, cp-algorithms, VNOI Wiki.
- Độ khó là ước lượng; ghi rõ khi chưa đối chiếu rating.
- Mỗi checkpoint phải trả lời được câu "bằng chứng là gì".
