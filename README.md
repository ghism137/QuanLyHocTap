# QuanLyHocTap — learning terminal

Website cá nhân để học lại từ đầu theo lộ trình 43 tuần: nội dung học chi tiết theo chủ đề, theo dõi tiến độ, bấm giờ tập trung kiểu Forest, đánh giá chất lượng học và thư viện tài liệu. Giao diện phong cách quant terminal, sáng/tối.

Người dùng duy nhất: chủ repo.

Bản chạy trên claude.ai (đồng bộ theo tài khoản, có Hỏi Claude): https://claude.ai/artifact/6kozJbXsbAPp46bBLDSjEK — artifact slug `2e9ba1fe-55f2-445c-b049-74e8037742f4`, capabilities `db`, `user`, `sample`, `desktop`.

Bản claude.ai không xuất bản thư mục `vendor/` (font tự host bị chặn): KaTeX và marked được tải từ jsDelivr, font từ Google Fonts. Công thức hiển thị bằng MathML nên không cần font KaTeX.

## Chạy

Không cần build để chạy web. Có ba cách:

| Cách | Lưu dữ liệu | Hỏi Claude |
|---|---|---|
| Mở `index.html` trực tiếp bằng trình duyệt | localStorage của trình duyệt đó | Không |
| Host tĩnh (GitHub Pages, `python -m http.server`) | localStorage | Không |
| Artifact trên claude.ai | Đồng bộ theo tài khoản (capability `db`) | Có (capability `sample`) |
| Ứng dụng máy tính (cài bản claude.ai từ ứng dụng Claude, Hồ sơ → *Cài thành ứng dụng*) | Chung kho với bản claude.ai | Có |

Cách dùng hằng ngày nên là bản claude.ai hoặc app đã cài từ nó (một kho dữ liệu duy nhất); bản chạy trên máy dùng để phát triển và kiểm thử.

Dữ liệu cá nhân xuất/gộp/ghi đè được dạng JSON ở màn **Hồ sơ**. Hai nơi chạy không tự đồng bộ: để đưa dữ liệu trên máy lên claude.ai, bấm *Sao chép JSON* ở bản trên máy rồi dán vào ô *Gộp* ở bản claude.ai (phiên trùng được bỏ qua; có bản sao lưu và nhật ký dữ liệu).

## Cấu trúc

```text
index.html                 khung trang, nạp script theo thứ tự
css/terminal.css           theme quant terminal (sans cho chữ, mono cho số liệu), sáng/tối
js/
  util.js                  h()/svg() tạo DOM an toàn, icon, vòng tiến độ, kéo thả sắp xếp, ngày tháng
  md.js                    Markdown (marked) + LaTeX (KaTeX), escape HTML thô
  store.js                 lưu trữ: localStorage + đồng bộ db trên claude.ai, gộp/sao lưu/nhật ký dữ liệu
  desktop.js               cài bản claude.ai thành ứng dụng máy tính (capability desktop)
  progress.js              p_t, P, ρ, lịch tuần, khối học theo ngày (mẫu theo thứ + ngoại lệ), ôn tập, P_m
  analytics.js             giờ học, giờ hiệu dụng, hiệu suất, gợi ý điều chỉnh
  forest.js                21 loài cây/hoa (7 màu × 3) và khu rừng isometric bằng SVG
  claude.js                Hỏi Claude (giải thích, gợi ý 3 cấp, ra đề, chấm L0–L3)
  views/forest.js          Rừng (trang chủ): rừng theo ngày/tuần/tháng + việc hôm nay
  views/roadmap.js         Roadmap: tổng quan module (#roadmap) và trang module (#module-<id>)
  views/topic.js           trang chủ đề (#topic-<id>)
  views/focus.js           timer kiểu Forest
  views/schedule.js        Lịch: planner tuần, sắp xếp khối theo thứ/ngày, khối học, lộ trình
  views/stats.js, tests.js, library.js
  views/profile.js         Hồ sơ: tên, thống kê tích luỹ, hướng nghề, giao diện, dữ liệu
  app.js                   router (#tên, alias #today/#config cũ), điều hướng, ticker, phím tắt 1–8
content-src/               NGUỒN nội dung (YAML) — sửa ở đây
  subjects.yaml            18 môn, trạng thái ready/planned
  schedule.yaml            lịch mặc định, khối học, giai đoạn
  references.yaml          thư viện tài liệu
  algorithms/              môn Thuật toán: _subject.yaml + tier0..3.yaml
  ai-algorithms/           A3 Thuật toán cho AI: _subject.yaml + tier-search/sequence/vector.yaml
  math/t0..t5/             roadmap Toán dạng đề cương (chỉ _subject.yaml)
  prog/p1..p4/             nhóm Lập trình: P1 có tier-*.yaml chi tiết, P2–P4 dạng đề cương
  sysdesign/s1..s3/        nhóm System Design: S1 có tier-*.yaml chi tiết, S2, S3 dạng đề cương
  ml/m1..m3/               nhóm ML/AI: M1, M2 có tier-*.yaml chi tiết, M3 dạng đề cương
content/                   SINH RA bởi scripts/build_content.py (đừng sửa tay)
  data.js / data.json      toàn bộ nội dung cho web
  links.txt                mọi link để kiểm tra
scripts/
  build_content.py         YAML → content/, kiểm tra id, tiên quyết, chu trình
  check_links.py           kiểm tra link (cần mạng)
tests/smoke.py             mở mọi màn bằng Playwright, bắt lỗi console, chụp ảnh
vendor/                    KaTeX, marked, font JetBrains Mono (đóng gói sẵn, không cần CDN)
docs/                      thiết kế và hướng dẫn viết nội dung
```

## Sửa hoặc thêm nội dung

```bash
pip install pyyaml
python3 scripts/build_content.py     # build + kiểm tra; lỗi nội dung thì thoát mã 1
python3 scripts/check_links.py       # tuỳ chọn: kiểm tra link còn sống
```

Cấu trúc một chủ đề và quy ước viết: xem [docs/content-guide.md](docs/content-guide.md).

## Kiểm thử

```bash
pip install playwright && python3 -m playwright install chromium
python3 tests/smoke.py . /tmp/shots   # in ra ERRORS: [] nếu ổn, ảnh chụp ở /tmp/shots
```

## Công thức chính

- Tiến độ chủ đề: $p_t = \alpha \cdot \frac{\#\text{checkpoint đạt}}{\#\text{checkpoint}} + (1-\alpha)\cdot\frac{\sum_{q\in\text{cốt lõi}} s_q}{\#\text{cốt lõi}}$, với $\alpha = 0.6$, $s_q = 1$ (AC), $0.5$ (AC nhờ gợi ý).
- Tiến độ môn: $P = \sum_t h_t p_t / \sum_t h_t$ (trọng số theo giờ ước tính).
- Nhịp độ: $\rho = P / E$, $E$ = tuần đã học (bỏ tuần nhẹ) / tuần dự kiến.
- Giờ hiệu dụng: $H_\text{eff} = \sum_{s\ \text{hoàn thành}} \frac{m_s}{60}\cdot\frac{q_s}{5}$, hiệu suất $= H_\text{eff}/H$.
- Độ ưu tiên môn: $P_m = w_m \cdot \max(0, t_m - c_m)\cdot(1 + d_m)$.

## Giấy phép bên thứ ba

KaTeX (MIT), marked (MIT), JetBrains Mono (SIL OFL 1.1) — xem `vendor/`.
