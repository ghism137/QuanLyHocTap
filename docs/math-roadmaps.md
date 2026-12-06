# Nguồn và roadmap cho nhóm Toán (T0–T5)

Cập nhật 2026-12-04. Hướng học: **học suốt đời, ưu tiên chiều sâu hiểu biết và chất lượng tư duy**. Tài liệu này không tính ngân sách thời gian: thứ tự chỉ theo phụ thuộc giữa các chủ đề. Các URL mới trong `content-src/references.yaml` mở được (HTTP 200), trừ Stat 110 (Harvard) trả 403 cho công cụ tự động nên cần mở bằng trình duyệt; chương, buổi học và số trang được đối chiếu với PDF hoặc trang khoá học ngày đó, trừ chỗ đánh dấu ◐ (mục 8).

## 1. Kết luận

- Nhóm Toán có 6 module: T0 Tư duy chứng minh, T1 Đại số tuyến tính, T2 Giải tích nhiều biến và matrix calculus, T3 Xác suất, T4 Thống kê suy diễn, T5 Tối ưu. Cả 6 đang ở trạng thái `planned`. Roadmap gồm **87 chủ đề** chia theo tầng từ Nền tảng đến Chiều sâu.
- **Tầng Chiều sâu (30 chủ đề) là phần chính thức của module**, không phải phụ lục: giải tích chặt chẽ và không gian metric, độ đo và xác suất theo độ đo, martingale, tập trung đo lường, thời gian trộn, lý thuyết thống kê, suy diễn nhân quả, mô hình Bayes, lý thuyết học, chứng minh hội tụ. Mỗi chủ đề Chiều sâu mở khi đủ tiên quyết của riêng nó, không cần học hết tầng chính của cả module.
- Mỗi chủ đề có hai dòng: **Làm** (đầu ra kiểm chứng được) và **Hiểu** (câu hỏi chỉ trả lời được khi nắm cấu trúc, như bỏ một giả thiết thì sao, vì sao đúng, nối với chủ đề nào). Dòng Hiểu là phần thêm vào lần này.
- Các sách bạn đã chọn trong `references.yaml` (Hammack/Velleman, Strang/Axler, Blitzstein, Wasserman, Boyd, MML) đều uy tín và đúng hướng, mình giữ làm trục. Chỗ hở lớn nhất của tầng chính là T2 (trước đây chỉ có MML ch.5); đã bổ sung MIT 18.02SC và 18.S096. Tầng Chiều sâu thêm 15 nguồn, 14 trong số đó miễn phí (riêng McElreath là sách trả phí, nhưng video bài giảng công khai). Một số có lời giải hoặc gợi ý bài tập đã kiểm: Vershynin, Levin–Peres, BDA3 và MIT 18.600 (lời giải bài thi). Thư viện từ 32 lên 74 mục, 50 thuộc nhóm Toán.
- Mục 2 là **phương pháp học** (có một phần dựa trên nghiên cứu, phần còn lại là đề xuất của mình, đã tách rõ). Mục 5 gom các chủ đề thành **9 mạch xuyên module**, là cách học chiều sâu có ý nghĩa nhất vì cùng một ý lặp lại ở nhiều nơi.
- Đã chốt: mức đích T4 và T5 nâng từ L2 lên L3 (đã sửa `subjects.yaml`), nên cả 6 module Toán đều có đích L3. Các việc còn mở nằm ở mục 9.

## 2. Phương pháp học để hiểu sâu

Mục tiêu là hiểu đủ chắc để tự dựng lại kết quả và dùng nó ở chỗ lạ, không phải đọc hết sách. Mục này tách hai loại: điều có nghiên cứu hậu thuẫn (2.1) và đề xuất của mình, dựa trên cách học toán nói chung, chưa có nghiên cứu kèm theo ở đây (2.2).

### 2.1 Có bằng chứng nghiên cứu

Dunlosky, Rawson, Marsh, Nathan, Willingham (2013), *Psychological Science in the Public Interest* 14(1): 4–58 ([PubMed 26173288](https://www.pubmed.gov/26173288/)) đánh giá 10 kỹ thuật học. Chỉ hai kỹ thuật đạt mức hữu dụng cao: **tự kiểm tra (practice testing)** và **học phân bổ theo thời gian (distributed practice)**. Tóm tắt, tô sáng và đọc lại bị xếp mức thấp. Các tác giả cũng nhấn mạnh lợi ích chỉ có khi người học đủ động lực và dùng đúng cách. Mình xác nhận các điểm trên qua tóm tắt và kết quả tìm kiếm, **chưa đọc toàn văn bài báo**. Việc elaborative interrogation, self-explanation và interleaved practice xếp mức vừa là theo trí nhớ của mình (◐).

Áp vào Toán:

| Nguyên tắc | Cách làm | Chỗ dựa trong app |
|---|---|---|
| Tự kiểm tra | Đóng sách, viết lại định nghĩa, phát biểu định lý và chứng minh từ trí nhớ, rồi mới mở sách để so. Làm bài trước khi xem lời giải. | Checkpoint chỉ tick khi có đầu ra; chấm L0–L3 bằng Claude (`js/claude.js`) |
| Phân bổ theo thời gian | Quay lại mỗi chủ đề sau vài ngày, vài tuần, vài tháng, và mỗi lần là **làm lại bài**, không đọc lại. | Lịch ôn của trạng thái bài tập (`design.md`, mục Mô hình dữ liệu) |

### 2.2 Đề xuất của mình (chưa có nghiên cứu kèm theo)

1. **Vòng học một chủ đề.** Đọc hoặc xem để lấy bản đồ (không ghi chép dài) → đóng nguồn, viết lại định nghĩa và phát biểu → tự chứng minh định lý trước khi đọc chứng minh; bế tắc thì đọc một gợi ý rồi đóng sách lại → làm bài → trả lời dòng **Hiểu** bằng lời của mình → ghi lỗi vào sổ lỗi.
2. **Đọc chứng minh như đọc code.** Tóm ý chính trong một dòng, đánh dấu bước dùng từng giả thiết, rồi thử bỏ từng giả thiết và xem bước nào vỡ. Đây là cách biến chứng minh thành hiểu biết thay vì thành chuỗi suy diễn phải tin.
3. **Sổ lỗi.** Mỗi lần sai ghi: sai ở đâu, thuộc loại nào (khái niệm, kỹ thuật, bất cẩn, hổng tiên quyết), và dấu hiệu lẽ ra giúp phát hiện sớm. Ôn sổ lỗi theo lịch phân bổ. App có ghi chú Markdown theo chủ đề để làm việc này.
4. **Cài đặt để kiểm.** Đồng nhất đạo hàm kiểm bằng sai phân hữu hạn; định lý xác suất kiểm bằng mô phỏng; tính toán tuyến tính kiểm bằng NumPy. Kiểm số không phải chứng minh nhưng bắt được lỗi phát biểu rất nhanh.
5. **Xen kẽ.** Trong buổi ôn, trộn bài của nhiều chủ đề để tập nhận ra kỹ thuật nào cần dùng, thay vì làm liền một loại.
6. **Giải thích để lộ chỗ hổng.** Giải thích một chứng minh cho Claude, nhờ nó chỉ bước bạn bỏ qua hoặc giả định ngầm, rồi chấm L0–L3. Nút "Ra đề" hiện cố định "2 bài lập trình + 1 câu chứng minh"; với Toán cần biến thể (mục 7).

### 2.3 Năm phép thử hiểu

Mọi chủ đề đều có thể tự kiểm bằng năm phép thử dưới đây. Dòng **Hiểu** của mỗi chủ đề chủ yếu nhắm vào phép thử 3–5.

| # | Phép thử | Nghĩa là |
|---|---|---|
| 1 | Phát biểu chính xác | Nêu đúng định nghĩa hoặc định lý, kể cả mọi giả thiết, không nhìn sách. |
| 2 | Chứng minh hoặc suy ra | Viết lại được chứng minh hoặc phép suy ra, không nhìn sách. |
| 3 | Bỏ một giả thiết | Chỉ ra phản ví dụ hoặc bước vỡ khi bỏ từng giả thiết. |
| 4 | Ví dụ nhỏ và hình ảnh | Cho một trường hợp cụ thể đủ nhỏ để tính bằng tay, hoặc một hình để "thấy" kết quả. |
| 5 | Nối hoặc cài đặt | Chỉ ra chủ đề khác nơi cùng ý này xuất hiện (mục 5), hoặc cài đặt và kiểm bằng số. |

## 3. Nguồn: cách chọn và kiểm tra thư viện

### 3.1 Cách chọn

Một nguồn được chọn làm trục khi đạt đủ: (1) tác giả hoặc tổ chức học thuật có tiếng, có bản chính thức; (2) truy cập hợp pháp, ưu tiên miễn phí; (3) có bài tập kèm đáp án hoặc cách tự chấm, vì checkpoint phải có "bằng chứng"; (4) khớp mức L đích của module; (5) còn truy cập được ngày 2026-12-04. Nguồn tầng Chiều sâu được chọn thêm theo tiêu chí: **chứng minh đầy đủ**, có bài tập, và bổ sung một góc nhìn khác với nguồn trục.

Nguồn cân nhắc nhưng không chọn làm trục (đánh giá của mình): Khan Academy, Coursera, Brilliant tốt để ôn nhanh nhưng không có bài chứng minh ở mức L3.

Ký hiệu độ chắc: ✅ đã đối chiếu trực tiếp trang nguồn hoặc PDF (mục lục, danh sách buổi học); ◐ lấy từ trí nhớ hoặc mô tả thứ cấp, cần đối chiếu lại trước khi chuyển thành YAML. "tr." là **trang trong file PDF** (liên kết `Main.pdf#page=N`), không phải số trang in trong sách.

### 3.2 Thư viện hiện có

| Mục (`id`) | Tình trạng | Việc đã làm |
|---|---|---|
| `velleman` | Ấn bản 3 (2019, Cambridge), trả phí, đúng như ghi | Giữ nguyên |
| `hammack` | Sống. Bản 3.3, 14 chương, có đáp án bài lẻ (tr. 304–376) ✅ | Cập nhật ghi chú |
| `strang` | Sống. Video của OCW 18.06 **quay năm 1999**, bài đọc theo sách ấn bản 4/5; ấn bản 6 (2023) đã có, video mới mới ở dạng "planned" theo trang của Strang ✅ | Cập nhật ghi chú; khuyên dùng 18.06SC (2011) vì có bài giải |
| `axler` | Sống. Ấn bản 4 mở hoàn toàn (CC BY-NC) ✅ | Cập nhật ghi chú |
| `mml` | Sống. PDF miễn phí là bản pre-publication, chỉ dùng cá nhân ✅. Ghi chú cũ chỉ trỏ T2 (ch.5) và T5 (ch.7) | Thêm T1 (ch.2–4) và T3 (ch.6) |
| `blitzstein` | URL cũ `projects.iq.harvard.edu/stat110` trả 403 với bot; trang khoá học đã chuyển sang `stat110.hsites.harvard.edu`; sách bản 2 đọc miễn phí tại `probabilitybook.net` ✅ | Đổi URL, thêm mục `stat110` |
| `wasserman` | `free: false` là đúng; 24 chương, khoá CMU 36-705 chỉ đi ch.1–12 ✅ | Cập nhật ghi chú |
| `boyd` | Sống. Bài tập bổ sung nằm ở GitHub `cvxgrp`, **không có đáp án** ✅; trang EE364a hiện không còn link video công khai ✅ | Cập nhật ghi chú, thêm `ee364a`, `cvx-extra`, `cvxpy` |
| `lebl`, `durrett`, `cmu-36705`, `bubeck` | Ghi chú cũ dùng cách nói "mở rộng" và tên giai đoạn, không còn hợp với hướng học suốt đời | Viết lại ghi chú theo tầng Chiều sâu và chương cụ thể (`id` không đổi) |
| `esl` | `check_links.py` báo HỎNG (URLError). `curl` cũng không kết nối được tới `hastie.su.domains` (hết thời gian chờ ~21 giây, thử nhiều lần); link `web.stanford.edu/~hastie/...` trả 302 nhưng đích đến không tới được | **Chưa sửa**: mở bằng trình duyệt để biết hỏng thật hay do mạng ở máy này |

Đã thêm 42 mục mới (T0–T5), tất cả có `subject` gồm `math`. Thư viện từ 32 lên 74 tài liệu, 50 thuộc nhóm Toán. Kết quả `check_links.py` sau khi thêm: 268 link, 1 hỏng (`esl`), 35 ở mức "không xác định" (403 do chặn bot, trong đó có `stat110`).

### 3.3 Nguồn tầng Chiều sâu mới

| `id` | Nguồn | Dùng cho | Truy cập | Kiểm chứng |
|---|---|---|---|---|
| `wilf-gf` | Wilf, *generatingfunctionology* | T0 hàm sinh (5 chương) | Miễn phí, PDF của tác giả | ✅ mục lục 5 chương |
| `treil-ladw` | Treil, *Linear Algebra Done Wrong* (bản 2026-08-31) | T1: Sylvester, đối ngẫu, tensor, Jordan; góc nhìn thứ hai cho Axler | Miễn phí, PDF của tác giả | ✅ mục lục và mục con ch.4, 6–9 |
| `mit-18100a` | MIT 18.100A Real Analysis (Fall 2020) | T2: giải tích chặt chẽ, 25 buổi có video | Miễn phí | ✅ danh sách 25 buổi |
| `lebl` | Lebl, *Basic Analysis*, tập I và II | T2: giải tích, không gian metric, nhiều biến chặt chẽ | Miễn phí | ✅ mục lục cả hai tập |
| `mit-18600` | MIT 18.600 (Fall 2019, Sheffield) | T3: góc nhìn thứ hai; entropy, martingale | Miễn phí | ✅ danh sách 40 buổi; trang liệt kê lời giải bài thi |
| `seeing-theory` | Seeing Theory (Brown) | T3, T4: trực giác tương tác | Miễn phí | ✅ 6 chương |
| `mira` | Axler, *Measure, Integration & Real Analysis* | T3: độ đo, tích phân, xác suất theo độ đo | Miễn phí (CC BY-NC) | ✅ mục lục 12 chương; số chương suy ra từ thứ tự |
| `hdp` | Vershynin, *High-Dimensional Probability* (bản 2) | T3: tập trung đo lường | Miễn phí, PDF của tác giả | ✅ mục lục; có gợi ý bài tập |
| `lpw` | Levin & Peres, *Markov Chains and Mixing Times* (bản 2) | T3: thời gian trộn | Miễn phí, PDF của tác giả | ✅ mục lục; Phụ lục D lời giải bài chọn lọc |
| `mackay-itila` | MacKay, *Information Theory, Inference, and Learning Algorithms* | T3: entropy, KL, so sánh mô hình | Miễn phí, chỉ xem trên màn hình | ✅ mục lục 50 chương |
| `shalizi-ada` | Shalizi, *Advanced Data Analysis from an Elementary Point of View* | T4: phi tham số, nhân quả | Miễn phí, PDF của tác giả | ✅ mục lục 24 chương |
| `hernan-robins` | Hernán & Robins, *Causal Inference: What If* | T4: suy diễn nhân quả | Miễn phí, PDF của tác giả (bản 2026-08-19) | ✅ mục lục 23 chương |
| `bda3` | Gelman và cộng sự, *Bayesian Data Analysis* (bản 3) | T4: mô hình Bayes | Miễn phí cho mục đích phi thương mại | ✅ chương 5, 6, 9, 10, 11, 15, 16, 21 (trang đầu chương) |
| `rethinking` | McElreath, *Statistical Rethinking* (bản 2) | T4: bài giảng và mã nguồn | Sách trả phí; video và mã công khai | ✅ trang; chưa dùng số chương |
| `ssbd` | Shalev-Shwartz & Ben-David, *Understanding Machine Learning* | T4: lý thuyết học; T5: SGD | Miễn phí, PDF của tác giả | ✅ mục lục 31 chương |
| `bach-ltfp` | Bach, *Learning Theory from First Principles* | T4, T5: ERM, tối ưu cho ML | Miễn phí, PDF | ✅ mục lục; số chương theo thứ tự |

### 3.4 Sách trả phí kinh điển (◐, theo hiểu biết của mình, chưa mở trang nguồn)

Đọc khi cần góc nhìn thứ hai hoặc nhiều bài tập hơn; chưa thêm vào thư viện vì chưa có nguồn miễn phí để kiểm tra.

- Rudin, *Principles of Mathematical Analysis*, cho T2 giải tích chặt chẽ.
- Billingsley, *Probability and Measure*, cho T3 xác suất theo độ đo.
- Casella & Berger, *Statistical Inference*, cho T4.
- Cover & Thomas, *Elements of Information Theory*, cho `entropy-kl`.
- Nocedal & Wright, *Numerical Optimization*, cho T5.
- Pearl, *Causality*, cho `causal-potential-outcomes`.

## 4. Roadmap theo module

Cột **★** theo `docs/design.md`: ★ nhận biết, ★★ tự làm, ★★★ trở lên chứng minh được; tầng Chiều sâu thường ★★★★. **Tiên quyết** dùng `id` cùng module; tiên quyết khác module viết dạng `T1·la-eigen`. Dưới mỗi bảng, **Làm** là mẫu cho checkpoint (chỉ tick khi có đầu ra kiểm chứng được) và **Hiểu** là câu hỏi tự kiểm. Mình đã tự kiểm tính đúng toán học của từng câu hỏi nhưng chưa có người khác duyệt, và tài liệu không kèm đáp án.

### 4.0 Thứ tự theo phụ thuộc (không gắn lịch)

Quy tắc: mọi tiên quyết của một chủ đề nằm ở cùng tầng hoặc tầng trước (đã kiểm bằng chương trình). Trong một tầng có thể học song song các module. Tầng chính không phụ thuộc vào tầng Chiều sâu.

| Tầng | Nội dung | Chủ đề |
|---|---|---|
| A | Nền | T0 Nền tảng: `logic`, `sets`; T0 Phương pháp chứng minh: `direct-proof`, `contra-proof`, `iff-sets`, `disproof`, `induction`; T1a · Tính toán: `la-geometry`, `la-elimination`, `la-subspaces`, `la-orthogonality`, `la-determinants` |
| B | Cấu trúc, phổ, giải tích nhiều biến | T0 Cấu trúc: `relations`, `functions`, `cardinality`; T0 Chứng minh trong CS: `invariants`; T1b · Phổ và SVD: `la-eigen`, `la-symmetric-pd`, `la-svd`; T2 Giải tích nhiều biến: `calc-review`, `mv-vectors-curves`, `mv-partial-derivatives`, `mv-chain-taylor`, `mv-optimization`, `mv-integration` |
| C | Chứng minh tuyến tính, matrix calculus, xác suất | T1b · Chứng minh (Axler): `la-vector-spaces`, `la-linear-maps`, `la-eigen-proof`, `la-inner-product`, `la-spectral`; T2 Matrix calculus: `derivative-linear-operator`, `matrix-calculus`, `autodiff-backprop`; T3 Rời rạc: `prob-counting`, `cond-prob`, `rv-discrete`, `expectation`; T3 Liên tục: `continuous-rv`, `moments-mgf`, `joint-distributions`, `transformations`; T3 Điều kiện và giới hạn: `conditional-expectation`, `inequalities-limits`, `markov-chains` |
| D | Thống kê và tối ưu | T4 Nền thống kê: `stat-models`, `bootstrap`; T4 Suy diễn: `estimation-mle`, `hypothesis-testing`, `bayesian-inference`; T4 Ứng dụng: `regression-inference`, `causal-ab`; T5 Lồi: `convex-sets`, `convex-functions`, `convex-problems`, `duality-kkt`; T5 Thuật toán: `gradient-methods`, `sgd-ml-optimization` |
| E | Chiều sâu | Mỗi chủ đề mở khi đủ tiên quyết của nó; thứ tự gợi ý theo các mạch ở mục 5. T0: `asymptotics-recurrences`, `graph-proofs`, `calc-proofs`, `generating-functions`; T1: `la-numerical`, `la-jordan`, `la-dual-tensors`; T2: `vector-calculus`, `analysis-rigor`, `metric-spaces`, `multivariable-analysis`; T3: `mcmc-poisson`, `prob-ml-bridge`, `entropy-kl`, `concentration-hdp`, `markov-mixing`, `measure-integration`, `prob-measure`, `martingales`; T4: `decision-theory`, `pca-glm`, `stat-theory`, `nonparametric-modeling`, `bayesian-modeling`, `causal-potential-outcomes`, `learning-theory`; T5: `constrained-interior-point`, `convex-applications`, `nonconvex-landscape`, `convergence-proofs` |

### T0 · Tư duy chứng minh

**Mức đích L3.** 15 chủ đề, trong đó 4 ở tầng Chiều sâu.

Book of Proof (miễn phí, đáp án bài lẻ) làm trục; Velleman đọc song song khi cần thủ tục có cấu trúc cho logic lượng từ; MIT 6.1200J cho phần chứng minh trong CS. Đã bỏ khỏi T0: số học (MCS buổi 8–10) và đếm (BoP ch.3, MCS buổi 15–17) vì đã có ở Thuật toán; xác suất (MCS buổi 18–24) sang T3. Tầng Chiều sâu biến "viết được chứng minh" thành "dùng chứng minh để hiểu cấu trúc": đệ quy và tiệm cận, đồ thị, giới hạn, hàm sinh.

| Nguồn | Vai trò | Truy cập | Kiểm chứng |
|---|---|---|---|
| Hammack, *Book of Proof* 3.3 | Trục: 14 chương, đáp án bài lẻ ở cuối sách | Miễn phí (CC BY-NC-ND) | ✅ mục lục, số trang |
| MIT 6.1200J (Spring 2024) + sách MCS của Lehman–Leighton–Meyer | Bất biến, quy nạp mạnh, đồ thị, truy hồi. 24 buổi, 6 đơn vị | Miễn phí (sách CC BY-SA) | ✅ danh sách buổi và mục sách. OCW không liệt kê lời giải problem set |
| Velleman, *How to Prove It* 3e (2019) | Song song: logic và cấu trúc chứng minh | Trả phí | ✅ ấn bản; ◐ tên chương |
| Sundstrom, *Mathematical Reasoning* | Bài tập thêm nếu cần | Miễn phí (GVSU ScholarWorks) | ✅ tiêu đề; ◐ giấy phép |
| Wilf, *generatingfunctionology* | Chiều sâu: hàm sinh | Miễn phí (PDF của tác giả) | ✅ mục lục 5 chương |

**Nền tảng**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 1 | `logic` | Logic mệnh đề và lượng từ | BoP ch.2 (tr.46–76); đọc song song Velleman ch.1–2 | ★ | — |
| 2 | `sets` | Tập hợp | BoP ch.1 (tr.15–45) | ★★ | logic |

- `logic` — **Làm:** Lập bảng chân trị; viết đúng phủ định của 8 mệnh đề có ∀/∃, đối chiếu đáp án bài lẻ. **Hiểu:** Vì sao ∀x∃y P khác ∃y∀x P? Cho một P mà một vế đúng, vế kia sai. Vì sao "mọi phần tử của ∅ đều thoả P" luôn đúng?
- `sets` — **Làm:** Giải đúng bài lẻ ch.1 (tích Descartes, tập con, tập lũy thừa), đối chiếu đáp án. **Hiểu:** Điều gì hỏng nếu cho phép "tập của mọi tập" (nghịch lý Russell)? Giải thích vì sao tập con phải được định nghĩa bằng một điều kiện trên tập đã có.

**Phương pháp chứng minh**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 3 | `direct-proof` | Chứng minh trực tiếp và xét trường hợp | BoP ch.4 (tr.125–139) | ★★ | logic, sets |
| 4 | `contra-proof` | Phản đảo và phản chứng | BoP ch.5–6 (tr.140–158); MCS buổi 2 (§1.8–1.9) | ★★★ | direct-proof |
| 5 | `iff-sets` | Mệnh đề hai chiều, tồn tại–duy nhất, chứng minh về tập hợp | BoP ch.7–8 (tr.159–183) | ★★ | contra-proof, sets |
| 6 | `disproof` | Bác bỏ và phản ví dụ | BoP ch.9 (tr.184–191) | ★★ | direct-proof |
| 7 | `induction` | Quy nạp, quy nạp mạnh, thứ tự tốt | BoP ch.10 (tr.192–212); MCS buổi 2–3 (§5.1–5.3) | ★★★ | direct-proof |

- `direct-proof` — **Làm:** Viết 6 chứng minh về chẵn lẻ, chia hết, bất đẳng thức, không nhìn sách. **Hiểu:** Khi nào "không mất tính tổng quát" là hợp lệ? Lấy một chứng minh dùng nó và chỉ ra tính đối xứng nào cho phép.
- `contra-proof` — **Làm:** Tự chứng minh √2 vô tỉ và có vô hạn số nguyên tố; nêu khi nào phản đảo gọn hơn phản chứng. **Hiểu:** Phản đảo và phản chứng khác nhau thế nào về cấu trúc logic? Chứng minh một mệnh đề bằng cả hai cách và nói cách nào ít bước hơn, vì sao.
- `iff-sets` — **Làm:** Chứng minh A⊆B ⟺ A∩B=A; chứng minh tồn tại và duy nhất nghiệm cho 2 phương trình. **Hiểu:** Vì sao tồn tại và duy nhất phải chứng minh độc lập? Cho một ví dụ có tồn tại mà không duy nhất, và một ví dụ duy nhất mà không tồn tại.
- `disproof` — **Làm:** 5 mệnh đề sai kèm phản ví dụ nhỏ nhất; nêu dạng phủ định của từng mệnh đề. **Hiểu:** Một phản ví dụ chứng minh được gì, và việc đúng với nhiều trường hợp đầu chứng minh được gì? Thử n²+n+41 với n = 0, 1, 2, …
- `induction` — **Làm:** Chứng minh 6 mệnh đề bằng quy nạp (có 1 quy nạp mạnh); tìm lỗi trong 1 chứng minh quy nạp sai; chứng minh tính đúng của một vòng lặp đơn giản. **Hiểu:** Quy nạp đúng nhờ tính chất nào của ℕ (thứ tự tốt)? Trong "chứng minh" mọi con ngựa cùng màu, bước nào hỏng và với n nào?

**Cấu trúc**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 8 | `relations` | Quan hệ tương đương và thứ tự | BoP ch.11 (tr.213–234) | ★★ | sets |
| 9 | `functions` | Hàm, đơn ánh, toàn ánh, song ánh | BoP ch.12 (tr.235–255) | ★★ | relations |
| 10 | `cardinality` | Lực lượng tập hợp, đường chéo Cantor | BoP ch.14 (tr.281–303) | ★★★ | functions |

- `relations` — **Làm:** Chứng minh một quan hệ là tương đương; mô tả các lớp tương đương của đồng dư mod n. **Hiểu:** Chứng minh hai chiều: quan hệ tương đương ⟷ phân hoạch. Vì sao định nghĩa phép toán trên các lớp tương đương phải kiểm tra tính xác định (well-defined)?
- `functions` — **Làm:** Chứng minh một hàm là song ánh và tìm hàm ngược; dùng song ánh chứng minh một đẳng thức đếm. **Hiểu:** Chứng minh: f đơn ánh ⟺ có g với g∘f = id (miền khác rỗng), và f toàn ánh ⟺ có g với f∘g = id. Chiều nào buộc phải chọn một phần tử từ mỗi tạo ảnh ngược, và vì sao đó là vấn đề với tập vô hạn?
- `cardinality` — **Làm:** Viết lại đường chéo Cantor; chứng minh ℚ đếm được và P(ℕ) không đếm được. **Hiểu:** Chứng minh |A| < |P(A)| cho mọi tập A mà không giả sử A đếm được. Hệ quả gì về số "cỡ vô hạn"?

**Chứng minh trong CS**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 11 | `invariants` | Bất biến và máy trạng thái | MCS buổi 4 (chương State Machines bản cập nhật); nền: BoP ch.10 | ★★★ | induction |

- `invariants` — **Làm:** Chứng minh bất biến cho 3 bài (Euclid, một trò chơi chuyển trạng thái, vòng lặp tìm max); viết bất biến cho một thuật toán ở Thuật toán (ví dụ hai con trỏ). **Hiểu:** Bất biến khác "điều kiện đúng ở mỗi bước" ở chỗ nào? Vì sao bất biến + điều kiện dừng ⟹ đúng đắn, và điều kiện khởi tạo đóng vai trò gì?

**Chiều sâu**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 12 | `asymptotics-recurrences` | Tổng, tiệm cận và truy hồi | MCS buổi 5–7 (§14.1–14.7, §22.1–22.5 bỏ §22.4) | ★★★ | induction |
| 13 | `graph-proofs` | Chứng minh về đồ thị: tô màu, ghép cặp, cây, DAG | MCS buổi 11–14 (§12.1–12.3, 12.5–12.9, 12.11; §10.1–10.2, 10.5) | ★★★ | induction |
| 14 | `calc-proofs` | Chứng minh giải tích ε–δ | BoP ch.13 (tr.256–280) | ★★★ | direct-proof, contra-proof |
| 15 | `generating-functions` | Hàm sinh | Wilf ch.1 (§1.1–1.6), ch.2 (§2.1–2.3: chuỗi hình thức, hàm sinh thường và hàm sinh mũ) | ★★★ | induction |

- `asymptotics-recurrences` — **Làm:** Giải 3 truy hồi (merge sort, Karatsuba, Fibonacci) và chứng minh cận bằng quy nạp. Trùng một phần với `complexity` ở Thuật toán. **Hiểu:** Vì sao giả thuyết quy nạp thường phải mạnh hơn mục tiêu? Thử chứng minh T(n) ≤ cn cho T(n) = 2T(⌊n/2⌋) + 1 và xem nó hỏng ở đâu, rồi sửa.
- `graph-proofs` — **Làm:** Chứng minh cây n đỉnh có n−1 cạnh bằng 2 cách; chứng minh điều kiện Hall. Trùng một phần với `graph-basic` ở Thuật toán. **Hiểu:** Chứng minh quy nạp "bỏ một lá" cần bổ đề gì (cây luôn có lá)? Chứng minh bổ đề đó, và nói điều gì sai nếu đồ thị có chu trình.
- `calc-proofs` — **Làm:** Chứng minh một giới hạn bằng định nghĩa ε–δ. Cầu nối sang T2 `analysis-rigor`. **Hiểu:** Viết đúng phủ định của "f liên tục" bằng ∃/∀, rồi dùng nó chứng minh 1/x không liên tục đều trên (0, 1) dù liên tục tại mọi điểm.
- `generating-functions` — **Làm:** Giải truy hồi Fibonacci và bài đếm cách đổi tiền bằng hàm sinh; chứng minh một đồng nhất tổ hợp bằng cách so sánh hệ số. **Hiểu:** Hàm sinh là chuỗi hình thức chứ không phải hàm: khi nào không cần quan tâm hội tụ, khi nào phải? Suy ra công thức đóng của Fibonacci và chỉ ra bước nào dùng phân thức từng phần.

Kỹ thuật chứng minh: trực tiếp, xét trường hợp, phản đảo, phản chứng, quy nạp (thường, mạnh, thứ tự tốt), tồn tại–duy nhất, song ánh, đường chéo, bất biến, phản ví dụ.

Kiểm tra cuối module (đề xuất): Claude ra 2 bài tính, 1 câu chứng minh và 2 câu từ dòng **Hiểu** của các chủ đề đã học (phép thử 3–5); chấm theo L0–L3; đạt khi từ mức L3 trở lên.

Lưu ý: Chủ đề thứ 7 là `induction`, khớp với tham chiếu "T0.7" đã có trong `content-src/algorithms/tier0.yaml` (chủ đề `recursion`).

### T1 · Đại số tuyến tính

**Mức đích L3.** 16 chủ đề, trong đó 3 ở tầng Chiều sâu.

Chia theo ghi chú trong `references.yaml` (Strang = "phần tính toán", Axler = "phần chứng minh") và theo tên T1a trong tài liệu thiết kế. Việc chia T1a = 5 chủ đề đầu, T1b = phần còn lại là **suy luận của mình**, bạn đổi được. Tầng Chiều sâu dùng Treil làm góc nhìn thứ hai cho Axler: Treil đi từ ma trận sang toán tử và có đủ Jordan, đối ngẫu, tensor.

| Nguồn | Vai trò | Truy cập | Kiểm chứng |
|---|---|---|---|
| Strang, *Introduction to Linear Algebra* + MIT 18.06 / 18.06SC | Trục T1a: 34 buổi, bài giải, bài thi có đáp án (18.06SC) | Video miễn phí; sách trả phí | ✅ danh sách 34 buổi; video quay 1999 |
| Hefferon, *Linear Algebra* | Nguồn bài tập **có đáp án đầy đủ** để tự chấm | Miễn phí | ✅ trang chính; đáp án có trong bộ phân phối (kết quả tìm kiếm) |
| 3Blue1Brown, *Essence of linear algebra* | Xem trước lấy hình dung hình học | Miễn phí | ✅ trang; ◐ độ dài |
| Axler, *Linear Algebra Done Right* 4e | Trục T1b: chứng minh | Miễn phí (CC BY-NC) | ✅ truy cập; ◐ tên chương |
| MIT 18.065 (Strang, 2018) | Cầu nối ML: SVD, hạng thấp, tối ưu; 36 buổi, buổi 28–29 không có video | Miễn phí | ✅ danh sách buổi |
| Deisenroth, Faisal, Ong, *MML* ch.2–4 | Bản tóm tắt hướng ML | Miễn phí (cá nhân) | ✅ cấu trúc chương |
| Treil, *Linear Algebra Done Wrong* (2026-08-31) | Chiều sâu: ch.6 Schur/phổ/SVD, ch.7 Sylvester, ch.8 đối ngẫu/tensor, ch.9 Jordan | Miễn phí (PDF của tác giả) | ✅ mục lục và mục con |

**T1a · Tính toán**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 1 | `la-geometry` | Hình học của hệ tuyến tính, vector và ma trận | 18.06 buổi 1; Strang ch.1; trước đó xem 3Blue1Brown (tuỳ chọn) | ★ | — |
| 2 | `la-elimination` | Khử Gauss, phân rã LU, nghịch đảo, hoán vị | 18.06 buổi 2–5; Strang ch.2 | ★★ | la-geometry |
| 3 | `la-subspaces` | Không gian con, hạng và 4 không gian con cơ bản | 18.06 buổi 5–11; Strang ch.3 | ★★★ | la-elimination |
| 4 | `la-orthogonality` | Trực giao, chiếu, bình phương tối thiểu, Gram–Schmidt và QR | 18.06 buổi 14–17; Strang ch.4 | ★★★ | la-subspaces |
| 5 | `la-determinants` | Định thức | 18.06 buổi 18–20; Strang ch.5 | ★★ | la-elimination |

- `la-geometry` — **Làm:** Vẽ nghiệm hệ 2×2 và 3×3 theo hàng và theo cột; nhân ma trận bằng 4 cách. **Hiểu:** Hệ Ax = b nhìn theo hàng (giao các siêu phẳng) và theo cột (tổ hợp các cột) cho cùng nghiệm. Vì sao có nghiệm ⟺ b nằm trong không gian cột?
- `la-elimination` — **Làm:** Tự cài LU (có và không có pivot) bằng NumPy, kiểm bằng `scipy.linalg.lu`; giải đúng bài lẻ ch.2. **Hiểu:** LU không hoán vị thất bại với ma trận khả nghịch nào? Vì sao pivot nhỏ làm sai số bùng nổ và pivot từng phần khắc phục thế nào?
- `la-subspaces` — **Làm:** Tìm cơ sở và số chiều của 4 không gian con cho ma trận 4×5 bằng tay và NumPy; chứng minh rank–nullity ở dạng ma trận. **Hiểu:** Giải thích bằng lời vì sao hạng hàng = hạng cột (đừng chỉ nói "khử Gauss cho thấy"). Bốn không gian con liên hệ với nhau thế nào (trực giao bù)?
- `la-orthogonality` — **Làm:** Suy ra phương trình chuẩn AᵀAx̂ = Aᵀb; cài QR bằng Gram–Schmidt; khớp một đường thẳng bằng 3 cách. **Hiểu:** Nghiệm bình phương tối thiểu là chiếu của b lên C(A): chứng minh bằng hình học (phần dư ⟂ C(A)) và bằng giải tích (gradient = 0), rồi so sánh. Khi nào AᵀA không khả nghịch và nghiệm khi đó thế nào?
- `la-determinants` — **Làm:** Dùng 3 tính chất định nghĩa suy ra công thức cofactor; tính diện tích và thể tích bằng định thức. **Hiểu:** Vì sao det là hàm duy nhất thoả ba tính chất định nghĩa? Giải thích hình học vì sao |det| là hệ số co giãn thể tích.

**T1b · Phổ và SVD**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 6 | `la-eigen` | Trị riêng, chéo hoá, lũy thừa Aᵏ, exp(At) | 18.06 buổi 21–23; Strang ch.6 (6.1–6.3) | ★★★ | la-determinants, la-subspaces |
| 7 | `la-symmetric-pd` | Ma trận đối xứng và xác định dương | 18.06 buổi 25; Strang ch.6 (6.4–6.5) | ★★★ | la-eigen |
| 8 | `la-svd` | SVD, xấp xỉ hạng thấp, giả nghịch đảo, PCA | Strang ch.7; 18.065 buổi 6–7 | ★★★ | la-symmetric-pd |

- `la-eigen` — **Làm:** Chéo hoá ma trận Fibonacci ra công thức đóng; tìm trạng thái dừng của một ma trận Markov. Nối với `number-theory-advanced` ở Thuật toán. **Hiểu:** Vì sao Aᵏx = λᵏx giải thích hành vi dài hạn của xₖ₊₁ = Axₖ? Khi A không chéo hoá được, hành vi thay đổi thế nào (xuất hiện thừa số k)?
- `la-symmetric-pd` — **Làm:** Chứng minh trị riêng thực và vector riêng trực giao; nêu và dùng 4 cách kiểm tra xác định dương. **Hiểu:** Vì sao ma trận đối xứng thực luôn có trị riêng thực? Vì sao "xác định dương" ⟺ "xᵀAx có đúng một cực tiểu", và nối với Hessian thế nào?
- `la-svd` — **Làm:** Suy ra SVD từ AᵀA; phác thảo chứng minh Eckart–Young; cài PCA bằng SVD và so với scikit-learn. **Hiểu:** SVD khác chéo hoá ở đâu, và vì sao tồn tại với mọi ma trận (kể cả không vuông)? Vì sao xấp xỉ hạng k tốt nhất giữ k giá trị kỳ dị lớn nhất (Eckart–Young)?

**T1b · Chứng minh (Axler)**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 9 | `la-vector-spaces` | Không gian vector trừu tượng, span, độc lập, cơ sở, số chiều | Axler ch.1–2 | ★★★ | la-subspaces, T0·induction |
| 10 | `la-linear-maps` | Ánh xạ tuyến tính, null/range, rank–nullity, ma trận của ánh xạ | Axler ch.3 | ★★★ | la-vector-spaces |
| 11 | `la-eigen-proof` | Không gian bất biến, trị riêng, chéo hoá (chứng minh) | Axler ch.5; đọc lướt ch.4 (đa thức) | ★★★ | la-linear-maps, la-eigen |
| 12 | `la-inner-product` | Không gian tích trong, Gram–Schmidt, chiếu trực giao | Axler ch.6 | ★★★ | la-linear-maps, la-orthogonality |
| 13 | `la-spectral` | Toán tử tự liên hợp, định lý phổ, SVD (chứng minh) | Axler ch.7 | ★★★ | la-inner-product, la-eigen-proof, la-svd |

- `la-vector-spaces` — **Làm:** Chứng minh: độ dài tập độc lập tuyến tính ≤ độ dài tập span; dim(U+W) = dim U + dim W − dim(U∩W). **Hiểu:** Nêu một không gian vector không phải ℝⁿ (đa thức, hàm) và chứng minh nó có hay không hữu hạn chiều. Cơ sở luôn tồn tại, nhưng vì sao "cơ sở đẹp" thì không duy nhất?
- `la-linear-maps` — **Làm:** Chứng minh định lý cơ bản của ánh xạ tuyến tính; đổi cơ sở; chứng minh hạng hàng bằng hạng cột. **Hiểu:** Ma trận của ánh xạ phụ thuộc cơ sở còn ánh xạ thì không: minh hoạ bằng ví dụ. rank–nullity nói gì về "thông tin bị mất" khi áp dụng ánh xạ?
- `la-eigen-proof` — **Làm:** Chứng minh mọi toán tử trên không gian phức hữu hạn chiều có trị riêng; chứng minh điều kiện cần và đủ để chéo hoá. **Hiểu:** Vì sao toán tử trên ℝ có thể không có trị riêng (phép quay) còn trên ℂ luôn có? Cách chứng minh kiểu Axler (không dùng định thức) dựa vào sự kiện nào?
- `la-inner-product` — **Làm:** Chứng minh Cauchy–Schwarz và bất đẳng thức tam giác; chứng minh chiếu trực giao cho khoảng cách nhỏ nhất. **Hiểu:** Cauchy–Schwarz là hệ quả của tính chất nào (phép chiếu, hay tính xác định dương)? Cho một tích trong trên không gian hàm và kiểm các tiên đề.
- `la-spectral` — **Làm:** Chứng minh định lý phổ (thực và phức); suy ra SVD cho toán tử bất kỳ và đối chiếu với `la-svd`. **Hiểu:** Vì sao tự liên hợp ⟹ có cơ sở trực chuẩn gồm vector riêng, còn ma trận chéo hoá được thì chưa chắc trực chuẩn? Cho phản ví dụ khi bỏ tính chuẩn tắc.

**Chiều sâu**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 14 | `la-numerical` | Chuẩn, số điều kiện, tính trị riêng và SVD bằng số | 18.065 buổi 8–12 | ★★ | la-svd |
| 15 | `la-jordan` | Cayley–Hamilton, không gian riêng suy rộng, dạng Jordan | Treil ch.9 (§1–5); Axler ch.8 | ★★★★ | la-eigen-proof, la-spectral |
| 16 | `la-dual-tensors` | Dạng song tuyến tính, không gian đối ngẫu, tensor | Treil ch.7 (§1–4: dạng toàn phương, luật quán tính Sylvester), ch.8 (§1, 4, 5: đối ngẫu, tensor); Axler ch.3 (3.F) và ch.9 | ★★★★ | la-linear-maps, la-inner-product |

- `la-numerical` — **Làm:** Giải bình phương tối thiểu bằng 4 cách và so độ ổn định trên ma trận Hilbert bằng NumPy. **Hiểu:** Khi nào giải bằng phương trình chuẩn mất độ chính xác mà QR thì không? Giải thích bằng κ(AᵀA) = κ(A)².
- `la-jordan` — **Làm:** Chứng minh Cayley–Hamilton; phân rã không gian thành các không gian riêng suy rộng; tính Aᵏ và exp(At) cho một khối Jordan 3×3. **Hiểu:** Chỉ ra một toán tử lũy linh không chéo hoá được và mô tả cấu trúc của nó qua các chuỗi vector. Số khối Jordan cho biết điều gì về hạng của (A − λI)?
- `la-dual-tensors` — **Làm:** Chứng minh dim V* = dim V và dựng cơ sở đối ngẫu; chứng minh luật quán tính Sylvester; viết một dạng toàn phương ở hai cơ sở và so ma trận. **Hiểu:** V* khác V ở chỗ nào khi chưa có tích trong, và vì sao toạ độ "biến đổi ngược" khi đổi cơ sở? Gradient là vector hay covector?

Loại bài: giải hệ và đọc nghiệm tổng quát; tìm cơ sở 4 không gian con; chiếu và bình phương tối thiểu; chéo hoá và tính Aᵏ; chứng minh với span, độc lập, số chiều; chứng minh qua định lý phổ; chuẩn tắc hoá bằng Jordan.

Kiểm tra cuối module (đề xuất): Claude ra 2 bài tính, 1 câu chứng minh và 2 câu từ dòng **Hiểu** của các chủ đề đã học (phép thử 3–5); chấm theo L0–L3; đạt khi từ mức L3 trở lên.

Lưu ý: Trang syllabus của 18.06 ghi tiên quyết là 18.02 (giải tích nhiều biến), trong khi T1 đứng trước T2 trong mạch này. Danh sách mục tiêu cùng trang (khử Gauss, không gian con, bình phương tối thiểu, định thức, trị riêng, SVD) không đòi giải tích nhiều biến, trừ phần exp(At) cần phương trình vi phân cơ bản. Đó là nhận định của mình từ danh sách mục tiêu chứ không phải khẳng định của MIT; nếu vướng ở buổi 23 thì ôn nhanh.

### T2 · Giải tích nhiều biến và matrix calculus

**Mức đích L3.** 13 chủ đề, trong đó 4 ở tầng Chiều sâu.

Đây là module thiếu nguồn nhất ở tầng chính. 18.02SC (thiết kế cho tự học, 4 đơn vị, có bài thi từng đơn vị) lo giải tích nhiều biến; 18.S096 (Edelman & Johnson) lo matrix calculus theo cách "đạo hàm là ánh xạ tuyến tính" nên chứng minh được chứ không chỉ tra bảng. Tầng chính ở mức L3 nghĩa là chứng minh được các đồng nhất đạo hàm ma trận. Tầng Chiều sâu dựng giải tích thực chặt chẽ (số thực, giới hạn, không gian metric, đạo hàm và tích phân nhiều biến) làm nền cho độ đo ở T3 và chứng minh hội tụ ở T5.

| Nguồn | Vai trò | Truy cập | Kiểm chứng |
|---|---|---|---|
| MIT 18.02SC Multivariable Calculus (Fall 2010) | Trục: Unit 1–4, tiên quyết 18.01 | Miễn phí | ✅ cấu trúc đơn vị |
| OpenStax *Calculus Volume 3* | Đọc song song, nhiều bài tập | Miễn phí | ✅ trang; ◐ số chương |
| MIT 18.S096 Matrix Calculus (IAP 2023) | Trục matrix calculus: 8 buổi, ghi chú đầy đủ (PDF), bài tập có đáp án | Miễn phí | ✅ buổi 1–8 và ghi chú ch.1–14 |
| Parr & Howard, arXiv 1802.01528 | Tóm tắt ngắn cho deep learning | Miễn phí | ✅ tiêu đề |
| MML ch.5 | Gradient, backprop, Taylor | Miễn phí (cá nhân) | ✅ cấu trúc; ◐ số mục |
| Baydin và cộng sự, JMLR 2018 | Autodiff xuôi/ngược | Miễn phí | ✅ tiêu đề |
| The Matrix Cookbook | Chỉ để tra, không để học | Miễn phí | ✅ truy cập |
| MIT 18.100A Real Analysis (Fall 2020) | Chiều sâu: 25 buổi có video, bài tập, bài thi | Miễn phí | ✅ danh sách 25 buổi; ◐ có lời giải hay không |
| Lebl, *Basic Analysis* tập I (ch.1–7) và II (ch.8–10) | Chiều sâu: giải tích, không gian metric, hàm ngược/hàm ẩn, tích phân bội, đổi biến | Miễn phí | ✅ mục lục cả hai tập; số mục suy ra từ thứ tự |
| MIT 18.01SC | Ôn giải tích một biến (chủ đề có điều kiện) | Miễn phí | ✅ tiêu đề |

**Giải tích nhiều biến**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 1 | `calc-review` | Ôn giải tích một biến (có điều kiện) | 18.01SC hoặc OpenStax Calculus Vol.1 | ★ | — |
| 2 | `mv-vectors-curves` | Vector, đường cong tham số, hình học trong ℝ³ | 18.02SC Unit 1 phần A, C (bỏ phần B, đã có ở T1); OpenStax Vol.3 ch.2–3 | ★★ | T1·la-geometry |
| 3 | `mv-partial-derivatives` | Đạo hàm riêng, gradient, đạo hàm theo hướng, xấp xỉ tuyến tính | 18.02SC Unit 2 phần A–B; OpenStax Vol.3 ch.4 | ★★ | mv-vectors-curves |
| 4 | `mv-chain-taylor` | Quy tắc dây chuyền nhiều biến, Taylor bậc hai, Hessian | 18.02SC Unit 2 phần B; MML 5.2, 5.7–5.8 | ★★★ | mv-partial-derivatives |
| 5 | `mv-optimization` | Cực trị, điểm yên ngựa, nhân tử Lagrange | 18.02SC Unit 2 phần A, C | ★★★ | mv-chain-taylor |
| 6 | `mv-integration` | Tích phân bội và đổi biến bằng định thức Jacobi | 18.02SC Unit 3 phần A, Unit 4 phần A | ★★ | mv-partial-derivatives |

- `calc-review` — **Làm:** Chỉ làm nếu bài kiểm tra đầu vào dưới L2; đạt khi tính đúng đạo hàm, tích phân, Taylor của 10 hàm mẫu. **Hiểu:** Giải thích bằng hình, không bằng quy tắc, vì sao đạo hàm và tích phân là hai phép ngược nhau (định lý cơ bản).
- `mv-vectors-curves` — **Làm:** Giải đúng bài của 18.02SC Unit 1 và bài thi đơn vị; có đáp án trên OCW. **Hiểu:** Tích vô hướng và tích có hướng đo những đại lượng hình học nào? Đổi tham số hoá của một đường cong thì độ dài cung có đổi không, vì sao?
- `mv-partial-derivatives` — **Làm:** Tính gradient và mặt phẳng tiếp tuyến cho 8 hàm; giải thích vì sao gradient chỉ hướng tăng nhanh nhất. **Hiểu:** Có đạo hàm theo mọi hướng tại một điểm có đủ để khả vi không? Dựng phản ví dụ (gợi ý: x²y/(x⁴+y²)) và nêu điều kiện đủ.
- `mv-chain-taylor` — **Làm:** Chứng minh quy tắc dây chuyền dạng ma trận Jacobi; khai triển Taylor bậc 2 của log-sum-exp, kiểm bằng sai phân hữu hạn. **Hiểu:** Hessian cho biết gì về hình dạng cục bộ của hàm? Vì sao Taylor bậc hai là xấp xỉ bậc hai tốt nhất, với sai số cỡ ‖h‖³?
- `mv-optimization` — **Làm:** Phân loại điểm tới hạn bằng Hessian; giải bài cực đại entropy có ràng buộc bằng Lagrange (nối T5). **Hiểu:** Vì sao tại cực trị có ràng buộc thì ∇f song song với ∇g? Giải thích ý nghĩa của λ như "giá bóng", tức độ nhạy của giá trị tối ưu theo ràng buộc.
- `mv-integration` — **Làm:** Tính ∫e^(−x²)dx bằng tọa độ cực; đổi biến (u,v) với Jacobi cho 2 miền. Chuẩn bị cho T3 ch.7–8. **Hiểu:** Vì sao đổi biến cần |det J| chứ không phải det J hay J? Chứng minh cho phép biến đổi tuyến tính trước, rồi nêu ý tưởng cho phép biến đổi phi tuyến.

**Matrix calculus**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 7 | `derivative-linear-operator` | Đạo hàm là ánh xạ tuyến tính, ma trận Jacobi | 18.S096 buổi 1–2 (ghi chú ch.1–3) | ★★★ | mv-chain-taylor, T1·la-linear-maps |
| 8 | `matrix-calculus` | Gradient theo vector và ma trận; đạo hàm của det, vết, nghịch đảo | 18.S096 buổi 3–5; MML 5.3–5.5; Parr & Howard; tra Matrix Cookbook | ★★★ | derivative-linear-operator |
| 9 | `autodiff-backprop` | Vi phân tự động chế độ xuôi và ngược, backprop | 18.S096 buổi 2, 5, 8 (đồ thị tính toán); Baydin và cộng sự; MML 5.6 | ★★★ | matrix-calculus |

- `derivative-linear-operator` — **Làm:** Tính f′(A)[dA] cho f(A) = A³, A⁻¹, ‖A‖²_F; chuyển sang ma trận Jacobi bằng vec và Kronecker; kiểm bằng sai phân hữu hạn. **Hiểu:** Định nghĩa "khả vi" bằng ánh xạ tuyến tính xấp xỉ khác gì gradient và Jacobi theo toạ độ? Vì sao định nghĩa trừu tượng dùng được cho hàm của ma trận?
- `matrix-calculus` — **Làm:** Suy ra gradient của hàm mất mát hồi quy tuyến tính và logistic ở dạng ma trận, của log det X và tr(AXB); mỗi cái kèm kiểm sai phân. **Hiểu:** Vì sao ∇ₓ(xᵀAx) = (A + Aᵀ)x chứ không phải 2Ax? Điều gì đổi khi A đối xứng? Dùng cùng ý tưởng để suy ra ∇ log det X.
- `autodiff-backprop` — **Làm:** Cài autodiff ngược cho +, ×, exp, log và kiểm bằng sai phân; giải thích vì sao chế độ ngược rẻ khi nhiều đầu vào, một đầu ra. **Hiểu:** Vì sao chế độ ngược tính gradient của hàm vô hướng với chi phí cùng bậc với tính hàm, bất kể số tham số? Cái giá phải trả về bộ nhớ là gì? Liên hệ với phép chuyển vị.

**Chiều sâu**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 10 | `vector-calculus` | Trường vector, tích phân đường và mặt, Green–Stokes–Gauss | 18.02SC Unit 3 phần B–C, Unit 4 phần B–C | ★ | mv-integration |
| 11 | `analysis-rigor` | Giải tích chặt chẽ: số thực, dãy, liên tục, khả vi, tích phân Riemann | MIT 18.100A buổi 1–25; Lebl tập I ch.1–6; nền: T0·calc-proofs | ★★★★ | T0·calc-proofs |
| 12 | `metric-spaces` | Không gian metric: mở, đóng, đầy đủ, compact, điểm bất động co | Lebl tập I ch.7 (§7.1–7.6) | ★★★★ | analysis-rigor |
| 13 | `multivariable-analysis` | Giải tích nhiều biến chặt chẽ: đạo hàm, hàm ngược và hàm ẩn, đổi biến | Lebl tập II ch.8 (§8.3–8.5), ch.10 (§10.7 đổi biến) | ★★★★ | metric-spaces, derivative-linear-operator |

- `vector-calculus` — **Làm:** Phát biểu 3 định lý kèm 1 ví dụ mỗi định lý. **Hiểu:** Green, Stokes, Gauss là các trường hợp của một ý: tích phân của đạo hàm trên miền = tích phân trên biên. Phát biểu ý đó và kiểm một ví dụ cụ thể cho từng định lý.
- `analysis-rigor` — **Làm:** Chứng minh giá trị trung gian và Bolzano–Weierstrass từ tiên đề cận trên đúng; chứng minh định lý cơ bản của giải tích cho hàm liên tục. **Hiểu:** Vì sao tính đầy đủ của ℝ là điều ℚ thiếu? Dựng một dãy hữu tỉ Cauchy không hội tụ trong ℚ, rồi chỉ ra bước nào của Bolzano–Weierstrass dùng tiên đề cận trên đúng.
- `metric-spaces` — **Làm:** Chứng minh compact ⟺ mọi dãy có dãy con hội tụ (trong không gian metric); chứng minh định lý điểm bất động co (Banach). **Hiểu:** Vì sao "đóng và bị chặn" không đủ để compact trong không gian vô hạn chiều? Chỉ ra quả cầu đơn vị đóng của ℓ² không compact.
- `multivariable-analysis` — **Làm:** Chứng minh khả vi (theo nghĩa ánh xạ tuyến tính xấp xỉ) ⟹ đạo hàm riêng tồn tại và là ma trận Jacobi; phác thảo chứng minh định lý hàm ngược bằng ánh xạ co. **Hiểu:** Định lý hàm ngược/hàm ẩn cho biết khi nào giải được cục bộ một hệ phương trình phi tuyến. Vì sao điều kiện đó là "tuyến tính hoá" của câu hỏi về khả nghịch?

Loại bài: tính gradient/Hessian một hàm cụ thể; suy ra đạo hàm ma trận rồi kiểm bằng sai phân hữu hạn; đổi biến tích phân bằng Jacobi; Lagrange; viết autodiff; chứng minh trong không gian metric.

Kiểm tra cuối module (đề xuất): Claude ra 2 bài tính, 1 câu chứng minh và 2 câu từ dòng **Hiểu** của các chủ đề đã học (phép thử 3–5); chấm theo L0–L3; đạt khi từ mức L3 trở lên.

Lưu ý: `mv-integration` (đổi biến, Jacobi) là tiên quyết thật của T3 từ `joint-distributions` (B&H ch.7) trở đi.

### T3 · Xác suất

**Mức đích L3.** 19 chủ đề, trong đó 8 ở tầng Chiều sâu.

Trục: Blitzstein & Hwang (bản 2, miễn phí) kèm Stat 110. Stat 110 có Strategic Practice 11 bộ, mỗi bộ có lời giải, cộng lời giải các bài đánh dấu "s" trong sách (theo kết quả tìm kiếm, trang chặn bot nên mình chưa mở trực tiếp ◐). MIT RES.6-012 và MIT 18.600 là nguồn thứ hai khi cần góc nhìn khác. Tầng Chiều sâu có ba hướng: **thông tin** (entropy, KL), **độ chặt chẽ** (độ đo, xác suất theo độ đo, martingale), và **tập trung và trộn** (sub-Gaussian, thời gian trộn).

| Nguồn | Vai trò | Truy cập | Kiểm chứng |
|---|---|---|---|
| Blitzstein & Hwang, *Introduction to Probability* 2e | Trục: 13 chương | Miễn phí tại probabilitybook.net | ✅ bản miễn phí; ◐ tên chương |
| Harvard Stat 110 | Video, Strategic Practice có lời giải | Miễn phí | ◐ qua tìm kiếm; trang trả 403 cho bot |
| MIT RES.6-012 (Tsitsiklis, Jaillet) | Nguồn thứ hai | Miễn phí | ✅ giảng viên |
| MIT 18.600 (Fall 2019, Sheffield) | Nguồn thứ hai: 40 buổi, có entropy (33) và martingale (34–36); trang liệt kê lời giải bài thi | Miễn phí | ✅ danh sách 40 buổi |
| Seeing Theory (Brown) | Trực giác tương tác trước khi đọc | Miễn phí | ✅ 6 chương |
| Grinstead & Snell, *Introduction to Probability* | Phụ trợ, hợp để đọc chuỗi Markov | Miễn phí | ✅ truy cập |
| MML ch.6 | Gauss nhiều chiều, họ mũ | Miễn phí (cá nhân) | ✅ cấu trúc |
| MacKay, *Information Theory, Inference, and Learning Algorithms* | Chiều sâu: entropy, KL, thông tin tương hỗ | Miễn phí (xem trên màn hình) | ✅ mục lục 50 chương |
| Vershynin, *High-Dimensional Probability* (bản 2) | Chiều sâu: ch.2 sub-Gaussian/Hoeffding/Bernstein, ch.3 vector nhiều chiều | Miễn phí | ✅ mục lục; có gợi ý bài tập |
| Levin & Peres, *Markov Chains and Mixing Times* (bản 2) | Chiều sâu: ch.1, 4, 5, 12; Phụ lục D lời giải chọn lọc | Miễn phí | ✅ mục lục |
| Axler, *Measure, Integration & Real Analysis* | Chiều sâu: ch.2–3, 5, 7–8, 12 | Miễn phí (CC BY-NC) | ✅ mục lục 12 chương |
| Durrett, *Probability: Theory and Examples* 5e | Chiều sâu: ch.1 độ đo, ch.2 luật số lớn (Borel–Cantelli §2.3), ch.4 martingale (§4.8 định lý dừng) | Miễn phí (bản tác giả) | ✅ mục lục các chương |

**Rời rạc**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 1 | `prob-counting` | Không gian mẫu, định nghĩa ngây thơ, đếm | B&H ch.1 + bài giảng Stat 110 tương ứng | ★★ | T0·sets |
| 2 | `cond-prob` | Xác suất có điều kiện, Bayes, độc lập | B&H ch.2 | ★★★ | prob-counting |
| 3 | `rv-discrete` | Biến ngẫu nhiên rời rạc và các phân phối chuẩn | B&H ch.3 | ★★ | cond-prob |
| 4 | `expectation` | Kỳ vọng, tính tuyến tính, phương sai | B&H ch.4 | ★★★ | rv-discrete |

- `prob-counting` — **Làm:** Giải đúng 8 bài (ngày sinh, bao hàm–loại trừ, đếm bằng song ánh). Phần đếm trùng `combinatorics` ở Thuật toán: chỉ làm nhanh. **Hiểu:** Định nghĩa "đếm đều" hỏng khi nào? Cho ví dụ hai cách chọn "ngẫu nhiên" khác nhau cho cùng một câu hỏi (kiểu dây cung của Bertrand) và nói điều cần chỉ rõ.
- `cond-prob` — **Làm:** Suy ra Bayes và công thức xác suất toàn phần; giải Monty Hall và bài xét nghiệm dương tính giả; phân biệt độc lập đôi một và độc lập toàn phần. **Hiểu:** Giải thích Monty Hall bằng thông tin mà người dẫn chương trình tiết lộ. Giả định nào về hành vi của anh ta nếu đổi thì đáp án đổi?
- `rv-discrete` — **Làm:** Suy ra Binomial, Geometric, Poisson từ câu chuyện; chứng minh xấp xỉ Poisson. **Hiểu:** Biến ngẫu nhiên là hàm trên không gian mẫu. Nếu X, Y độc lập và cùng phân phối, vì sao X + Y và 2X khác phân phối (so phương sai của hai biến)? Điều đó cho thấy gì về sự khác nhau giữa "hai bản sao độc lập" và "cùng một biến nhân đôi"?
- `expectation` — **Làm:** Dùng biến chỉ thị và tuyến tính của kỳ vọng cho 5 bài (coupon collector, số điểm cố định của hoán vị…). **Hiểu:** Kỳ vọng của tổng bằng tổng kỳ vọng kể cả khi phụ thuộc. Dùng điều đó tính số điểm cố định kỳ vọng của hoán vị ngẫu nhiên, và giải thích vì sao phương sai thì không cộng được.

**Liên tục**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 5 | `continuous-rv` | Biến ngẫu nhiên liên tục: PDF, CDF, Uniform, Normal, Exponential | B&H ch.5 | ★★★ | expectation |
| 6 | `moments-mgf` | Moment và hàm sinh moment | B&H ch.6 | ★★★ | continuous-rv |
| 7 | `joint-distributions` | Phân phối đồng thời, biên, điều kiện, hiệp phương sai | B&H ch.7 | ★★★ | moments-mgf, T2·mv-integration |
| 8 | `transformations` | Đổi biến, tổng, tích chập, thống kê thứ tự | B&H ch.8 | ★★★ | joint-distributions, T2·mv-integration |

- `continuous-rv` — **Làm:** Chứng minh tính không nhớ của Exponential; dùng phổ quát của Uniform (universality) để mô phỏng một phân phối. **Hiểu:** Vì sao P(X = x) = 0 với biến liên tục mà pdf vẫn có thể lớn hơn 1? Giải thích ý nghĩa và đơn vị của mật độ.
- `moments-mgf` — **Làm:** Dùng MGF suy ra tổng hai Poisson độc lập là Poisson; tính moment của Normal. **Hiểu:** MGF xác định phân phối khi nào? Phân phối lognormal có mọi moment hữu hạn nhưng không được xác định bởi moment: bài học là gì?
- `joint-distributions` — **Làm:** Tính biên và điều kiện cho một mật độ đồng thời; chứng minh không tương quan chưa chắc độc lập (có phản ví dụ). **Hiểu:** Dựng phản ví dụ "không tương quan nhưng phụ thuộc" và nêu điều kiện (ví dụ Gauss đồng thời) khiến hai khái niệm trùng nhau. Vì sao hiệp phương sai chỉ đo quan hệ tuyến tính?
- `transformations` — **Làm:** Đổi biến bằng Jacobi cho (X,Y) → (X+Y, X/(X+Y)); suy ra quan hệ Beta–Gamma. **Hiểu:** Vì sao phân phối của tổng độc lập là tích chập, và MGF biến tích chập thành tích? Dùng điều đó giải thích vì sao tổng Gauss độc lập vẫn là Gauss.

**Điều kiện và giới hạn**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 9 | `conditional-expectation` | Kỳ vọng có điều kiện | B&H ch.9 | ★★★ | joint-distributions |
| 10 | `inequalities-limits` | Bất đẳng thức và định lý giới hạn | B&H ch.10 | ★★★ | conditional-expectation, moments-mgf |
| 11 | `markov-chains` | Chuỗi Markov | B&H ch.11; Grinstead & Snell (chương Markov) | ★★★ | conditional-expectation, T1·la-eigen |

- `conditional-expectation` — **Làm:** Chứng minh luật Adam và Eve; chứng minh E[Y ∣ X] là dự đoán tối ưu theo sai số bình phương. **Hiểu:** E[Y ∣ X] là một biến ngẫu nhiên (hàm của X), không phải một số. Chứng minh luật tháp, và giải thích vì sao nó là phép chiếu trực giao của Y lên các hàm của X (nối với `T1·la-orthogonality`).
- `inequalities-limits` — **Làm:** Chứng minh Markov, Chebyshev, Chernoff cho tổng Bernoulli; phát biểu LLN và CLT và kiểm bằng mô phỏng NumPy. **Hiểu:** Chebyshev đúng với mọi phân phối có phương sai hữu hạn nhưng yếu; Chernoff mạnh hơn nhờ giả thiết gì? Vì sao CLT không nói gì về đuôi xa, và điều đó quan trọng thế nào với kiểm định?
- `markov-chains` — **Làm:** Tìm phân phối dừng bằng đại số tuyến tính; liên hệ lũy thừa ma trận ở `number-theory-advanced`. **Hiểu:** Phân phối dừng là vector riêng trái ứng với trị riêng 1: vì sao luôn tồn tại với chuỗi hữu hạn, và điều kiện nào (bất khả quy, không tuần hoàn) đảm bảo chuỗi hội tụ về nó? Cho một ví dụ vô hạn không có phân phối dừng.

**Chiều sâu**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 12 | `mcmc-poisson` | MCMC và quá trình Poisson | B&H ch.12–13 | ★★★ | markov-chains |
| 13 | `prob-ml-bridge` | Phân phối cho ML: Gauss nhiều chiều, họ mũ | MML ch.6 | ★★★ | joint-distributions, T1·la-symmetric-pd |
| 14 | `entropy-kl` | Entropy, KL và thông tin tương hỗ | MacKay ch.2, ch.4, ch.8; MIT 18.600 buổi 33 | ★★★ | inequalities-limits |
| 15 | `concentration-hdp` | Tập trung của đại lượng ngẫu nhiên: sub-Gaussian, Hoeffding, Bernstein | Vershynin HDP ch.2 (§2.1–2.9), ch.3 (§3.1) | ★★★★ | inequalities-limits, moments-mgf |
| 16 | `markov-mixing` | Thời gian trộn của chuỗi Markov: coupling và khe phổ | Levin–Peres ch.1, ch.4, ch.5, ch.12; lời giải bài chọn lọc ở Phụ lục D | ★★★★ | markov-chains, T1·la-spectral |
| 17 | `measure-integration` | Độ đo và tích phân Lebesgue | Axler MIRA ch.2, ch.3, ch.5 (và ch.7–8 khi cần L² và Hilbert) | ★★★★ | T2·analysis-rigor, T2·metric-spaces |
| 18 | `prob-measure` | Xác suất theo độ đo | Durrett ch.1 (§1.1–1.7), ch.2 (§2.3 Borel–Cantelli, §2.4 luật mạnh); Axler MIRA ch.12 | ★★★★ | measure-integration, inequalities-limits |
| 19 | `martingales` | Martingale và định lý dừng | MIT 18.600 buổi 34–36; Durrett ch.4 (§4.1–4.2, §4.8) | ★★★★ | conditional-expectation, inequalities-limits |

- `mcmc-poisson` — **Làm:** Cài Metropolis–Hastings cho một phân phối 2 chiều và kiểm phân phối dừng. **Hiểu:** Vì sao Metropolis–Hastings chỉ cần biết mật độ đích "đến một hằng số"? Chứng minh cân bằng chi tiết ⟹ phân phối đích là dừng.
- `prob-ml-bridge` — **Làm:** Suy ra phân phối biên và điều kiện của Gauss nhiều chiều. **Hiểu:** Vì sao biên và điều kiện của Gauss nhiều chiều đều là Gauss, và kỳ vọng điều kiện là hàm tuyến tính của biến điều kiện? Hồi quy tuyến tính là gì trong ngôn ngữ đó?
- `entropy-kl` — **Làm:** Chứng minh KL ≥ 0 và H(X) ≤ log|X|; chứng minh MLE = cực tiểu KL(p̂ ‖ p_θ); tính thông tin tương hỗ của kênh nhị phân đối xứng bằng số. **Hiểu:** Vì sao KL ≥ 0 (qua Jensen) và không đối xứng? Giải thích vì sao cực đại likelihood, cực tiểu KL và cực tiểu cross-entropy là cùng một việc.
- `concentration-hdp` — **Làm:** Chứng minh Hoeffding bằng MGF; dùng Bernstein để cận xác suất sai của trung bình mẫu; mô phỏng chuẩn của vector Gauss n chiều tập trung quanh √n. **Hiểu:** Vì sao "sub-Gaussian" là lớp phân phối đúng cho bất đẳng thức kiểu Hoeffding? Giải thích bằng hình học vì sao trong chiều cao chuẩn của vector Gauss gần như không ngẫu nhiên.
- `markov-mixing` — **Làm:** Chứng minh cận trên thời gian trộn của bước ngẫu nhiên trên chu trình bằng coupling; tính khe phổ của nó và so với cận trên. **Hiểu:** Thời gian trộn đo gì, và vì sao đo khoảng cách đến phân phối dừng bằng total variation? Nối khe phổ của ma trận chuyển với tốc độ hội tụ.
- `measure-integration` — **Làm:** Chứng minh định lý hội tụ đơn điệu từ định nghĩa tích phân; dùng hội tụ trội để tính lim ∫fₙ cho một dãy cụ thể, và chỉ ra một dãy mà tích phân Riemann không hoán đổi được lim và ∫. **Hiểu:** Vì sao cần σ-đại số và không thể đo mọi tập con của ℝ (tập Vitali)? Tích phân Lebesgue khác Riemann ở chỗ nào, và vì sao định lý hội tụ cho phép đổi lim với ∫?
- `prob-measure` — **Làm:** Chứng minh bổ đề Borel–Cantelli thứ nhất; phát biểu chính xác hội tụ hầu chắc chắn và hội tụ theo xác suất và dựng một dãy hội tụ theo xác suất mà không hội tụ hầu chắc chắn. **Hiểu:** Không gian xác suất (Ω, F, P) tách "ngẫu nhiên" khỏi "thông tin": giải thích vì sao F mô hình hoá thông tin. Vì sao hai kiểu hội tụ ở trên khác nhau?
- `martingales` — **Làm:** Dùng định lý dừng tính xác suất phá sản của bước ngẫu nhiên đối xứng khi dừng lúc chạm −a hoặc b; chỉ ra điều kiện nào của định lý dừng bị vi phạm bởi chiến lược gấp đôi tiền cược. **Hiểu:** Martingale là "trò chơi công bằng". Vì sao chiến lược gấp đôi không thắng được khi vốn hữu hạn, và điều kiện kỹ thuật nào của định lý dừng mã hoá điều đó?

Loại bài: dựng phân phối từ "câu chuyện"; kỳ vọng bằng biến chỉ thị; điều kiện hoá; đổi biến Jacobi; bất đẳng thức đuôi; chuỗi Markov bằng đại số tuyến tính; chứng minh với độ đo.

Kiểm tra cuối module (đề xuất): Claude ra 2 bài tính, 1 câu chứng minh và 2 câu từ dòng **Hiểu** của các chủ đề đã học (phép thử 3–5); chấm theo L0–L3; đạt khi từ mức L3 trở lên.

Lưu ý: Chương 11 (chuỗi Markov) nằm trong tầng chính vì `number-theory-advanced` ở Thuật toán đã tham chiếu "T3, chương 11 Blitzstein". Phiên bản chặt chẽ của `martingales` cần `prob-measure`; phiên bản ở MIT 18.600 chỉ cần `conditional-expectation`.

### T4 · Thống kê suy diễn

**Mức đích L3.** 14 chủ đề, trong đó 7 ở tầng Chiều sâu.

Trục: Wasserman, *All of Statistics* (Phần II, từ ch.6) song song với MIT 18.650. 18.650 ghi tiên quyết là xác suất mức 18.440, nên xếp sau T3 là đúng. Think Stats lo phần thực hành bằng Python. Tầng Chiều sâu có bốn hướng: **lý thuyết** (36-705), **phi tham số**, **Bayes** (BDA3, McElreath), **nhân quả** (Hernán–Robins, Shalizi), và **lý thuyết học** (Shalev-Shwartz & Ben-David).

| Nguồn | Vai trò | Truy cập | Kiểm chứng |
|---|---|---|---|
| Wasserman, *All of Statistics* | Trục: 24 chương; lõi suy diễn là ch.6–13 | Trả phí; PDF thường qua thư viện | ✅ số chương; ◐ tên chương |
| MIT 18.650 (Rigollet, Fall 2016) | Trục thứ hai: khoảng 22 buổi có video, slide, bài tập | Miễn phí | ✅ danh sách buổi, tiên quyết |
| Downey, *Think Stats* 3e | Thực hành Python: bootstrap, kiểm định hoán vị | Miễn phí | ✅ trang |
| Kohavi, Tang, Xu, *Trustworthy Online Controlled Experiments* | Tuỳ chọn cho A/B test | Trả phí | ◐ từ hiểu biết của mình, chưa mở |
| CMU 36-705 (Wasserman) | Chiều sâu: lý thuyết, ghi chú cô đọng; khoá đi ch.1–12 | Miễn phí | ✅ trang; số ghi chú theo tìm kiếm |
| Shalizi, *Advanced Data Analysis from an Elementary Point of View* | Chiều sâu: ch.4, 7, 8, 14 phi tham số; ch.19–22 nhân quả | Miễn phí (PDF của tác giả) | ✅ mục lục 24 chương |
| Hernán & Robins, *Causal Inference: What If* | Chiều sâu: phần I ch.1–9 | Miễn phí (PDF của tác giả) | ✅ mục lục 23 chương |
| Gelman và cộng sự, *Bayesian Data Analysis* 3e | Chiều sâu: ch.5, 6, 10–11 | Miễn phí phi thương mại; có lời giải chọn lọc | ✅ trang đầu từng chương |
| McElreath, *Statistical Rethinking* 2e | Chiều sâu: bài giảng video và mã nguồn | Sách trả phí; video công khai | ✅ trang |
| Shalev-Shwartz & Ben-David, *Understanding Machine Learning* | Chiều sâu: ch.2–6 và 26–28 | Miễn phí (PDF của tác giả) | ✅ mục lục 31 chương |
| Bach, *Learning Theory from First Principles* | Chiều sâu: ch.4 ERM | Miễn phí | ✅ mục lục |

**Nền thống kê**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 1 | `stat-models` | Mô hình thống kê, CDF thực nghiệm, hàm thống kê | AoS ch.6–7; 18.650 buổi 1–2 | ★★ | T3·inequalities-limits |
| 2 | `bootstrap` | Bootstrap và khoảng tin cậy | AoS ch.8; Think Stats (phần ước lượng và bootstrap) | ★★ | stat-models |

- `stat-models` — **Làm:** Tính kỳ vọng và phương sai của CDF thực nghiệm; mô phỏng hội tụ Glivenko–Cantelli bằng NumPy. **Hiểu:** Phân biệt tham số, ước lượng (một biến ngẫu nhiên) và giá trị ước lượng (một số). Cho một ví dụ mà nhầm ba thứ này dẫn đến diễn giải sai khoảng tin cậy.
- `bootstrap` — **Làm:** Cài bootstrap percentile cho trung vị và so với công thức; nêu một trường hợp bootstrap thất bại. **Hiểu:** Bootstrap thay F bằng F̂ₙ: giả định ngầm là gì? Vì sao nó thất bại với max của mẫu Uniform(0, θ)?

**Suy diễn**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 3 | `estimation-mle` | Ước lượng điểm: moment, MLE, thông tin Fisher | AoS ch.9; 18.650 buổi 3–6 | ★★★ | stat-models |
| 4 | `hypothesis-testing` | Kiểm định giả thuyết và p-value | AoS ch.10; 18.650 buổi 7–12 | ★★ | estimation-mle |
| 5 | `bayesian-inference` | Suy diễn Bayes | AoS ch.11; 18.650 buổi 17–18 | ★★ | estimation-mle |

- `estimation-mle` — **Làm:** Suy ra MLE cho Gauss, Bernoulli, Poisson; tính thông tin Fisher; phát biểu tính vững và chuẩn tiệm cận. **Hiểu:** Vì sao MLE bất biến khi tham số hoá lại còn tính không chệch thì không? Giải thích thông tin Fisher như độ cong của log-likelihood và nối với phương sai tiệm cận.
- `hypothesis-testing` — **Làm:** Làm kiểm định Wald, tỉ số hợp lý, χ²; hiệu chỉnh đa so sánh (Bonferroni, BH); nêu 5 hiểu lầm về p-value. **Hiểu:** p-value là P(dữ liệu cực đoan như vậy ∣ H₀), không phải P(H₀ ∣ dữ liệu): minh hoạ bằng một xét nghiệm hiếm. Vì sao p-value bị thổi phồng khi xem kết quả nhiều lần?
- `bayesian-inference` — **Làm:** Cập nhật Beta–Binomial bằng tay; phân biệt khoảng tin cậy và khoảng khả tín; liên hệ MAP với điều chuẩn hoá. **Hiểu:** Prior là một phần của mô hình, không phải "thiên kiến". So khoảng tin cậy và khoảng khả tín trên cùng dữ liệu; khi dữ liệu nhiều, prior ảnh hưởng thế nào?

**Ứng dụng**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 6 | `regression-inference` | Hồi quy tuyến tính và logistic: suy diễn hệ số | AoS ch.13; 18.650 buổi 13–15 | ★★ | estimation-mle, T1·la-orthogonality |
| 7 | `causal-ab` | Nhân quả và thử nghiệm A/B | AoS ch.16; Kohavi, Tang, Xu (sách giấy, tuỳ chọn) | ★★ | hypothesis-testing |

- `regression-inference` — **Làm:** Suy ra OLS và phân phối của ước lượng hệ số; kiểm định hệ số; logistic bằng MLE (nối T5). **Hiểu:** Giả thiết nào của mô hình tuyến tính Gauss cần cho phân phối t của hệ số, giả thiết nào chỉ cần cho tính không chệch? Mô phỏng hậu quả khi phương sai sai số không đồng nhất.
- `causal-ab` — **Làm:** Tính cỡ mẫu và power cho một A/B test; giải thích rủi ro khi xem kết quả giữa chừng; phân biệt tương quan và nhân quả bằng ví dụ biến gây nhiễu. **Hiểu:** Vì sao ngẫu nhiên hoá loại được cả những biến gây nhiễu ta không quan sát? Nêu hai cách một A/B test cho kết quả sai (xem giữa chừng, tương tác giữa các đơn vị).

**Chiều sâu**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 8 | `decision-theory` | Lý thuyết quyết định thống kê | AoS ch.12 | ★★★ | bayesian-inference |
| 9 | `pca-glm` | PCA thống kê và mô hình tuyến tính tổng quát | 18.650 buổi 19–24 | ★★ | regression-inference, T1·la-svd |
| 10 | `stat-theory` | Lý thuyết thống kê: thống kê đủ, cận Cramér–Rao, minimax | CMU 36-705 (ghi chú của Wasserman) | ★★★★ | estimation-mle, hypothesis-testing |
| 11 | `nonparametric-modeling` | Mô hình phi tham số: làm trơn, spline, mô hình cộng, ước lượng mật độ | Shalizi ADAfaEPoV ch.4, ch.7, ch.8, ch.14 | ★★★ | regression-inference, bootstrap |
| 12 | `bayesian-modeling` | Mô hình Bayes phân cấp và kiểm tra mô hình | BDA3 ch.5, ch.6, ch.10–11; McElreath (video bài giảng) | ★★★ | bayesian-inference, T3·mcmc-poisson |
| 13 | `causal-potential-outcomes` | Suy diễn nhân quả: kết quả tiềm năng, đồ thị nhân quả, định danh | Hernán–Robins ch.1–9 (phần I); Shalizi ch.19–22 | ★★★ | causal-ab, T3·cond-prob |
| 14 | `learning-theory` | Lý thuyết học thống kê: PAC, VC-dimension, Rademacher | Shalev-Shwartz & Ben-David ch.2–6, ch.26–28; Bach ch.4 | ★★★★ | estimation-mle, T3·inequalities-limits |

- `decision-theory` — **Làm:** Tính rủi ro Bayes và minimax cho một bài hai trạng thái. **Hiểu:** Ước lượng Bayes cực tiểu rủi ro trung bình theo prior, minimax cực tiểu rủi ro xấu nhất. Khi nào hai thứ trùng nhau (prior bất lợi nhất)?
- `pca-glm` — **Làm:** Suy ra PCA như bài toán cực đại phương sai; dựng GLM cho Poisson. **Hiểu:** PCA là cực đại phương sai hay cực tiểu sai số tái dựng? Chứng minh hai cách nhìn tương đương và nối với SVD. Hàm liên kết (link) của GLM làm được gì mà hồi quy tuyến tính không làm được?
- `stat-theory` — **Làm:** Chứng minh cận Cramér–Rao; chứng minh một ước lượng là UMVUE. **Hiểu:** Thống kê đủ nén dữ liệu mà không mất thông tin về θ: định nghĩa chính xác và nối với thông tin Fisher. Cận Cramér–Rao chứng minh bằng Cauchy–Schwarz: chỉ ra bước đó.
- `nonparametric-modeling` — **Làm:** Cài kernel regression và chọn băng thông bằng cross-validation; vẽ đường bias–variance theo băng thông bằng mô phỏng; so với hồi quy tuyến tính trên dữ liệu phi tuyến. **Hiểu:** Băng thông nhỏ hay lớn gây ra gì cho bias và variance? Vì sao tốc độ hội tụ của ước lượng phi tham số chậm hơn n^(−1/2) và xấu đi theo số chiều?
- `bayesian-modeling` — **Làm:** Dựng mô hình phân cấp (ví dụ "tám trường" của BDA3) bằng thư viện hoặc tự viết sampler; làm posterior predictive check; so với ước lượng gộp và không gộp. **Hiểu:** Mô hình phân cấp "mượn sức" giữa các nhóm: giải thích co rút (shrinkage) về trung bình tổng thể, khi nào nó giúp và khi nào hại. Posterior predictive check nói được gì mà so sánh p-value không nói?
- `causal-potential-outcomes` — **Làm:** Vẽ một DAG và nhận ra biến gây nhiễu, collider, biến trung gian; ước lượng hiệu ứng trung bình bằng chuẩn hoá và IP weighting trên dữ liệu mô phỏng có đáp án đã biết. **Hiểu:** Phát biểu ba điều kiện định danh (hoán đổi được, positivity, consistency) và cho một ví dụ vi phạm từng điều kiện. Vì sao điều chỉnh theo collider làm hỏng ước lượng?
- `learning-theory` — **Làm:** Chứng minh cận khái quát hoá cho lớp giả thuyết hữu hạn bằng Hoeffding và union bound; tính VC-dimension của nửa không gian trong ℝ²; phát biểu định lý cơ bản của học PAC. **Hiểu:** Vì sao ERM khái quát hoá khi lớp giả thuyết đủ "nhỏ" (hội tụ đều), và vì sao VC-dimension là đại lượng đúng cho phân loại nhị phân? Phát biểu bias–complexity như một định lý (no free lunch), không phải khẩu hiệu.

Loại bài: ước lượng điểm và khoảng; chọn đúng thống kê kiểm định và diễn giải p-value; cập nhật Bayes; thiết kế thử nghiệm; mô hình phân cấp; DAG và định danh nhân quả; cận khái quát hoá.

Kiểm tra cuối module (đề xuất): Claude ra 2 bài tính, 1 câu chứng minh và 2 câu từ dòng **Hiểu** của các chủ đề đã học (phép thử 3–5); chấm theo L0–L3; đạt khi từ mức L3 trở lên.

Lưu ý: Mức đích của T4 đã được nâng từ L2 lên L3 (`subjects.yaml`, 2026-12-04). Với L3, dòng **Hiểu** của cả tầng chính, không chỉ tầng Chiều sâu, là điều kiện đạt: đạt L3 nghĩa là chặt chẽ, giải thích được vì sao, và trả lời được câu mở rộng. Các chủ đề như `stat-theory`, `learning-theory` đòi chứng minh đầy đủ.

### T5 · Tối ưu

**Mức đích L3.** 10 chủ đề, trong đó 4 ở tầng Chiều sâu.

Trục: Boyd & Vandenberghe (miễn phí) cùng slide và CVXPY của Stanford EE364a. Phần thuật toán cho ML dùng MML ch.7, MIT 18.065 buổi 20–25 và Bottou–Curtis–Nocedal. Tầng Chiều sâu chứng minh hội tụ chặt với Bubeck, Bach ch.5 và Shalev-Shwartz & Ben-David ch.14.

| Nguồn | Vai trò | Truy cập | Kiểm chứng |
|---|---|---|---|
| Boyd & Vandenberghe, *Convex Optimization* | Trục: 11 chương | Miễn phí | ✅ truy cập; ◐ tên chương |
| Stanford EE364a (slide, CVXPY tutorial) | Slide toàn khoá (`bv_cvxslides.pdf`) | Miễn phí | ✅ trang; không còn link video công khai |
| `cvxbook_additional_exercises` | Bài tập bổ sung, **không đáp án** | Miễn phí | ✅ mô tả repo |
| CVXPY | Cài đặt bằng Python (khối luyện tay) | Miễn phí | ✅ truy cập |
| MML ch.7; MIT 18.065 buổi 20–25 | Gradient descent, SGD, tối ưu cho ML | Miễn phí | ✅ danh sách buổi |
| Bottou, Curtis, Nocedal, SIAM Review 2018 | Lý thuyết SGD | Miễn phí (arXiv) | ✅ tiêu đề |
| CMU 10-725 (Tibshirani) | Hướng ML, ghi chú tham khảo | Miễn phí | ✅ tiêu đề |
| Bubeck, arXiv 1405.4980 | Chiều sâu: chứng minh hội tụ | Miễn phí | ✅ tiêu đề |
| Bach, *Learning Theory from First Principles* ch.5; Shalev-Shwartz & Ben-David ch.14 | Chiều sâu: tối ưu cho ML, SGD | Miễn phí | ✅ tên chương |

**Lồi**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 1 | `convex-sets` | Tập lồi | CVX ch.2 (+ slide EE364a phần đầu) | ★★ | T1·la-subspaces |
| 2 | `convex-functions` | Hàm lồi | CVX ch.3 | ★★★ | convex-sets, T2·mv-chain-taylor |
| 3 | `convex-problems` | Bài toán tối ưu lồi: LP, QP, SOCP, SDP | CVX ch.4; CVXPY tutorial | ★★ | convex-functions |
| 4 | `duality-kkt` | Đối ngẫu Lagrange và điều kiện KKT | CVX ch.5 | ★★★ | convex-problems, T2·mv-optimization |

- `convex-sets` — **Làm:** Chứng minh giao của các tập lồi là lồi; nhận diện 5 tập lồi (nửa không gian, đa diện, bóng chuẩn, nón, nón nửa xác định dương). **Hiểu:** Hai tập lồi rời nhau luôn tách được (không nhất thiết chặt) bằng một siêu phẳng: vì sao, và phản ví dụ khi bỏ tính lồi? Điều này sẽ quay lại ở đối ngẫu.
- `convex-functions` — **Làm:** Chứng minh điều kiện bậc nhất và bậc hai (Hessian nửa xác định dương); kiểm tính lồi của log-sum-exp, chuẩn, mất mát logistic. **Hiểu:** Chứng minh mọi cực tiểu địa phương của hàm lồi là cực tiểu toàn cục. Điều này sụp đổ ở đâu khi hàm không lồi, ví dụ mạng nơ-ron?
- `convex-problems` — **Làm:** Đưa 3 bài về dạng LP/QP/SOCP; cài lasso và SVM bằng CVXPY ở khối luyện tay. **Hiểu:** Vì sao ranh giới "dễ giải" nằm ở tính lồi chứ không ở tính tuyến tính? Sắp LP, QP, SOCP, SDP theo quan hệ bao hàm.
- `duality-kkt` — **Làm:** Suy ra đối ngẫu của một LP; kiểm KKT cho một bài QP; giải thích đối ngẫu mạnh và điều kiện Slater. **Hiểu:** Chứng minh đối ngẫu yếu. Đối ngẫu mạnh cần điều kiện gì và vì sao? Giải thích λ* như độ nhạy của giá trị tối ưu theo ràng buộc (nối `T2·mv-optimization`).

**Thuật toán**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 5 | `gradient-methods` | Gradient descent và Newton | CVX ch.9 (9.1–9.5); MML 7.1 | ★★★ | convex-functions |
| 6 | `sgd-ml-optimization` | SGD, momentum, Adam và tối ưu cho ML | Bottou–Curtis–Nocedal; 18.065 buổi 21–25; MML 7.1 | ★★ | gradient-methods |

- `gradient-methods` — **Làm:** Giải thích tốc độ hội tụ của GD cho hàm L-trơn và lồi mạnh; so GD với Newton trên hồi quy logistic. **Hiểu:** Vì sao bước 1/L là hợp lý với hàm L-trơn (cận trên bậc hai)? Vì sao số điều kiện κ = L/μ quyết định tốc độ của GD trên hàm lồi mạnh?
- `sgd-ml-optimization` — **Làm:** Cài SGD, momentum, Adam bằng NumPy và so đường hội tụ trên hồi quy logistic; giải thích vai trò batch size và lịch learning rate. **Hiểu:** Gradient ngẫu nhiên không chệch: vì sao nhiễu này vừa là cái giá vừa có thể có lợi? Vì sao learning rate phải giảm dần để SGD hội tụ nhưng GD thì không cần?

**Chiều sâu**

| # | `id` | Chủ đề | Nguồn → vị trí | ★ | Tiên quyết |
|---|---|---|---|---|---|
| 7 | `constrained-interior-point` | Tối ưu có ràng buộc và phương pháp điểm trong | CVX ch.10–11 | ★★★ | duality-kkt, gradient-methods |
| 8 | `convex-applications` | Ứng dụng: xấp xỉ, ước lượng thống kê, hình học | CVX ch.6–8 | ★★ | convex-problems, T4·estimation-mle |
| 9 | `nonconvex-landscape` | Cảnh quan phi lồi: điểm yên ngựa | 18.065 buổi 18–19 | ★★ | gradient-methods, T1·la-symmetric-pd |
| 10 | `convergence-proofs` | Chứng minh hội tụ của các phương pháp bậc nhất | Bubeck ch.3–4; Bach ch.5; Shalev-Shwartz & Ben-David ch.14 | ★★★★ | gradient-methods |

- `constrained-interior-point` — **Làm:** Cài phương pháp rào (barrier) cho một LP nhỏ. **Hiểu:** Phương pháp rào biến ràng buộc bất đẳng thức thành số hạng log: vì sao đường trung tâm hội tụ về nghiệm, và khoảng cách đối ngẫu liên hệ với tham số t thế nào?
- `convex-applications` — **Làm:** Dựng MLE và hồi quy ổn định thành bài toán lồi. **Hiểu:** Chứng minh log-likelihood của họ mũ lõm theo tham số tự nhiên. Điều này giải thích vì sao hồi quy logistic "dễ" về mặt tối ưu.
- `nonconvex-landscape` — **Làm:** Phân loại điểm yên ngựa bằng Hessian cho 2 hàm phi lồi. **Hiểu:** Điểm yên ngựa và cực tiểu địa phương khác nhau thế nào về Hessian? Nêu một hàm hai biến có điểm yên ngựa và mô tả GD xuất phát gần nó đi thế nào.
- `convergence-proofs` — **Làm:** Chứng minh O(1/t) cho GD lồi trơn và O(1/√t) cho subgradient; chứng minh cận cho SGD với gradient ngẫu nhiên có phương sai bị chặn. **Hiểu:** Chứng minh O(1/t) bằng một hàm Lyapunov. Một cận dưới (không thuật toán bậc nhất nào nhanh hơn trên cả lớp) cho biết gì về tính tối ưu của gia tốc Nesterov?

Loại bài: nhận dạng lồi; đưa về dạng chuẩn (LP/QP/SOCP); dựng đối ngẫu và KKT; chọn thuật toán và bước; chứng minh tốc độ hội tụ.

Kiểm tra cuối module (đề xuất): Claude ra 2 bài tính, 1 câu chứng minh và 2 câu từ dòng **Hiểu** của các chủ đề đã học (phép thử 3–5); chấm theo L0–L3; đạt khi từ mức L3 trở lên.

Lưu ý: Mức đích của T5 đã được nâng từ L2 lên L3 (`subjects.yaml`, 2026-12-04), nên dòng **Hiểu** của cả tầng chính là điều kiện đạt, và `convergence-proofs` đòi chứng minh đầy đủ. Vì Boyd không có đáp án cho bài bổ sung, checkpoint của T5 dựa nhiều vào việc cài bằng CVXPY/NumPy và so kết quả, thay vì so với đáp án in sẵn.

## 5. Chín mạch xuyên module

Cùng một ý toán học lặp lại ở nhiều module dưới tên khác nhau. Học theo mạch là cách chắc nhất để chuyển từ "biết từng kỹ thuật" sang "thấy cấu trúc chung", và cũng là thứ tự gợi ý cho tầng Chiều sâu. Mỗi mạch có một câu hỏi dẫn, dùng làm đề bài cuối mạch (viết một bài giải thích ngắn bằng lời của mình).

| Mạch | Đường đi | Câu hỏi dẫn |
|---|---|---|
| Tuyến tính hoá cục bộ | `T1·la-linear-maps` → `T2·mv-chain-taylor` → `T2·derivative-linear-operator` → `T2·multivariable-analysis` → `T5·gradient-methods` → `T4·estimation-mle` | Mỗi lần ta xấp xỉ một hàm bằng ánh xạ tuyến tính (Jacobi, Newton, thông tin Fisher), sai số cỡ bao nhiêu và khi nào phép xấp xỉ mất nghĩa? |
| Chiếu trực giao và bình phương tối thiểu | `T1·la-orthogonality` → `T1·la-inner-product` → `T3·conditional-expectation` → `T4·regression-inference` → `T3·measure-integration` | Vì sao "điểm gần nhất trong một không gian con" luôn là hình chiếu vuông góc, và hồi quy, E[Y ∣ X], không gian Hilbert chỉ là một định lý ở ba nơi? |
| Phân rã phổ | `T1·la-eigen` → `T1·la-svd` → `T1·la-spectral` → `T3·markov-chains` → `T3·markov-mixing` → `T4·pca-glm` → `T5·gradient-methods` | Trị riêng và giá trị kỳ dị của một ma trận cho biết gì về động lực dài hạn, về hình dạng dữ liệu, và về độ khó của bài toán tối ưu? |
| Tập trung và khái quát hoá | `T3·inequalities-limits` → `T3·concentration-hdp` → `T4·bootstrap` → `T4·learning-theory` → `T5·convergence-proofs` | Vì sao trung bình của nhiều đại lượng độc lập "ít ngẫu nhiên" hơn từng đại lượng, nhanh cỡ nào, và điều đó giải thích gì về khái quát hoá và SGD? |
| Thông tin và khả năng (likelihood) | `T3·entropy-kl` → `T4·estimation-mle` → `T4·bayesian-inference` → `T4·bayesian-modeling` → `T5·convex-applications` | Vì sao cực đại likelihood, cực tiểu cross-entropy và cực tiểu KL là một việc, và Bayes thêm vào đó điều gì? |
| Lồi và các bất đẳng thức | `T1·la-inner-product` → `T3·inequalities-limits` → `T3·entropy-kl` → `T5·convex-functions` → `T4·stat-theory` | Bao nhiêu bất đẳng thức kinh điển (Cauchy–Schwarz, Jensen, KL ≥ 0, Cramér–Rao) chỉ là tính lồi hoặc Cauchy–Schwarz mặc áo khác? |
| Đối ngẫu | `T1·la-subspaces` → `T1·la-dual-tensors` → `T2·mv-optimization` → `T2·autodiff-backprop` → `T5·duality-kkt` | Nhìn từ phía đối ngẫu thì bài toán đổi thế nào: hàng ↔ cột, vector ↔ covector, backprop ↔ chuyển vị, bài toán gốc ↔ bài toán đối ngẫu? |
| Thang độ chặt chẽ: từ hữu hạn đến vô hạn | `T0·induction` → `T0·cardinality` → `T0·calc-proofs` → `T2·analysis-rigor` → `T2·metric-spaces` → `T3·measure-integration` → `T3·prob-measure` → `T3·martingales` | Mỗi bước tưởng hiển nhiên khi đi từ hữu hạn sang vô hạn (đổi lim và ∫, "hầu chắc chắn", dừng ngẫu nhiên) cần giả thiết nào để không sai? |
| Nhân quả và tương quan | `T3·cond-prob` → `T3·joint-distributions` → `T4·regression-inference` → `T4·causal-ab` → `T4·causal-potential-outcomes` | Dữ liệu nói được gì khi ta không kiểm soát cơ chế sinh ra nó, và cần thêm giả định nào để từ tương quan đi đến nhân quả? |

Các mạch là đề xuất của mình, rút ra từ cột Tiên quyết và từ nội dung các nguồn; chưa có nguồn nào gọi tên chúng như vậy. Một chủ đề có thể thuộc nhiều mạch.

## 6. Phụ thuộc giữa module và ranh giới với Thuật toán

Quan hệ liên module dưới đây **tính tự động từ cột Tiên quyết** (23 cạnh); quan hệ trong một module đọc ở bảng của module đó.

| Từ | Đến | Chủ đề (tiên quyết → chủ đề) |
|---|---|---|
| T0 | T1 | `induction` → `la-vector-spaces` |
| T0 | T2 | `calc-proofs` → `analysis-rigor` |
| T0 | T3 | `sets` → `prob-counting` |
| T1 | T2 | `la-geometry` → `mv-vectors-curves`, `la-linear-maps` → `derivative-linear-operator` |
| T1 | T3 | `la-eigen` → `markov-chains`, `la-symmetric-pd` → `prob-ml-bridge`, `la-spectral` → `markov-mixing` |
| T1 | T4 | `la-orthogonality` → `regression-inference`, `la-svd` → `pca-glm` |
| T1 | T5 | `la-subspaces` → `convex-sets`, `la-symmetric-pd` → `nonconvex-landscape` |
| T2 | T3 | `mv-integration` → `joint-distributions`, `mv-integration` → `transformations`, `analysis-rigor` → `measure-integration`, `metric-spaces` → `measure-integration` |
| T2 | T5 | `mv-chain-taylor` → `convex-functions`, `mv-optimization` → `duality-kkt` |
| T3 | T4 | `inequalities-limits` → `stat-models`, `mcmc-poisson` → `bayesian-modeling`, `cond-prob` → `causal-potential-outcomes`, `inequalities-limits` → `learning-theory` |
| T4 | T5 | `estimation-mle` → `convex-applications` |

Ra ngoài nhóm Toán, theo đánh giá của mình chứ chưa đối chiếu "bộ đề" của bạn: T1, T2, T5 chủ yếu nuôi M1/M2; T3, T4 nuôi M1.

| Chủ đề đã có ở Thuật toán | Phần trùng trong nguồn Toán | Xử lý |
|---|---|---|
| `number-theory-basic`, `number-theory-advanced` | MCS buổi 8–10 | Bỏ khỏi T0 |
| `combinatorics` | BoP ch.3, MCS buổi 15–17 | Bỏ khỏi T0; T3 `prob-counting` làm nhanh |
| `complexity` | MCS buổi 5–7 | Chỉ ở tầng Chiều sâu T0 (`asymptotics-recurrences`) |
| `graph-basic`, `dag-topo` | MCS buổi 11–14 | Chỉ ở tầng Chiều sâu T0 (`graph-proofs`) |
| `recursion` (tham chiếu "T0.7") | `induction` | `induction` là chủ đề thứ 7 của T0 |
| `combinatorics` (tham chiếu "T3"), `number-theory-advanced` ("T3, chương 11 Blitzstein") | `prob-counting`, `markov-chains` | Cả hai nằm trong tầng chính T3 |

## 7. Ràng buộc kỹ thuật khi chuyển thành YAML

Đã đọc `scripts/build_content.py` và `js/` để biết những gì sẽ vướng. Chưa sửa gì trong số này.

1. **`prereq` chỉ trỏ được chủ đề cùng môn.** `validate_subject` kiểm `prereq` với tập `id` của chính môn đó, nên 23 cạnh liên module (mục 6) chỉ ghi được trong `insights`/`tips`, hoặc phải sửa script trước.
2. **`problems` bắt buộc có và phải là link https.** Với Toán, "bài" là bộ bài tập theo chương hoặc buổi. Với nguồn không phải CSES/Codeforces/LeetCode, `pid` = `x-` + tên đã slug hoá (cắt 60 ký tự) và là **khoá lưu tiến độ**, nên phải đặt tên ổn định ngay từ đầu (ví dụ "BoP §4 — bài lẻ ch.4").
3. **Roadmap đã có trong app dạng đề cương** (`content-src/math/t0…t5/_subject.yaml`, sinh lần đầu từ tài liệu này; từ nay các file YAML đó là nguồn chính). Mỗi tầng là bậc `locked: true` với `topics` dạng dict (id, title, stars, src, prereq, practice, understand); build kiểm id và tiên quyết, kể cả tiên quyết khác môn dạng `T1·la-eigen`. Nhãn bậc khoá lấy từ `note` (nhãn "vượt mục tiêu 1900" trước đây gắn cứng trong `js/views/roadmap.js` nay nằm trong `algorithms/_subject.yaml`). Khi soạn nội dung chi tiết, tầng Chiều sâu là phần chính thức nên không để khoá.
4. **Màn Rừng, Focus, Thống kê chỉ tính cho `algo`** (`app.js:71`, `forest.js:41`, `focus.js:31`, `stats.js:89–93`; `content-guide.md` đã ghi). `plannedWeeks` chỉ có `algo: 40`. Thêm môn Toán cần nối các chỗ đó.
5. ~~Nút "Ra đề" cố định "2 bài lập trình + 1 câu chứng minh"~~ — đã sửa 2026-12-06: mỗi môn khai báo `quiz_format` trong `_subject.yaml`; T0–T5 dùng "2 bài tính + 1 câu chứng minh + 2 câu hiểu sâu".
6. `stars` cho Toán theo thiết kế: ★ nhận biết, ★★ tự làm, ★★★ trở lên chứng minh được (khác thang Codeforces của Thuật toán). Mục "dạng bài" của Toán là kỹ thuật chứng minh hoặc loại bài (đã ghi dưới mỗi module).
7. **`hours` bắt buộc** (`build_content.py:62`), được hiển thị là "giờ ước tính" và dùng làm trọng số tiến độ (`js/progress.js:40–42`). Tài liệu này bỏ cột giờ vì không có ngân sách; khi viết YAML hãy đặt `hours` theo **độ nặng tương đối** giữa các chủ đề (nặng hơn thì lớn hơn), không coi đó là cam kết thời gian. Giá trị này chỉ ảnh hưởng thanh tiến độ.
8. **Dòng "Hiểu" chưa có chỗ trong schema.** Mỗi chủ đề YAML có `checkpoints`, `tips`, `insights`; dòng Làm khớp với `checkpoints`, còn dòng Hiểu có thể để ở `insights` (kèm gợi ý đáp án) hoặc thêm trường mới. Thêm trường mới nghĩa là sửa `build_content.py` và `js/views/topic.js`.
9. **Khối lượng:** 87 chủ đề, mỗi chủ đề phải có `goals`, `knowledge`, `problems`, `checkpoints`. Đây là công việc dài; thứ tự soạn nên theo các tầng ở mục 4.0 và các mạch ở mục 5.

## 8. Giới hạn kiểm chứng

- **Đã đối chiếu trực tiếp (✅)** với PDF hoặc trang nguồn: cấu trúc Book of Proof, MCS 6.1200J, MIT 18.06, 18.065, 18.S096, 18.02SC, 18.650, 18.100A, 18.600; mục lục Treil, Axler MIRA, Vershynin HDP, Levin–Peres, MacKay, Shalizi, Hernán–Robins, Wilf, Shalev-Shwartz & Ben-David, Bach, Lebl (cả hai tập), Durrett; trang đầu các chương BDA3 đã dùng. Số mục kiểu `§8.5` của Lebl và số chương MIRA, Bach là **suy ra từ thứ tự mục lục**, không in sẵn trong bookmark.
- **Chưa đối chiếu (◐):** tên và số chương của Blitzstein & Hwang, Wasserman, Boyd, Axler (*Linear Algebra Done Right*), OpenStax, Velleman (trừ ch.1), Strang (số chương sách; số buổi 18.06 thì ✅), MML (cấu trúc mục), Kohavi–Tang–Xu; vị trí cụ thể trong Axler ch.8–9 (dùng Treil ch.9 làm chỗ dựa đã kiểm); các sách trả phí ở mục 3.4.
- **Stat 110 (Harvard)** trả 403 cho cả curl lẫn công cụ đọc trang; thông tin về Strategic Practice (11 bộ, có lời giải) và sách miễn phí lấy từ kết quả tìm kiếm của trang chính thức. Mở bằng trình duyệt để xác nhận. Số buổi video của Stat 110 mình **không xác nhận được**, nên không ghi.
- **`hastie.su.domains`** (ESL) không kết nối được từ máy này. Chưa rõ hỏng thật hay do mạng.
- **Dunlosky và cộng sự (2013)** được xác nhận qua tóm tắt, chưa đọc toàn văn; các kỹ thuật xếp mức vừa là theo trí nhớ.
- **Một số PDF có ngày trong tên** (Treil 2026-08-31, Hernán–Robins 2026-08-19): khi tải bản mới hơn, số trang và đôi khi số chương sẽ đổi.
- **Dòng Làm và Hiểu, và các mạch ở mục 5, là đề xuất của mình**, không lấy từ các sách. Mình đã tự kiểm tính đúng đắn toán học nhưng chưa có người duyệt; câu hỏi không kèm đáp án.
- Mình **không đọc được nội dung** của tài liệu thiết kế trên claude.ai theo từng mục T0–T5, cũng như "bộ đề kiểm tra năng lực" và "checklist theo checkpoint" mà `design.md` nhắc tới. Nếu các tài liệu đó đã chốt chương nào cho môn nào, hãy đối chiếu, và ưu tiên bản của bạn khi khác. Việc chia T1a/T1b là suy luận từ `references.yaml` và tên T1a trong thiết kế.
- Video 18.06 quay năm 1999 khớp với sách ấn bản 4–5 chứ không đúng từng chi tiết ấn bản 6. Chương 1–8 vẫn dùng được; số bài tập có thể lệch.

## 9. Quyết định cần bạn chốt

**Đã chốt:** mức đích T4 và T5 nâng từ L2 lên L3 (2026-12-04); `subjects.yaml` đã sửa.

Các câu còn lại chưa trả lời, mình sẽ dùng mặc định ghi ở cuối câu.

1. **Tầng Chiều sâu: soạn đầy đủ hay chỉ liệt kê?** Với hướng học suốt đời mình đề xuất soạn đầy đủ và không khoá, nhưng theo thứ tự các mạch ở mục 5, sau khi tầng chính của module liên quan xong; 30 chủ đề là khối lượng lớn (mục 7, điểm 9). Mặc định: soạn đầy đủ theo mạch.
2. T0: Hammack làm trục (miễn phí, có đáp án), Velleman đọc song song? Hiện `references.yaml` ghi Velleman là chính và Hammack "bổ trợ". Mặc định: Hammack làm trục.
3. Thêm Hefferon làm nguồn bài tập tự chấm cho T1 (18.06 đã có bài giải trên OCW; với Axler mình chưa kiểm tra có đáp án công khai hay không, còn Hefferon có đáp án đầy đủ)? Mặc định: có.
4. Viết nội dung YAML theo thứ tự các tầng ở mục 4.0, bắt đầu từ T0 và T1a (mọi thứ khác dựa vào hai phần này)? Mặc định: có.
5. **Khoảng trống gần kề ngoài T0–T5** (theo đánh giá của mình, chưa tìm nguồn kiểm chứng): giải tích số và phương trình vi phân, đại số trừu tượng, tô pô. Chúng sẽ làm sâu thêm tư duy nhưng chưa có module. Mặc định: chưa làm, trừ khi bạn yêu cầu khảo sát tiếp.

