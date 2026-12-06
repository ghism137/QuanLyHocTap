# Nguồn và roadmap cho nhóm ML/AI (M1–M3)

Viết ngày 2026-12-06. Roadmap dạng đề cương đã vào app ở `content-src/ml/m1…m3/_subject.yaml`. **Các file YAML đó là nguồn chính.** Bảng ở mục 5 sinh từ chúng vào ngày viết tài liệu này và không tự cập nhật.

## 1. Kết luận

- **75 chủ đề, trong đó 22 ở tầng Chiều sâu:**
  - M1 ML cổ điển: 25 (8 Chiều sâu)
  - M2 Deep learning: 24 (7)
  - M3 LLM, RAG và đánh giá: 26 (7)

  Mỗi chủ đề có nguồn đến tận chương, mục hoặc bài, có độ khó ★ và tiên quyết. Mỗi chủ đề cũng có dòng **Làm** (đầu ra kiểm chứng được) và dòng **Hiểu** (câu hỏi tự kiểm).
- **Bám đề và checklist đã có.** Mọi câu của đề M1 (6 câu), M2 (7 câu), M3 (7 câu), kể cả các ý L3, và mọi đầu ra M1.1–M3.9 của checklist tiến độ đều được ít nhất một dòng Làm phủ. Các mục ADV.1–ADV.6 (ESL, GĐ5) thành tầng Chiều sâu của M1. Bảng đối chiếu ở mục 6.
- **Giáo trình chính giữ nguyên** như tài liệu "Lộ trình tự học 4h/ngày":
  - M1: ISLP (miễn phí), ESL khi cần đọc sâu
  - M2: Prince, *Understanding Deep Learning* (miễn phí) cộng Karpathy, *Zero to Hero* (miễn phí)
  - M3: Raschka, *Build a Large Language Model (From Scratch)* (trả phí, code miễn phí) cộng Chip Huyen, *AI Engineering* (trả phí, đã có trong thư viện)

  Nguồn miễn phí đã kiểm và thêm vào: lab Python của ISLP, tài liệu scikit-learn (pitfalls, nested CV, calibration, chọn ngưỡng), Bishop PRML (PDF), Murphy PML 1, Bishop & Bishop *Deep Learning*, d2l.ai, CS231n, Stanford CS336 (Spring 2026), minbpe, repo code của Raschka, bài viết "A Recipe for Training Neural Networks". Thêm các bài báo Attention, LoRA, DPO, InstructGPT, RAG, RRF, Chinchilla.
- **Tầng Chiều sâu là phần chính thức**, theo hướng học sâu đã chốt.
  - M1: sáu mục ADV của ESL (ch.2, 3, 4, 7, 10/15 và một chương tự chọn), EM cho hỗn hợp Gauss, Gaussian process.
  - M2: makemore tới WaveNet, bài tập CS231n, GNN, VAE và flow, diffusion, "vì sao deep learning hoạt động" (UDL ch.13–21), sách Bishop.
  - M3: CS336 Assignment 1–5 (tokenizer và LM từ đầu, hệ thống, scaling law, dữ liệu, alignment bằng RL), ColBERT, đọc bài báo gốc.
- **M1 đã có nội dung chi tiết** cho 17 chủ đề tầng A–E, trong `content-src/ml/m1/tier-*.yaml`.
  - Mỗi chủ đề có lý thuyết (có chứng minh và công thức), bài tập, phần cài đặt tay và checkpoint; tổng cộng 56 bài tập.
  - Câu Hiểu nằm ở mục "Tự kiểm" cuối mỗi `knowledge`.
  - M1 đổi sang `status: ready`.
  - Bảng M1 ở mục 5 là đề cương gốc, giữ lại để đối chiếu. Khi soạn chi tiết, mọi tiên quyết khác môn chuyển vào nội dung (xem mục 7 điểm 2); `ml-resampling` thêm tiên quyết `ml-linear-regression` (lối tắt LOOCV dùng ma trận chiếu), `ml-retest` thay `ml-pca-svd` bằng `ml-clustering` (đã phụ thuộc `ml-pca-svd`) và thêm `ml-svm-kernels`.
- **M2 đã có nội dung chi tiết** cho 17 chủ đề tầng A–E (soạn sau M1 cùng ngày), trong `content-src/ml/m2/tier-*.yaml`.
  - 63 bài tập: notebook UDL theo từng chương, bài của Karpathy (micrograd, makemore phần 3–4, Let's build GPT) và bài "Tự cài" có tiêu chí khớp PyTorch.
  - Bảy câu đề M2 và đầu ra M2.1–M2.8 đều có checkpoint. M2 đổi sang `status: ready`.
  - Tiên quyết trong môn giữ đúng như đề cương; chỉ bỏ tiên quyết khác môn.
- Tầng Chiều sâu của M1, M2 và toàn bộ M3 vẫn là đề cương. M3 có thêm **gợi ý học song song với S3** (mục 4).

## 2. Cách học để hiểu sâu với ML

Phần có bằng chứng nghiên cứu (tự kiểm tra, học phân bổ, xen kẽ) đã viết ở `docs/math-roadmaps.md` mục 2.1 và áp dụng y nguyên. Dưới đây là đề xuất riêng cho ML. Đây là ý kiến của mình, không kèm nghiên cứu.

1. **Suy ra trước, gọi thư viện sau.** Mỗi mô hình chính được suy ra trên giấy (loss, gradient, nghiệm), cài bằng NumPy, rồi mới so với scikit-learn hoặc PyTorch. Bước so khớp tới vài chữ số là bằng chứng bạn hiểu đúng; lệch thì thường do quy ước (hệ số $\frac1n$, $\frac12$, cách tính phạt), và tìm ra quy ước đó cũng là học.
2. **Kiểm bằng số mọi đạo hàm.** Gradient check bằng sai phân trung tâm trước khi train. Thói quen này bắt đầu ở `ml-logistic-regression` và là câu 1 của đề M2.
3. **Mô phỏng khi lý thuyết nói về "kỳ vọng".** Bias–variance, phương sai của trung bình các cây, độ lạc quan của CV không lồng đều là phát biểu về trung bình qua nhiều tập dữ liệu. Khi biết hàm thật, mô phỏng nhiều tập train là cách duy nhất nhìn thấy chúng.
4. **Đánh giá trước khi mô hình hoá.** Viết cách chia dữ liệu, thước đo và chi phí trước khi chọn mô hình. Phần lớn lỗi thực tế của M1 nằm ở đây (leakage, sai thước đo), không nằm ở thuật toán.
5. **Một bộ test cá nhân xuyên suốt M3.** Bộ test tiếng Việt 50 câu dựng ở `llm-eval-methods` được dùng lại cho prompt, judge, McNemar và dự án RAG. Đồ án RAG luật lao động của S3 dùng lại nó.

Thang ★ của nhóm ML/AI (ghi ở `stars_note` của mỗi module): ★ dùng được bằng thư viện; ★★ suy ra được công thức và chọn đúng công cụ; ★★★ tự cài bằng NumPy hoặc PyTorch và kiểm bằng số; ★★★★ đọc được bài báo hoặc chương sách nâng cao và chứng minh lại.

## 3. Nguồn

✅ = đã mở trang nguồn ngày 2026-12-06 và đối chiếu cấu trúc; ◐ = theo hiểu biết của mình, chưa đối chiếu.

| Nguồn | Dùng cho | Phí | Kiểm |
|---|---|---|---|
| James et al., *ISLP* (2023) | Trục M1: ch.2–6, 8, 9, 12 | Miễn phí (PDF) | ✅ 13 chương qua trang sách; ✅ 12 lab Python Ch02–Ch13 ở islp.readthedocs.io (tên file từng lab) |
| Hastie, Tibshirani, Friedman, *ESL* 2e | M1 đọc sâu; Chiều sâu ADV.1–ADV.6 | Miễn phí (PDF) | ◐ máy chủ hastie.su.domains từ chối kết nối ngày 2026-12-06; số chương lấy theo checklist ADV, số mục (7.3, 7.10.2, 10.10, 4.4.5) theo hiểu biết của mình |
| Tài liệu scikit-learn 1.9 | M1: pitfalls, CV, nested CV, TargetEncoder, calibration, chọn ngưỡng, metrics, ensemble, SVM, PCA, clustering | Miễn phí | ✅ từng trang được dẫn |
| Kaggle *Credit Card Fraud Detection* (ULB) | Dự án M1.7 | Miễn phí (cần tài khoản) | ✅ trang sống; ◐ số liệu (284.807 giao dịch, 492 gian lận): trang hiển thị bằng JavaScript, bản OpenML trả lỗi 500 |
| Bishop, *PRML* (2006) | M1 Chiều sâu: EM, hồi quy Bayes, GP | Miễn phí (PDF của Microsoft Research) | ✅ PDF sống; ◐ số chương (3, 6.4, 9) theo hiểu biết của mình |
| Murphy, *Probabilistic Machine Learning: An Introduction* | M1 tham khảo | Miễn phí (bản nháp PDF, CC BY-NC-ND) | ✅ trang sách, bản 2025-04-18; ◐ mục lục |
| Prince, *Understanding Deep Learning* (MIT Press 2023) | Trục M2: ch.1–12; Chiều sâu ch.13–21 | Miễn phí (PDF v5.0.2, 29/5/2025) | ✅ chủ đề từng chương qua tên notebook; ✅ có answer booklet cho sinh viên |
| Karpathy, *Neural Networks: Zero to Hero* | M2 (micrograd, makemore 1–5, Let's build GPT), M3 (GPT Tokenizer) | Miễn phí | ✅ 8 bài, trang ghi "ongoing" |
| Karpathy, *A Recipe for Training Neural Networks* (2019) | M2 debug | Miễn phí | ✅ trang sống |
| Bishop & Bishop, *Deep Learning: Foundations and Concepts* (2024) | M2 Chiều sâu | Miễn phí (đọc online) | ✅ trang sách, lời giải ch.2–10 |
| d2l.ai; Stanford CS231n | M2 tham khảo; bài tập CS231n ở Chiều sâu | Miễn phí | ✅ trang sống; ◐ nội dung từng assignment |
| Tài liệu PyTorch (`nn.MultiheadAttention`, tutorials) | M2 | Miễn phí | ✅ |
| Raschka, *Build a Large Language Model (From Scratch)* (Manning 2024) | Trục M3: ch.1–7, phụ lục E | Sách trả phí; code miễn phí | ✅ 7 chương và phụ lục A–E qua README của repo `rasbt/LLMs-from-scratch` |
| Chip Huyen, *AI Engineering* (2025) | M3: ch.1–6, 9 | Trả phí | ✅ 10 chương qua `ToC.md` của repo tác giả (đã kiểm khi làm S3) |
| Stanford CS336 *Language Modeling from Scratch* (Spring 2026) | M3 bài giảng post-training; Chiều sâu Assignment 1–5 | Miễn phí | ✅ danh sách bài giảng và 5 assignment |
| Karpathy, *minbpe* | M3 tokenizer | Miễn phí | ✅ `exercise.md` 5 bước |
| Hugging Face LLM Course | M3 tham khảo | Miễn phí | ✅ trang sống; ◐ danh sách chương |
| Bài báo: Attention (1706.03762), BPE Sennrich (1508.07909), LoRA (2106.09685), InstructGPT (2203.02155), DPO (2305.18290), RAG (2005.11401), SBERT (1908.10084), ColBERT (2004.12832), BEIR (2104.08663), Chinchilla (2203.15556), XGBoost (1603.02754), ResNet (1512.03385), LayerNorm (1607.06450), AdamW (1711.05101), DDPM (2006.11239), VAE (1312.6114) | M2, M3 | Miễn phí | ✅ trang arXiv |
| Cormack, Clarke, Büttcher, *Reciprocal Rank Fusion* (SIGIR 2009) | M3 câu 3 | Miễn phí | ✅ đọc PDF: $\mathrm{RRF}(d) = \sum_r 1/(k + r(d))$, $k = 60$ |
| statsmodels `mcnemar` | M3 câu 7 | Miễn phí | ✅ |
| Stanford CS229 | — | — | ◐ bản Summer 2026 không công khai ghi chú; không đưa vào |

## 4. Thứ tự theo phụ thuộc và nối giữa các module

Trong một module, thứ tự là Tầng A → E → Chiều sâu. Mọi tiên quyết của một chủ đề nằm ở cùng tầng hoặc tầng trước; build kiểm tra rằng tiên quyết tồn tại và không có chu trình. Giữa các module, lịch cũ xếp M1 ở GĐ3, M2 ở GĐ4, M3 ở GĐ5. Bộ đề ghi rõ nhóm ML dùng kiến thức của T1–T5: nếu M thấp mà T cũng thấp, học T trước. Các cạnh tiên quyết khác module:

| Cạnh | Lý do |
|---|---|
| `T3·expectation`, `T3·moments-mgf`, `T3·joint-distributions` → `ml-stat-learning`, `ml-bias-variance`, `ml-generative-classifiers` | Kỳ vọng, phương sai, Gauss nhiều chiều |
| `T4·estimation-mle`, `T4·regression-inference`, `T4·bootstrap`, `T4·bayesian-inference`, `T4·decision-theory`, `T4·pca-glm` → M1 | MLE cho logistic, suy luận hệ số, bootstrap, MAP, ngưỡng theo chi phí, PCA |
| `T1·la-orthogonality`, `T1·la-svd` → `ml-linear-regression`, `ml-regularization-map`, `ml-pca-svd`, `llm-lora` | Phép chiếu, SVD, hạng thấp |
| `T5·convex-functions`, `T5·duality-kkt`, `T5·gradient-methods`, `T5·sgd-ml-optimization` → `ml-logistic-regression`, `ml-svm-kernels`, `ml-gradient-boosting`, `dl-optimizers` | Lồi, đối ngẫu, gradient descent |
| `T2·autodiff-backprop` → `dl-micrograd` | Lan truyền ngược |
| `T3·entropy-kl` → `dl-loss-likelihood`, `dl-vae-flows`, `llm-alignment-dpo` | Cross-entropy, ELBO, ràng buộc KL |
| `P1·py-numpy-vectorization` → `ml-stat-learning`, `dl-mlp-numpy` | NumPy vector hoá |
| `A3·kmeans-lloyd` → `ml-clustering` | Lloyd đã cài ở A3 |
| `M1·ml-logistic-regression`, `M1·ml-bias-variance` → M2 | Softmax cross-entropy, double descent |
| `M2·dl-transformer-gpt`, `M2·dl-attention` → M3 | GPT, attention |
| `A3·llm-decoding` → `llm-pretraining-decoding`; `A3·ann-search` → `llm-hybrid-retrieval` | Giải mã; tìm láng giềng gần |
| `T4·hypothesis-testing` → `llm-eval-statistics` | McNemar, cỡ mẫu |
| `T4·learning-theory` → `dl-why-it-works` | Tổng quát hoá cổ điển và mạng quá tham số |

M3 trùng một phần với S3: `llm-inference-optimization` và `mls-llm-serving` cùng nói về KV cache; `llm-rag-project` và `mls-rag-architecture` cùng nói về RAG. M3 học cơ chế bên trong mô hình và cách đánh giá; S3 học thiết kế hệ thống quanh nó. Không thêm cạnh tiên quyết giữa hai bên vì học viên chọn S2 hoặc S3 ở Track B.

**Gợi ý học M3 song song với S3** (thêm 2026-12-06, nằm trong `summary` của M3 nên hiện ngay trên trang module M3; S3 có một dòng trỏ sang). Ba nguyên tắc: cơ chế (M3) trước thiết kế (S3) khi hai chủ đề cùng nói về một thứ; bộ test tiếng Việt và đồ án RAG luật lao động là **một** dự án chung; xen kẽ theo loại việc (code M3, design doc S3). Bảng 5 chặng ghép tầng A–B ↔ A–B, C ↔ C, D ↔ D, E ↔ E, rồi hai bài kiểm tra lại, với các ràng buộc thứ tự: `llm-inference-optimization` trước `mls-llm-serving`, `llm-hybrid-retrieval` trước `mls-rag-architecture`, `llm-judge-reliability` trước `mls-rag-evaluation`. Thứ tự này đã đối chiếu với tiên quyết thật của S3 (ví dụ `mls-rag-evaluation` cần `mls-rag-architecture`).

Ở tầng chi tiết của M1 và M2, app chỉ cho tiên quyết trong cùng môn. Vì vậy các cạnh sang T, P1, A3 được ghi trong phần "Liên hệ khác môn" của `knowledge`, không thành tiên quyết của app. Mục 7, điểm 2 giải thích ràng buộc này.

## 5. Roadmap theo module

Bảng dưới sinh từ YAML. **Làm** là mẫu cho checkpoint: chỉ tick khi có đầu ra kiểm chứng được. **Hiểu** là câu hỏi tự kiểm. Mình đã tự kiểm tính đúng của từng câu hỏi nhưng chưa có người khác duyệt, và tài liệu không kèm đáp án.

### M1 · ML cổ điển

**Tầng A — Nền: học thống kê và hồi quy tuyến tính** (ISLP ch.2–3)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `ml-stat-learning` | Học thống kê: f, sai số không giảm được, kNN và lời nguyền số chiều | ★ | ISLP ch.2 Statistical Learning; lab Ch02 | `T3·expectation`, `P1·py-numpy-vectorization` |
| `ml-bias-variance` | Phân rã bias–variance (câu 2 đề M1) | ★★ | ISLP 2.2.2; ESL 7.3 | `ml-stat-learning`, `T3·moments-mgf` |
| `ml-linear-regression` | Hồi quy tuyến tính: bình phương tối thiểu, suy luận về hệ số, chẩn đoán | ★★ | ISLP ch.3 Linear Regression; lab Ch03 | `ml-stat-learning`, `T1·la-orthogonality`, `T4·regression-inference` |

- `ml-stat-learning` — **Làm:** Lab ch.2 của ISLP; cài kNN regression bằng NumPy, vẽ sai số train và test theo k. **Hiểu:** Vì sao sai số train giảm đều còn sai số test có hình chữ U? Vì sao kNN hỏng khi số chiều tăng?
- `ml-bias-variance` — **Làm:** Chứng minh E[(y − f̂(x))²] = σ² + Bias² + Var; mô phỏng 200 tập train để ước lượng Bias² và Var của kNN theo k, của ridge theo λ. **Hiểu:** Kỳ vọng lấy theo cái gì (tập train, nhiễu của điểm mới)? k, độ sâu cây và λ đẩy Bias và Var theo chiều nào?
- `ml-linear-regression` — **Làm:** Lab ch.3; cài nghiệm bình phương tối thiểu bằng QR và so với statsmodels; tìm một ví dụ đa cộng tuyến làm hệ số đổi dấu. **Hiểu:** Vì sao nghiệm là hình chiếu trực giao? Khi nào p-value của hệ số không còn đáng tin?

**Tầng B — Phân loại** (ISLP ch.4)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `ml-logistic-regression` | Logistic regression: loss từ Bernoulli, gradient, Hessian (câu 1 đề M1) | ★★★ | ISLP 4.3; ESL 4.4 | `ml-linear-regression`, `T4·estimation-mle`, `T5·convex-functions` |
| `ml-generative-classifiers` | LDA, QDA, naive Bayes và so với logistic regression | ★★ | ISLP 4.4–4.5; lab Ch04 | `ml-logistic-regression`, `T3·joint-distributions` |

- `ml-logistic-regression` — **Làm:** Cài logistic regression bằng NumPy (gradient descent và Newton), kiểm gradient bằng sai phân hữu hạn, so với scikit-learn khi tắt regularization. **Hiểu:** Vì sao Hessian XᵀSX cho thấy loss lồi? Vì sao trọng số tiến ra vô cùng khi dữ liệu tách được tuyến tính, và regularization chữa thế nào?
- `ml-generative-classifiers` — **Làm:** Lab ch.4; cài LDA bằng NumPy (ước lượng trung bình, hiệp phương sai chung) và so biên quyết định với logistic regression. **Hiểu:** Mô hình sinh (generative) và mô hình phân biệt (discriminative) khác nhau ở cái được mô hình hoá? Khi nào LDA thắng logistic với ít dữ liệu?

**Tầng C — Đánh giá và chọn mô hình** (ISLP ch.5–6)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `ml-resampling` | Cross-validation và bootstrap | ★★ | ISLP ch.5 Resampling Methods; lab Ch05 | `ml-bias-variance`, `T4·bootstrap` |
| `ml-leakage-nested-cv` | Rò rỉ dữ liệu, Pipeline và nested CV (câu 4 đề M1) | ★★★ | scikit-learn: Common pitfalls, Nested CV example, TimeSeriesSplit, TargetEncoder | `ml-resampling` |
| `ml-regularization-map` | Ridge, lasso, chọn mô hình; L1/L2 như ước lượng MAP (câu 3 đề M1) | ★★★ | ISLP ch.6 Linear Model Selection and Regularization; lab Ch06; ESL 3.4 | `ml-resampling`, `T4·bayesian-inference`, `T1·la-svd` |

- `ml-resampling` — **Làm:** Lab ch.5; tự cài k-fold CV và bootstrap cho sai số chuẩn của một hệ số, so với công thức. **Hiểu:** LOOCV và 10-fold đánh đổi bias và variance của ước lượng sai số thế nào? Bootstrap ước lượng cái gì?
- `ml-leakage-nested-cv` — **Làm:** Tái hiện 3 tình huống leakage (chuẩn hoá trước khi chia, chia ngẫu nhiên chuỗi thời gian, target encoding trên toàn bộ dữ liệu) và đo điểm bị thổi phồng; cài nested CV bằng scikit-learn. **Hiểu:** Vì sao điểm CV của mô hình đã chọn siêu tham số bị lạc quan? Nested CV ước lượng cái gì, không ước lượng cái gì?
- `ml-regularization-map` — **Làm:** Lab ch.6; suy ra soft-thresholding một chiều; cài lasso bằng coordinate descent và so đường hệ số với scikit-learn. **Hiểu:** Prior Laplace và Gaussian cho ra L1 và L2 thế nào? Vì sao hình thoi của L1 cho nghiệm thưa còn hình tròn của L2 thì không?

**Tầng D — Cây, ensemble, SVM và học không giám sát** (ISLP ch.8, 9, 12; ESL ch.10, 15)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `ml-trees-forests` | Cây quyết định, bagging, random forest (câu 6 đề M1) | ★★ | ISLP ch.8 Tree-Based Methods; lab Ch08; ESL ch.15 | `ml-resampling` |
| `ml-gradient-boosting` | Gradient boosting là gradient descent trong không gian hàm | ★★★ | ISLP 8.2.3; ESL ch.10 (10.10); Chen & Guestrin, XGBoost (2016) | `ml-trees-forests`, `T5·gradient-methods` |
| `ml-svm-kernels` | SVM: lề cực đại, soft margin, kernel | ★★ | ISLP ch.9 Support Vector Machines; lab Ch09 | `ml-logistic-regression`, `T5·duality-kkt` |
| `ml-pca-svd` | PCA qua SVD | ★★ | ISLP 12.2; lab Ch12 | `T1·la-svd`, `T4·pca-glm` |
| `ml-clustering` | k-means và phân cụm phân cấp | ★★ | ISLP 12.4; lab Ch12 | `ml-pca-svd`, `A3·kmeans-lloyd` |

- `ml-trees-forests` — **Làm:** Lab ch.8; chứng minh Var của trung bình B cây tương quan ρ là ρσ² + (1 − ρ)σ²/B; đo ρ giữa các cây theo max_features. **Hiểu:** Vì sao bagging giảm variance mà không tăng bias? Lấy ngẫu nhiên thuộc tính làm giảm ρ thế nào?
- `ml-gradient-boosting` — **Làm:** Cài gradient boosting cho squared loss bằng cây của scikit-learn, so với GradientBoostingRegressor; thêm logistic loss. **Hiểu:** Vì sao residual chính là âm gradient của squared loss? Learning rate (shrinkage) và số cây đánh đổi nhau thế nào?
- `ml-svm-kernels` — **Làm:** Lab ch.9; so hinge loss với logistic loss trên cùng hình; thử kernel RBF với C và γ khác nhau. **Hiểu:** Vì sao chỉ support vector quyết định nghiệm? Kernel trick dựa vào điều gì của bài toán đối ngẫu?
- `ml-pca-svd` — **Làm:** Cài PCA bằng SVD (căn giữa dữ liệu), so thành phần và tỉ lệ phương sai giải thích với scikit-learn PCA. **Hiểu:** Vì sao thành phần chính là vector kỳ dị phải của X đã căn giữa? Vì sao phải chuẩn hoá khi các cột khác đơn vị?
- `ml-clustering` — **Làm:** Lab ch.12 phần phân cụm; so k-means với phân cụm phân cấp (complete, average, single linkage) trên cùng dữ liệu. **Hiểu:** Vì sao k-means chỉ đạt cực tiểu địa phương? Linkage nào cho chuỗi dài (chaining)?

**Tầng E — Đánh giá trên dữ liệu mất cân bằng và kiểm tra lại** (scikit-learn (thước đo, calibration, ngưỡng))

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `ml-imbalanced-metrics` | Thước đo khi mất cân bằng: precision, recall, ROC-AUC, PR-AUC (câu 5 đề M1) | ★★ | scikit-learn: Metrics and scoring; ISLP 4.4.2 | `ml-logistic-regression`, `ml-resampling` |
| `ml-calibration-threshold` | Hiệu chỉnh xác suất và chọn ngưỡng theo chi phí | ★★★ | scikit-learn: Probability calibration; Tuning the decision threshold | `ml-imbalanced-metrics`, `T4·decision-theory` |
| `ml-fraud-project` | Dự án: phát hiện gian lận trên bộ dữ liệu thật | ★★★ | Kaggle Credit Card Fraud Detection (ULB); scikit-learn | `ml-calibration-threshold`, `ml-gradient-boosting`, `ml-leakage-nested-cv` |
| `ml-retest` | Kiểm tra lại M1 (đạt từ 2 trở lên) | ★★ | Đề M1 (6 câu) | `ml-fraud-project`, `ml-regularization-map`, `ml-bias-variance`, `ml-pca-svd` |

- `ml-imbalanced-metrics` — **Làm:** Với 0,5% dương, tính accuracy của bộ phân loại "luôn âm"; vẽ ROC và PR của cùng một mô hình và giải thích vì sao chúng kể hai câu chuyện khác nhau. **Hiểu:** Vì sao ROC-AUC có thể cao khi precision thấp? Đường PR của bộ phân loại ngẫu nhiên nằm ở đâu?
- `ml-calibration-threshold` — **Làm:** Suy ra ngưỡng tối ưu p > 1/101 khi bỏ sót tốn 100, báo nhầm tốn 1; kiểm bằng TunedThresholdClassifierCV với scorer chi phí. **Hiểu:** Vì sao ngưỡng theo chi phí chỉ đúng khi xác suất đã hiệu chỉnh? Platt scaling và isotonic khác nhau ở đâu, khi nào isotonic overfit?
- `ml-fraud-project` — **Làm:** Pipeline đầy đủ: chia theo thời gian, logistic và gradient boosting, PR-AUC, calibration, ngưỡng theo chi phí; báo cáo chi phí kỳ vọng trên tập test. **Hiểu:** Vì sao chia theo thời gian ở đây chứ không chia ngẫu nhiên? Đổi tỉ lệ chi phí thì cái gì phải làm lại, cái gì không?
- `ml-retest` — **Làm:** Làm lại 6 câu đề M1 không xem tài liệu, tự chấm theo L0–L3; câu dưới L2 quay lại chủ đề tương ứng. **Hiểu:** Câu nào bạn chỉ nhớ đáp án mà không suy ra lại được?

**Chiều sâu — Chiều sâu** (8 chủ đề)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `ml-esl-supervised-overview` | ESL ch.2: tổng quan học có giám sát, lời nguyền số chiều (ADV.1) | ★★★★ | ESL ch.2 Overview of Supervised Learning | `ml-bias-variance` |
| `ml-esl-linear-shrinkage` | ESL ch.3: ridge co theo vector kỳ dị, lasso, LAR, PCR (ADV.2) | ★★★★ | ESL ch.3 Linear Methods for Regression | `ml-regularization-map`, `ml-pca-svd` |
| `ml-esl-lda-vs-logistic` | ESL ch.4: LDA so với logistic regression (ADV.3) | ★★★★ | ESL ch.4 Linear Methods for Classification (4.4.5) | `ml-generative-classifiers` |
| `ml-esl-model-assessment` | ESL ch.7: bậc tự do hiệu dụng, AIC, BIC, optimism (ADV.4) | ★★★★ | ESL ch.7 Model Assessment and Selection | `ml-resampling`, `ml-regularization-map` |
| `ml-esl-boosting-adaboost` | ESL ch.10 và 15: AdaBoost là forward stagewise với exponential loss (ADV.5) | ★★★★ | ESL ch.10 Boosting and Additive Trees; ch.15 Random Forests | `ml-gradient-boosting` |
| `ml-esl-new-chapter` | Đọc một chương ESL chưa học và giải 2 bài tập (ADV.6) | ★★★★ | ESL — một chương tuỳ chọn (ví dụ ch.5 Basis Expansions, ch.9 Additive Models, ch.14 Unsupervised) | `ml-esl-supervised-overview`, `ml-esl-model-assessment` |
| `ml-em-mixtures` | Mô hình hỗn hợp Gauss và thuật toán EM | ★★★★ | Bishop, PRML ch.9 Mixture Models and EM; ESL 8.5 | `ml-clustering`, `T4·estimation-mle` |
| `ml-gaussian-processes` | Hồi quy Bayes và Gaussian process | ★★★★ | Bishop, PRML ch.3 (Bayesian linear regression) và ch.6.4 (Gaussian processes); Murphy, PML 1 | `ml-regularization-map`, `T4·bayesian-modeling` |

- `ml-esl-supervised-overview` — **Làm:** Làm 4 bài tập cuối chương 2 của ESL. **Hiểu:** Vì sao trong số chiều cao hầu hết điểm nằm gần biên của khối? Hồi quy tuyến tính và kNN là hai cực của đánh đổi nào?
- `ml-esl-linear-shrinkage` — **Làm:** Chứng minh ridge co thành phần theo hướng vector kỳ dị u_j của X với hệ số d_j²/(d_j² + λ); so với PCR (giữ hoặc bỏ hẳn). **Hiểu:** Vì sao ridge co mạnh nhất theo hướng có phương sai nhỏ? LAR liên hệ với đường lasso thế nào?
- `ml-esl-lda-vs-logistic` — **Làm:** Viết so sánh LDA và logistic về giả định và hàm mục tiêu (likelihood đầy đủ và likelihood có điều kiện); mô phỏng khi giả định Gauss sai. **Hiểu:** Vì sao cả hai cho biên tuyến tính mà hệ số khác nhau? LDA dùng thêm thông tin gì từ phân phối của x?
- `ml-esl-model-assessment` — **Làm:** Tính bậc tự do hiệu dụng của ridge df(λ) = Σ d_j²/(d_j² + λ) và vẽ theo λ; so chọn λ bằng AIC (Cp) với CV. **Hiểu:** Optimism của sai số train là gì và vì sao bằng 2·Σ Cov(ŷ_i, y_i)/N? Vì sao CV ước lượng sai số kỳ vọng tốt hơn sai số có điều kiện?
- `ml-esl-boosting-adaboost` — **Làm:** Suy ra AdaBoost từ forward stagewise additive modeling với exponential loss; chứng minh minimizer của exponential loss là nửa log-odds. **Hiểu:** Exponential loss khác deviance (logistic) ở đâu khi có nhãn sai? Vì sao random forest khó overfit theo số cây?
- `ml-esl-new-chapter` — **Làm:** Đọc trọn một chương chưa học mà không tra nguồn khác, viết tóm tắt 1–2 trang và giải 2 bài tập. **Hiểu:** Ý chính của chương nối với những gì đã học ở M1 ở đâu?
- `ml-em-mixtures` — **Làm:** Cài EM cho hỗn hợp Gauss bằng NumPy, kiểm log-likelihood không giảm qua từng vòng; so với k-means và GaussianMixture. **Hiểu:** Vì sao EM tăng log-likelihood mỗi vòng (cận dưới ELBO)? k-means là giới hạn nào của EM?
- `ml-gaussian-processes` — **Làm:** Cài hồi quy tuyến tính Bayes và GP regression với kernel RBF bằng NumPy, vẽ khoảng tin cậy dự đoán; chọn siêu tham số bằng marginal likelihood. **Hiểu:** Ridge là trung bình hậu nghiệm của mô hình nào? Vì sao marginal likelihood tự phạt mô hình quá phức tạp?

### M2 · Deep learning

**Tầng A — Nền: mạng nơ-ron và lan truyền ngược** (UDL ch.1–4; Karpathy micrograd)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `dl-shallow-deep-networks` | Học có giám sát, mạng nông và mạng sâu | ★ | UDL ch.1–4 (Introduction, Supervised learning, Shallow networks, Deep networks) | `M1·ml-logistic-regression` |
| `dl-micrograd` | Autograd vô hướng: micrograd | ★★ | Karpathy, Zero to Hero bài 1 (micrograd) | `dl-shallow-deep-networks`, `T2·autodiff-backprop` |
| `dl-mlp-numpy` | MLP 2 lớp bằng NumPy với gradient check (câu 1 đề M2) | ★★★ | UDL ch.7.1–7.4; CS231n Neural Networks notes | `dl-micrograd`, `P1·py-numpy-vectorization` |
| `dl-pytorch-basics` | PyTorch: tensor, autograd, nn.Module, vòng lặp huấn luyện | ★ | PyTorch tutorials (Learn the Basics); d2l.ai ch.2–3 | `dl-mlp-numpy` |

- `dl-shallow-deep-networks` — **Làm:** Notebook UDL ch.3–4: đếm số vùng tuyến tính của mạng ReLU nông và sâu; vẽ hàm do mạng 1 lớp ẩn biểu diễn. **Hiểu:** Vì sao mạng ReLU là hàm tuyến tính từng mảnh? Vì sao độ sâu cho nhiều vùng hơn độ rộng với cùng số tham số?
- `dl-micrograd` — **Làm:** Gõ lại micrograd: lớp Value với +, *, tanh, exp, pow, backward theo thứ tự topo; huấn luyện MLP nhỏ và so gradient với PyTorch. **Hiểu:** Vì sao phải cộng dồn (+=) gradient chứ không gán? Thứ tự topo cần thiết vì đâu?
- `dl-mlp-numpy` — **Làm:** Cài forward và backward dạng ma trận cho MLP 2 lớp (ReLU, softmax cross-entropy), gradient check sai số tương đối < 10⁻⁶, huấn luyện trên dữ liệu xoắn ốc đạt > 95%. **Hiểu:** Vì sao gradient check dùng sai phân trung tâm và float64? Đường loss trên dữ liệu xoắn ốc có đoạn phẳng vì sao?
- `dl-pytorch-basics` — **Làm:** Viết lại MLP của chủ đề trước bằng nn.Module, DataLoader, optimizer; kiểm gradient của autograd trùng với bản NumPy. **Hiểu:** model.train() và model.eval() đổi gì? Vì sao phải zero_grad mỗi bước?

**Tầng B — Loss, tối ưu và khởi tạo** (UDL ch.5–7; Karpathy makemore 3–4)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `dl-loss-likelihood` | Hàm loss từ likelihood: MSE, cross-entropy | ★★ | UDL ch.5 Loss functions | `dl-shallow-deep-networks`, `T4·estimation-mle`, `T3·entropy-kl` |
| `dl-optimizers` | SGD, momentum, Adam và lịch learning rate | ★★ | UDL ch.6 Fitting models | `dl-loss-likelihood`, `T5·sgd-ml-optimization` |
| `dl-gradients-init` | Gradient biến mất, bùng nổ và khởi tạo He (câu 2 đề M2) | ★★★ | UDL ch.7 Gradients and initialization; Karpathy makemore phần 3 (Activations & Gradients, BatchNorm) | `dl-optimizers`, `dl-mlp-numpy` |
| `dl-backprop-manual` | Backprop thủ công qua BatchNorm và cross-entropy | ★★★ | Karpathy makemore phần 4 (Becoming a Backprop Ninja) | `dl-gradients-init` |

- `dl-loss-likelihood` — **Làm:** Suy ra MSE từ giả định đầu ra Gauss và cross-entropy từ Bernoulli và categorical; cài softmax cross-entropy ổn định số (log-sum-exp). **Hiểu:** Mạng dự đoán tham số của phân phối nào thì loss là gì? Vì sao cross-entropy bằng KL cộng hằng số?
- `dl-optimizers` — **Làm:** Cài SGD, momentum, Adam bằng NumPy trên hàm Rosenbrock và trên MLP; vẽ quỹ đạo và đường loss theo learning rate. **Hiểu:** Momentum làm mượt hướng nào? Vì sao Adam cần bias correction ở các bước đầu?
- `dl-gradients-init` — **Làm:** Suy ra Var(W) = 2/n_in bằng lập luận giữ phương sai; mạng 50 lớp: vẽ histogram activation và gradient từng lớp với khởi tạo ngẫu nhiên, Xavier và He. **Hiểu:** ReLU, khởi tạo, residual connection và normalization mỗi cái chữa gradient biến mất ở đâu?
- `dl-backprop-manual` — **Làm:** Làm bài tập của makemore phần 4: tự tính gradient qua embedding, linear, BatchNorm, tanh, cross-entropy và so với autograd. **Hiểu:** Vì sao gradient của cross-entropy theo logit là softmax − one-hot? Gradient qua BatchNorm có ba nhánh nào?

**Tầng C — Tổng quát hoá và regularization** (UDL ch.8–9)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `dl-double-descent` | Đo hiệu năng, bias–variance trong deep learning, double descent | ★★ | UDL ch.8 Measuring performance | `dl-pytorch-basics`, `M1·ml-bias-variance` |
| `dl-regularization-adamw` | Regularization: weight decay, dropout, augmentation; L2 và AdamW (câu 7 đề M2) | ★★★ | UDL ch.9 Regularization; Loshchilov & Hutter, Decoupled Weight Decay Regularization (2019) | `dl-double-descent`, `dl-optimizers` |

- `dl-double-descent` — **Làm:** Tự vẽ đường double descent trên dữ liệu nhỏ (ví dụ random features hoặc MLP trên MNIST rút gọn có nhiễu nhãn) theo số tham số. **Hiểu:** Vì sao sai số test lại giảm khi vượt ngưỡng nội suy? Nhiễu nhãn làm đỉnh đó cao hơn vì sao?
- `dl-regularization-adamw` — **Làm:** Chỉ ra bằng công thức và bằng số rằng với Adam, L2 trong loss khác weight decay tách rời; so Adam + L2 với AdamW trên cùng mạng. **Hiểu:** Vì sao hai cách chỉ tương đương với SGD? Trong Adam số hạng L2 bị chia cho √v nên tham số nào bị phạt ít hơn?

**Tầng D — Kiến trúc: CNN, ResNet, attention, transformer** (UDL ch.10–12; Karpathy Let's build GPT)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `dl-cnn` | Mạng tích chập: kích thước, số tham số, receptive field (câu 5 đề M2) | ★★ | UDL ch.10 Convolutional networks; CS231n Convolutional Networks notes | `dl-pytorch-basics` |
| `dl-resnet-cifar` | Residual network và huấn luyện trên CIFAR-10 | ★★★ | UDL ch.11 Residual networks; He et al., Deep Residual Learning (2015) | `dl-cnn`, `dl-gradients-init`, `dl-regularization-adamw` |
| `dl-normalization` | BatchNorm và LayerNorm: trục chuẩn hoá, train và eval (câu 4 đề M2) | ★★ | UDL 11.4; Ba et al., Layer Normalization (2016) | `dl-backprop-manual` |
| `dl-attention` | Scaled dot-product và multi-head attention (câu 3 đề M2) | ★★★ | UDL ch.12 Transformers; Vaswani et al., Attention Is All You Need (2017); PyTorch nn.MultiheadAttention | `dl-pytorch-basics`, `T1·la-geometry` |
| `dl-transformer-gpt` | Transformer decoder: Let's build GPT | ★★★ | Karpathy, Let's build GPT: from scratch, in code, spelled out; UDL 12.7 | `dl-attention`, `dl-normalization`, `dl-resnet-cifar` |

- `dl-cnn` — **Làm:** Tính tay đầu ra và số tham số (3×224×224, 64 filter 7×7, stride 2, pad 3 → 64×112×112, 9.472 tham số), kiểm bằng nn.Conv2d; cài conv2d bằng im2col. **Hiểu:** Tích chập đẳng biến tịnh tiến nghĩa là gì, pooling đổi điều đó thế nào? Receptive field tăng theo độ sâu và stride ra sao?
- `dl-resnet-cifar` — **Làm:** Train ResNet nhỏ trên CIFAR-10 đạt > 85% test accuracy trên Colab GPU (augmentation, lịch learning rate, BatchNorm); ghi lại các thử nghiệm. **Hiểu:** Vì sao residual connection giải quyết shattered gradients? Bỏ BatchNorm thì phải đổi gì để vẫn train được?
- `dl-normalization` — **Làm:** Cài BatchNorm và LayerNorm bằng PyTorch thuần, so với nn.BatchNorm1d và nn.LayerNorm cả ở train và eval; tái hiện lỗi quên model.eval(). **Hiểu:** Vì sao transformer dùng LayerNorm? Running mean và running var dùng khi nào, và batch nhỏ làm hỏng BatchNorm thế nào?
- `dl-attention` — **Làm:** Viết công thức kèm kích thước tensor; cài multi-head attention từ đầu, nạp chung trọng số và so khớp với nn.MultiheadAttention (cả causal mask). **Hiểu:** Vì sao chia cho √d_k (phương sai của qᵀk)? Độ phức tạp O(n²) theo độ dài chuỗi đến từ đâu?
- `dl-transformer-gpt` — **Làm:** Gõ lại GPT ký tự của Karpathy (block: attention, MLP, residual, LayerNorm), train trên tiny Shakespeare, so loss khi bỏ từng thành phần. **Hiểu:** Pre-norm và post-norm khác nhau ở đâu? Positional embedding cần vì attention có tính chất gì?

**Tầng E — Debug huấn luyện và kiểm tra lại** (Karpathy, A Recipe for Training Neural Networks)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `dl-training-debug` | Quy trình debug huấn luyện (câu 6 đề M2) | ★★★ | Karpathy, A Recipe for Training Neural Networks (2019); UDL ch.7 | `dl-transformer-gpt` |
| `dl-retest` | Kiểm tra lại M2 (đạt từ 2,5 trở lên) | ★★★ | Đề M2 (7 câu) | `dl-training-debug`, `dl-regularization-adamw`, `dl-cnn` |

- `dl-training-debug` — **Làm:** Cài lỗi có chủ đích (learning rate quá lớn, log(0), nhãn lệch, quên zero_grad, quên eval) rồi tìm bằng quy trình; viết checklist debug của riêng bạn. **Hiểu:** Vì sao overfit một batch là phép thử đầu tiên? Norm gradient theo từng lớp chỉ ra lỗi gì?
- `dl-retest` — **Làm:** Làm lại 7 câu đề M2 không xem tài liệu, code chạy được; tự chấm theo L0–L3, câu dưới L2 quay lại chủ đề tương ứng. **Hiểu:** Câu nào bạn cài được nhưng chưa giải thích được vì sao nó đúng?

**Chiều sâu — Chiều sâu** (7 chủ đề)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `dl-wavenet-makemore` | makemore: từ MLP tới WaveNet | ★★★ | Karpathy makemore phần 1, 2, 5; Bengio et al. (2003); van den Oord et al., WaveNet (2016) | `dl-backprop-manual` |
| `dl-cs231n-assignments` | Bài tập CS231n | ★★★★ | Stanford CS231n, Assignments 1–3 | `dl-resnet-cifar`, `dl-transformer-gpt` |
| `dl-gnn` | Mạng nơ-ron đồ thị | ★★★★ | UDL ch.13 Graph neural networks | `dl-attention` |
| `dl-vae-flows` | Mô hình sinh: VAE và normalizing flows | ★★★★ | UDL ch.14, 16, 17; Kingma & Welling, Auto-Encoding Variational Bayes (2013) | `dl-resnet-cifar`, `T3·entropy-kl` |
| `dl-diffusion` | Diffusion model | ★★★★ | UDL ch.18 Diffusion models; Ho et al., DDPM (2020) | `dl-vae-flows` |
| `dl-why-it-works` | Vì sao deep learning hoạt động: overparameterization, lottery ticket, adversarial | ★★★★ | UDL ch.20 Why does deep learning work? | `dl-double-descent`, `T4·learning-theory` |
| `dl-bishop-foundations` | Bishop & Bishop, Deep Learning: Foundations and Concepts | ★★★★ | Bishop & Bishop, Deep Learning: Foundations and Concepts (2024), bản đọc online miễn phí | `dl-transformer-gpt` |

- `dl-wavenet-makemore` — **Làm:** Gõ lại makemore bigram → MLP → WaveNet phân cấp, so loss validation và số tham số giữa các bước. **Hiểu:** Gộp ngữ cảnh phân cấp (dilated) hơn MLP phẳng ở đâu?
- `dl-cs231n-assignments` — **Làm:** Làm các bài tập CS231n (kNN, SVM, softmax, two-layer net, BatchNorm, dropout, CNN, transformer cho captioning) và qua mọi kiểm tra trong notebook. **Hiểu:** Phần nào trong bài tập bạn đã làm ở M2 và phần nào mới?
- `dl-gnn` — **Làm:** Cài GCN bằng ma trận kề chuẩn hoá trên bộ Cora, so với MLP không dùng cạnh. **Hiểu:** Vì sao GNN phải bất biến với hoán vị node? Over-smoothing khi chồng nhiều lớp là gì?
- `dl-vae-flows` — **Làm:** Suy ra ELBO; cài VAE trên MNIST với reparameterization trick, vẽ không gian ẩn. **Hiểu:** Vì sao không backprop qua phép lấy mẫu được nếu không reparameterize? Flow đổi được likelihood chính xác nhờ đâu?
- `dl-diffusion` — **Làm:** Cài DDPM nhỏ trên dữ liệu 2D (hình xoắn ốc) rồi trên MNIST; vẽ quá trình khử nhiễu. **Hiểu:** Vì sao dự đoán nhiễu tương đương với tối ưu ELBO (bỏ trọng số)? Số bước lấy mẫu đánh đổi với chất lượng thế nào?
- `dl-why-it-works` — **Làm:** Tái hiện lottery ticket nhỏ (tỉa trọng số rồi train lại từ khởi tạo gốc) và tấn công FGSM trên mạng MNIST. **Hiểu:** Vì sao lý thuyết tổng quát hoá cổ điển không giải thích được mạng quá tham số? FGSM khai thác tính chất gì?
- `dl-bishop-foundations` — **Làm:** Đọc các chương về xác suất, mạng, transformer, mô hình sinh để đối chiếu với UDL; giải bài tập có lời giải (ch.2–10). **Hiểu:** Cách trình bày của Bishop khác UDL ở chỗ nào (xác suất trước hay hàm trước)?

### M3 · LLM, RAG và đánh giá

**Tầng A — Tokenizer và dữ liệu văn bản** (Raschka ch.1–2; Karpathy GPT Tokenizer)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `llm-overview` | LLM là gì: pretraining, fine-tune, kiến trúc decoder-only | ★ | Raschka ch.1 Understanding Large Language Models; AI Engineering ch.1 | `M2·dl-transformer-gpt` |
| `llm-bpe-tokenizer` | BPE và tokenizer cho tiếng Việt (câu 1 đề M3) | ★★★ | Raschka ch.2; Karpathy, Let's build the GPT Tokenizer; minbpe exercise; Sennrich et al. (2016) | `llm-overview` |
| `llm-text-data` | Dữ liệu cho LM: cửa sổ trượt, embedding token và vị trí | ★★ | Raschka ch.2 Working with Text Data | `llm-bpe-tokenizer` |

- `llm-overview` — **Làm:** Vẽ sơ đồ vòng đời một LLM (dữ liệu → pretraining → SFT → alignment → suy luận) và gắn mỗi bước với chủ đề M3 tương ứng. **Hiểu:** Encoder-only, decoder-only và encoder-decoder khác nhau ở attention mask nào và hợp với việc gì?
- `llm-bpe-tokenizer` — **Làm:** Chạy tay 3 bước merge trên {"low": 5, "lower": 2, "newest": 6, "widest": 3}; tự cài BPE mức byte theo bài tập minbpe; đo số token của cùng một đoạn tiếng Việt và tiếng Anh với vài tokenizer. **Hiểu:** Vì sao tiếng Việt có dấu tốn nhiều token hơn và điều đó ảnh hưởng chi phí, độ dài ngữ cảnh, chất lượng thế nào?
- `llm-text-data` — **Làm:** Cài Dataset cửa sổ trượt (input, target lệch 1 token) và lớp embedding token + vị trí; kiểm kích thước tensor từng bước. **Hiểu:** Stride của cửa sổ trượt đánh đổi giữa trùng lặp dữ liệu và số mẫu thế nào?

**Tầng B — GPT từ đầu: attention, mô hình, pretraining** (Raschka ch.3–5)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `llm-attention-impl` | Cài attention: self-attention, causal, multi-head, dropout | ★★ | Raschka ch.3 Coding Attention Mechanisms | `llm-text-data`, `M2·dl-attention` |
| `llm-gpt-model` | Mô hình GPT và đếm số tham số | ★★★ | Raschka ch.4 Implementing a GPT Model from Scratch | `llm-attention-impl` |
| `llm-pretraining-decoding` | Pretraining nhỏ và chiến lược giải mã | ★★★ | Raschka ch.5 Pretraining on Unlabeled Data | `llm-gpt-model`, `A3·llm-decoding` |

- `llm-attention-impl` — **Làm:** Gõ lại các lớp attention của ch.3 (từ bản không trọng số tới MultiHeadAttention gộp ma trận), kiểm causal mask bằng cách đổi token tương lai và thấy đầu ra không đổi. **Hiểu:** Vì sao gộp Q, K, V của mọi head vào một phép nhân ma trận cho kết quả như tách riêng?
- `llm-gpt-model` — **Làm:** Gõ lại GPT-2 small (124M) của ch.4, đếm tham số bằng công thức theo d_model, số lớp, vocab và so với sum(p.numel()); giải thích chênh lệch do weight tying. **Hiểu:** Phần lớn tham số nằm ở đâu (embedding, attention, MLP)? Số tham số MLP gấp mấy lần attention trong một block?
- `llm-pretraining-decoding` — **Làm:** Pretrain trên một corpus nhỏ, vẽ đường loss train và validation; so greedy, temperature, top-k trên cùng prompt; nạp trọng số GPT-2 công khai. **Hiểu:** Perplexity liên hệ với cross-entropy thế nào? Vì sao corpus nhỏ làm mô hình học thuộc lòng nhanh?

**Tầng C — Fine-tune và alignment** (Raschka ch.6–7, phụ lục E; AI Engineering ch.2, 7; CS336)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `llm-finetune-classification` | Fine-tune GPT cho phân loại văn bản | ★★ | Raschka ch.6 Finetuning for Text Classification | `llm-pretraining-decoding` |
| `llm-instruction-tuning` | Instruction tuning (SFT) | ★★ | Raschka ch.7 Finetuning to Follow Instructions | `llm-finetune-classification` |
| `llm-lora` | LoRA và chọn giữa prompt, RAG, fine-tune (câu 4 đề M3) | ★★★ | Raschka phụ lục E; Hu et al., LoRA (2021); AI Engineering ch.7 | `llm-instruction-tuning`, `T1·la-svd` |
| `llm-alignment-dpo` | Pretraining, SFT, RLHF và DPO: hàm mục tiêu (câu 5 đề M3) | ★★★ | AI Engineering ch.2; Ouyang et al., InstructGPT (2022); Rafailov et al., DPO (2023); CS336 bài giảng post-training | `llm-instruction-tuning`, `T3·entropy-kl` |

- `llm-finetune-classification` — **Làm:** Thay đầu ra bằng lớp phân loại, fine-tune trên bộ spam của ch.6; so fine-tune toàn bộ với chỉ fine-tune lớp cuối. **Hiểu:** Vì sao dùng token cuối cùng làm biểu diễn của cả câu trong mô hình causal?
- `llm-instruction-tuning` — **Làm:** Định dạng dữ liệu instruction, mask loss của phần prompt, fine-tune và chấm đầu ra bằng một LLM khác như ch.7. **Hiểu:** Vì sao chỉ tính loss trên phần trả lời? Dữ liệu SFT ít mà chất lượng cao hơn nhiều mà nhiễu vì sao?
- `llm-lora` — **Làm:** Tính 65.536 so với ~16,8 triệu tham số cho 4096×4096, r = 8; cài lớp LoRA, fine-tune trên Colab và so với fine-tune toàn bộ về bộ nhớ và chất lượng. **Hiểu:** Vì sao khởi tạo B = 0? Vì sao cập nhật hạng thấp vẫn đủ? Tiêu chí chọn prompt, RAG hay fine-tune?
- `llm-alignment-dpo` — **Làm:** Viết hàm mục tiêu của từng giai đoạn; suy ra loss DPO từ mục tiêu RLHF có ràng buộc KL; cài loss DPO trên batch giả và kiểm dấu gradient. **Hiểu:** Mô hình tham chiếu và hệ số β đóng vai trò gì? DPO bỏ được bước nào của RLHF?

**Tầng D — Đánh giá LLM** (AI Engineering ch.3–4)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `llm-eval-methods` | Phương pháp đánh giá: thước đo chính xác, tương đồng, AI-as-judge | ★★ | AI Engineering ch.3 Evaluation Methodology, ch.4 Evaluate AI Systems | `llm-overview` |
| `llm-judge-reliability` | Độ tin cậy của LLM-as-judge và đánh giá faithfulness (câu 6 đề M3) | ★★★ | AI Engineering ch.3; Zheng et al., Judging LLM-as-a-Judge (MT-Bench, 2023); RAGAS metrics | `llm-eval-methods` |
| `llm-eval-statistics` | So sánh hai prompt: McNemar và cỡ mẫu (câu 7 đề M3) | ★★★ | statsmodels mcnemar; AI Engineering ch.4 | `llm-eval-methods`, `T4·hypothesis-testing` |

- `llm-eval-methods` — **Làm:** Xây bộ test 50 câu cho một tác vụ tiếng Việt, có tiêu chí chấm viết rõ; chấm bằng exact match, độ tương đồng embedding và LLM. **Hiểu:** Khi nào thước đo tự động đủ, khi nào phải có người chấm? Vì sao cần bộ test riêng cho từng thành phần?
- `llm-judge-reliability` — **Làm:** Tự gán nhãn 50 mẫu, cho LLM chấm cùng tiêu chí, tính Cohen's kappa; đo thiên lệch vị trí (đổi thứ tự hai câu trả lời) và thiên lệch độ dài. **Hiểu:** Vì sao phải tách đánh giá retrieval và generation? Kappa sửa điều gì mà tỉ lệ đồng ý thô bỏ qua?
- `llm-eval-statistics` — **Làm:** Chạy McNemar trên kết quả đúng/sai của hai prompt trên cùng bộ test; ước lượng cỡ mẫu để phát hiện chênh 5 điểm phần trăm với power 80% bằng mô phỏng. **Hiểu:** Vì sao không dùng kiểm định hai mẫu độc lập? Cỡ mẫu phụ thuộc vào tỉ lệ cặp bất đồng thế nào?

**Tầng E — Prompt, RAG, tối ưu suy luận và kiểm tra lại** (AI Engineering ch.5, 6, 9)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `llm-prompting` | Prompt engineering và phòng thủ prompt injection | ★ | AI Engineering ch.5 Prompt Engineering | `llm-eval-methods` |
| `llm-retrieval-metrics` | Thước đo retrieval: Recall@k, MRR, nDCG (câu 2 đề M3) | ★★ | AI Engineering ch.6; Thakur et al., BEIR (2021) | `llm-eval-methods` |
| `llm-hybrid-retrieval` | BM25, dense, hybrid, chunking, reranker và RRF (câu 3 đề M3) | ★★★ | AI Engineering ch.6; Reimers & Gurevych, SBERT (2019); Cormack et al., RRF (2009) | `llm-retrieval-metrics`, `A3·ann-search` |
| `llm-rag-project` | Dự án RAG: hybrid search và reranker, đo trước và sau | ★★★ | AI Engineering ch.6; Lewis et al., RAG (2020) | `llm-hybrid-retrieval`, `llm-judge-reliability`, `llm-prompting` |
| `llm-inference-optimization` | Tối ưu suy luận: KV cache, batching, quantization | ★★★ | AI Engineering ch.9 Inference Optimization | `llm-gpt-model` |
| `llm-retest` | Kiểm tra lại M3 (đạt từ 2,5 trở lên) | ★★★ | Đề M3 (7 câu) | `llm-rag-project`, `llm-lora`, `llm-alignment-dpo`, `llm-eval-statistics` |

- `llm-prompting` — **Làm:** Viết và đánh giá 3 phiên bản prompt cho một tác vụ trên bộ test của `llm-eval-methods`; thử 5 kiểu prompt injection và một cách phòng thủ. **Hiểu:** Vì sao thay đổi nhỏ trong prompt cần đánh giá lại trên cả bộ test? Prompt injection gián tiếp qua tài liệu RAG xảy ra thế nào?
- `llm-retrieval-metrics` — **Làm:** Tính tay Recall@3 = 0,5, MRR = 1, nDCG@5 ≈ 0,877 cho ví dụ của đề; cài ba hàm và kiểm trên ví dụ đó. **Hiểu:** Trong pipeline có reranker, tầng truy hồi nên tối ưu Recall@k còn tầng rerank tối ưu nDCG hay MRR, vì sao?
- `llm-hybrid-retrieval` — **Làm:** Cài BM25, dense retrieval bằng một mô hình embedding đa ngôn ngữ và hybrid bằng RRF (k = 60); so Recall@k theo cách chunk. **Hiểu:** Vì sao RRF không cần chuẩn hoá điểm? Cross-encoder chính xác hơn bi-encoder nhưng chậm hơn vì sao?
- `llm-rag-project` — **Làm:** RAG trên một bộ tài liệu tiếng Việt (dùng luôn đồ án RAG luật lao động nếu học S3): bộ test có nhãn tài liệu liên quan, đo Recall@k trước và sau khi thêm hybrid và reranker, đo faithfulness của câu trả lời. **Hiểu:** Lỗi của hệ thống nằm ở retrieval hay generation, và bạn biết bằng số liệu nào?
- `llm-inference-optimization` — **Làm:** Thêm KV cache vào GPT tự cài, đo tốc độ sinh trước và sau; tính bộ nhớ KV cache theo số lớp, số head, d_head, độ dài chuỗi và batch. **Hiểu:** Vì sao giai đoạn prefill bị giới hạn bởi tính toán còn decode bị giới hạn bởi băng thông bộ nhớ? (liên hệ S3 `mls-llm-serving`)
- `llm-retest` — **Làm:** Làm lại 7 câu đề M3 không xem tài liệu; tự chấm theo L0–L3, câu dưới L2 quay lại chủ đề tương ứng. **Hiểu:** Câu nào bạn tính được nhưng chưa nói được khi nào nên dùng?

**Chiều sâu — Chiều sâu** (7 chủ đề)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `llm-cs336-basics` | CS336 Assignment 1: tokenizer, Transformer LM, optimizer, huấn luyện | ★★★★ | Stanford CS336 (Spring 2026), Assignment 1 Basics | `llm-pretraining-decoding` |
| `llm-cs336-systems` | CS336 Assignment 2: hệ thống (profiling, FlashAttention, song song phân tán) | ★★★★ | Stanford CS336 (Spring 2026), Assignment 2 Systems | `llm-cs336-basics`, `llm-inference-optimization` |
| `llm-scaling-laws` | Scaling laws: Chinchilla | ★★★★ | Hoffmann et al., Training Compute-Optimal LLMs (2022); CS336 Assignment 3 Scaling | `llm-pretraining-decoding` |
| `llm-pretraining-data` | Dữ liệu pretraining: lọc, khử trùng lặp, chất lượng | ★★★★ | Stanford CS336 (Spring 2026), Assignment 4 Data; AI Engineering ch.8 | `llm-pretraining-decoding` |
| `llm-rl-reasoning` | Alignment và RL cho suy luận (SFT, RL với phần thưởng kiểm được, DPO) | ★★★★ | Stanford CS336 (Spring 2026), Assignment 5 Alignment and Reasoning RL; DPO paper | `llm-alignment-dpo`, `llm-cs336-basics` |
| `llm-late-interaction` | Late interaction: ColBERT | ★★★★ | Khattab & Zaharia, ColBERT (2020) | `llm-hybrid-retrieval` |
| `llm-papers-classics` | Đọc bài báo gốc: Attention, GPT-2/3, InstructGPT, LoRA, RAG | ★★★★ | Vaswani et al. (2017); Radford et al. (2019); Brown et al. (2020); Ouyang et al. (2022); Hu et al. (2021); Lewis et al. (2020) | `llm-alignment-dpo`, `llm-rag-project` |

- `llm-cs336-basics` — **Làm:** Làm Assignment 1: BPE tokenizer, Transformer LM, AdamW, vòng huấn luyện từ đầu, qua toàn bộ test của bài. **Hiểu:** Phần nào bạn đã cài ở M3 nhưng chưa đủ tối ưu để huấn luyện thật?
- `llm-cs336-systems` — **Làm:** Làm Assignment 2: profile, cài attention dạng tiled, huấn luyện song song dữ liệu. **Hiểu:** Vì sao attention dạng tiled giảm truy cập bộ nhớ mà kết quả vẫn chính xác (online softmax)?
- `llm-scaling-laws` — **Làm:** Huấn luyện một dãy mô hình nhỏ với ngân sách FLOPs cố định, khớp luật luỹ thừa và ước lượng tỉ lệ token/tham số tối ưu. **Hiểu:** Vì sao FLOPs ≈ 6·N·D? Kết luận "khoảng 20 token mỗi tham số" phụ thuộc giả định nào?
- `llm-pretraining-data` — **Làm:** Làm Assignment 4: trích văn bản từ dữ liệu web, lọc ngôn ngữ và chất lượng, khử trùng lặp bằng MinHash. **Hiểu:** Khử trùng lặp gần đúng bằng MinHash dựa trên tính chất nào của Jaccard?
- `llm-rl-reasoning` — **Làm:** Làm Assignment 5: SFT rồi RL với phần thưởng kiểm được trên bài toán có đáp án, so độ chính xác trước và sau. **Hiểu:** Phần thưởng kiểm được khác reward model học từ sở thích ở đâu, và hack phần thưởng xảy ra thế nào?
- `llm-late-interaction` — **Làm:** Đọc bài báo, cài điểm MaxSim trên embedding mức token và so với bi-encoder và cross-encoder trên bộ test RAG. **Hiểu:** ColBERT nằm ở đâu giữa bi-encoder và cross-encoder về chi phí và chất lượng?
- `llm-papers-classics` — **Làm:** Mỗi bài báo viết tóm tắt 1 trang: vấn đề, ý chính, thí nghiệm then chốt, điều ngày nay đã đổi. **Hiểu:** Ý nào trong các bài báo này còn nguyên giá trị, ý nào đã bị thay thế?


## 6. Đối chiếu với đề kiểm tra và checklist

| Đề / checklist | Chủ đề phủ |
|---|---|
| M1 câu 1 logistic: loss Bernoulli, gradient; L3 Hessian, dữ liệu tách được | `ml-logistic-regression` |
| M1 câu 2 phân rã bias–variance; L3 k, độ sâu cây, λ | `ml-bias-variance` |
| M1 câu 3 L1/L2 như MAP, tính thưa; L3 soft-thresholding | `ml-regularization-map` |
| M1 câu 4 ba tình huống leakage; L3 nested CV | `ml-leakage-nested-cv` |
| M1 câu 5 0,5% dương, ROC-AUC vs PR-AUC; L3 chi phí 100:1, ngưỡng $1/101$ | `ml-imbalanced-metrics`, `ml-calibration-threshold`, `ml-fraud-project` |
| M1 câu 6 $\rho\sigma^2 + (1-\rho)\sigma^2/B$; L3 boosting là gradient descent trong không gian hàm | `ml-trees-forests`, `ml-gradient-boosting` |
| Checklist M1.1 … M1.8 | `ml-stat-learning` + `ml-bias-variance` + `ml-linear-regression`; `ml-logistic-regression` + `ml-generative-classifiers`; `ml-resampling` + `ml-leakage-nested-cv`; `ml-regularization-map`; `ml-trees-forests` + `ml-gradient-boosting`; `ml-svm-kernels` + `ml-pca-svd` + `ml-clustering`; `ml-imbalanced-metrics` + `ml-calibration-threshold` + `ml-fraud-project`; `ml-retest` |
| ADV.1 … ADV.6 (ESL, GĐ5) | `ml-esl-supervised-overview`, `ml-esl-linear-shrinkage`, `ml-esl-lda-vs-logistic`, `ml-esl-model-assessment`, `ml-esl-boosting-adaboost`, `ml-esl-new-chapter` |
| M2 câu 1 MLP NumPy, gradient check < 10⁻⁶; L3 xoắn ốc > 95% | `dl-mlp-numpy` |
| M2 câu 2 gradient biến mất/bùng nổ; L3 khởi tạo He | `dl-gradients-init` |
| M2 câu 3 scaled dot-product attention; L3 multi-head khớp `nn.MultiheadAttention` | `dl-attention` |
| M2 câu 4 BatchNorm vs LayerNorm; L3 train và eval | `dl-normalization` |
| M2 câu 5 Conv2D 64×112×112, 9.472 tham số; L3 đẳng biến, receptive field | `dl-cnn` |
| M2 câu 6 loss NaN hoặc đứng yên; L3 overfit một batch, norm gradient từng lớp | `dl-training-debug` |
| M2 câu 7 L2 vs weight decay với Adam; L3 chia cho $\sqrt v$ | `dl-regularization-adamw` |
| Checklist M2.1 … M2.8 | `dl-shallow-deep-networks` + `dl-micrograd` + `dl-mlp-numpy`; `dl-loss-likelihood` + `dl-optimizers`; `dl-gradients-init` + `dl-backprop-manual`; `dl-double-descent` + `dl-regularization-adamw`; `dl-cnn` + `dl-resnet-cifar` (> 85% CIFAR-10); `dl-attention` + `dl-transformer-gpt`; `dl-normalization` + `dl-training-debug` (checklist debug riêng); `dl-retest` |
| M3 câu 1 BPE 3 bước merge; L3 tokenizer và tiếng Việt | `llm-bpe-tokenizer` |
| M3 câu 2 Recall@3 = 0,5, MRR = 1, nDCG@5 ≈ 0,877; L3 tối ưu thước đo nào | `llm-retrieval-metrics` |
| M3 câu 3 BM25, dense, hybrid, chunking, reranker; L3 RRF | `llm-hybrid-retrieval` |
| M3 câu 4 LoRA 65.536 vs ~16,8 triệu; prompt/RAG/fine-tune; L3 B = 0 | `llm-lora` |
| M3 câu 5 pretraining, SFT, RLHF/DPO; L3 loss DPO, mô hình tham chiếu, β | `llm-alignment-dpo` |
| M3 câu 6 faithfulness của RAG, LLM-as-judge; L3 Cohen's kappa, thiên lệch vị trí và độ dài | `llm-judge-reliability` |
| M3 câu 7 McNemar; L3 cỡ mẫu cho 5 điểm phần trăm, power 80% | `llm-eval-statistics` |
| Checklist M3.1 … M3.9 | `llm-overview` + `llm-bpe-tokenizer` + `llm-text-data`; `llm-attention-impl` + `llm-gpt-model`; `llm-pretraining-decoding`; `llm-finetune-classification` + `llm-instruction-tuning` + `llm-lora`; `llm-alignment-dpo`; `llm-eval-methods` + `llm-judge-reliability` + `llm-eval-statistics` (kappa trên 50 mẫu); `llm-prompting` + `llm-retrieval-metrics` + `llm-hybrid-retrieval` + `llm-rag-project` (Recall@k trước và sau); `llm-inference-optimization` (câu 4 đề S3 mức L3, bộ nhớ KV cache); `llm-retest` |

Hai ghi chú:

- M3.7 có nhắc agent (*AI Engineering* ch.6). Agent không thành chủ đề M3 vì S3 đã có `mls-agents` ở tầng Chiều sâu. Nếu bạn đi S2 ở Track B, nên thêm một chủ đề agent vào Chiều sâu M3.
- Giống nhóm System Design, các mục "Kiểm tra lại" (M1.8, M2.8, M3.9) **thành chủ đề** (`ml-retest`, `dl-retest`, `llm-retest`) để có chỗ cho checkpoint và nút "Ra đề".

## 7. Ràng buộc kỹ thuật khi soạn chi tiết

Giống nhóm Toán (`docs/math-roadmaps.md` mục 7), Lập trình (`docs/prog-roadmaps.md` mục 7) và System Design (`docs/sysdesign-roadmaps.md` mục 7), cộng mấy điểm riêng:

1. **`problems` bắt buộc và phải là link https.** ML hầu như không có judge. Bài tập có hai loại:
   - Lab chính thức (ISLP lab, notebook UDL, bài của Karpathy, assignment CS231n/CS336). `url` trỏ tới trang lab.
   - "Tự cài: …" là một cài đặt hoặc chứng minh, kèm tiêu chí đạt ghi ngay trong tên bài (ví dụ "khớp scikit-learn tới 1e-6"). `url` trỏ tới tài liệu đối chiếu.

   Id bài là `x-` cộng tên đã slug hoá, nên **tên bài phải giữ ổn định**.
2. **Tiên quyết khác môn chỉ có ở đề cương.** `validate_subject` chỉ chấp nhận tiên quyết trong cùng môn cho chủ đề chi tiết. Vì vậy các cạnh sang T1–T5, P1, A3 của M1 nằm trong đoạn "Liên hệ khác môn" của `knowledge`. Đây là backlog chung đã ghi ở `docs/design.md`.
3. **`languages: [py]`** cho cả ba môn. M2, M3 dùng PyTorch nhưng vẫn là Python; không cần tab riêng.
4. **Công thức.** Nội dung dùng `$…$` và `$$…$$` (KaTeX, xuất MathML). Không viết tiếng Việt có dấu trong `\text{}`; dùng chữ không dấu hoặc tiếng Anh (`\text{reducible}`, `\text{num}`).
5. **Nút "Ra đề" theo môn**: mỗi `_subject.yaml` có `tutor` và `quiz_format`. M1: 2 câu suy ra, 1 câu tính bằng số, 1 tình huống tìm lỗi pipeline. M2: kích thước tensor, cơ chế, code có kiểm bằng số, debug. M3: tính tay, hàm mục tiêu, thiết kế đánh giá, chọn prompt/RAG/fine-tune. Smoke test kiểm prompt của M1.
6. **Đánh dấu nguồn trả phí.** Sách trả phí (Raschka, *AI Engineering*) chỉ ghi tên và phạm vi đọc. Code của Raschka miễn phí nên có mục riêng `raschka-code` có link. Nguồn có bản miễn phí luôn gắn link, kể cả ESL đang tạm không truy cập được.
7. **GPU.** Các bài cần GPU (ResNet CIFAR-10, LoRA, pretraining nhỏ, CS336) ghi rõ Colab trong tên hoặc nội dung; không bài nào của M1 cần GPU.

## 8. Giới hạn kiểm chứng

- **Đã đối chiếu trực tiếp (✅)**: các mục được đánh dấu trong bảng nguồn; mọi link trong nội dung M1 đều sống (đã chạy `check_links.py`), trừ ESL.
- **Chưa đối chiếu (◐)**:
  - ESL: máy chủ từ chối kết nối trong ngày kiểm. Số mục ESL dẫn trong nội dung (7.3, 7.10.2, 4.4, 4.4.5, 10.10, 3.4) theo hiểu biết của mình.
  - Số liệu bộ *Credit Card Fraud Detection*: nội dung ghi "theo trang mô tả, kiểm lại khi tải về" và hướng dẫn in `df.shape`, `df.Class.mean()` ngay sau khi tải.
  - M2: số liệu cấu hình GPT lớn nhất trong video Karpathy (6 lớp, 6 head, 384 chiều, khoảng 10 triệu tham số), công thức huấn luyện ResNet CIFAR-10 (giá trị khởi điểm phổ biến, ghi rõ trong nội dung là không duy nhất), hệ số `momentum` 0,1 và phương sai hiệu chỉnh của running stats trong BatchNorm của PyTorch, quy ước `in_proj_weight`/mask của `nn.MultiheadAttention` (tài liệu PyTorch đã mở trang, chưa đối chiếu từng câu).
  - Mục lục Murphy PML 1, Hugging Face LLM Course, nội dung từng assignment CS231n.
  - Số chương PRML (3, 6.4, 9).
- **Các chi tiết lấy từ hiểu biết của mình, chưa mở nguồn (◐)**:
  - Quy ước hàm mục tiêu của `Lasso` và `Ridge` trong scikit-learn ($\frac{1}{2n}$ với lasso, không chia $n$ với ridge).
  - `GradientBoostingRegressor` mặc định `criterion="friedman_mse"`.
  - Công thức sửa xác suất sau undersampling (mình tự suy ra bằng định lý Bayes; có trong tài liệu về hiệu chỉnh sau undersampling nhưng chưa mở bài gốc).
  - Lời khuyên isotonic cần nhiều dữ liệu (tài liệu scikit-learn có nói, chưa trích nguyên văn).
- **Dòng Làm và Hiểu, và các chứng minh trong M1, là của mình**, không chép từ sách. Mình đã tự kiểm các phép tính: gradient và Hessian của logistic, phân rã bias–variance, $\rho\sigma^2 + (1-\rho)\sigma^2/B$, soft-thresholding, ngưỡng $1/101$, ví dụ precision ≈ 0,29, $0{,}1^{1/p}$, $(1-1/n)^n \to e^{-1}$, số tham số conv 9.472, LoRA 65.536. Chưa có người khác duyệt.

## 9. Quyết định cần bạn chốt

Đã áp dụng (theo các quyết định đã chốt cho nhóm Lập trình và System Design):

- Đề cương cả ba module trước, có tầng Chiều sâu chính thức; sau đó soạn chi tiết M1 (đã xong tầng A–E).
- Đã chốt 2026-12-06: soạn **M2** tiếp theo đúng thứ tự lộ trình (đã xong tầng A–E); với M3 chỉ thêm gợi ý học song song với S3.
- Đã chốt 2026-12-06: dự án M1.7 dùng bộ Kaggle (bạn đã có tài khoản); `ml-fraud-project` có hướng dẫn tải bằng `kagglehub` hoặc Kaggle CLI.
- Sách trả phí chỉ đề xuất, không gắn link; nguồn có bản miễn phí luôn gắn link.

Câu hỏi còn mở (không chặn việc học M1, M2):

1. **Khi nào soạn chi tiết M3**: ngay sau M2, hay chờ bạn chốt Track B (S2 hay S3) để soạn M3 cùng lúc với S3 theo bảng gợi ý ở mục 4?
