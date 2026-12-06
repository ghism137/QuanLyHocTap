# Nguồn và roadmap cho nhóm System Design (S1–S3)

Viết ngày 2026-12-06. Roadmap dạng đề cương đã vào app ở `content-src/sysdesign/s1…s3/_subject.yaml`. **Các file YAML đó là nguồn chính.** Bảng ở mục 5 sinh từ chúng vào ngày viết tài liệu này và không tự cập nhật.

## 1. Kết luận

- **78 chủ đề, trong đó 19 ở tầng Chiều sâu:**
  - S1 System design nền tảng: 31 (7 Chiều sâu)
  - S2 Data system design: 24 (6)
  - S3 ML/AI system design: 23 (6)

  Mỗi chủ đề có nguồn đến tận chương, mục hoặc trang tài liệu, có độ khó ★ và tiên quyết. Mỗi chủ đề cũng có dòng **Làm** (đầu ra kiểm chứng được) và dòng **Hiểu** (câu hỏi tự kiểm).
- **Bám đề và checklist đã có.** Mọi câu khái niệm của đề S1–S3, cả ba đề thiết kế và mọi đầu ra S1.1–S3.6 của checklist tiến độ đều được ít nhất một dòng Làm phủ. Bảng đối chiếu ở mục 6.
- **Rubric 6 tiêu chí là xương sống.** Mỗi bài thiết kế trong roadmap là một design doc 2–3 trang có sơ đồ. Bạn viết design doc **trước khi đọc lời giải**, rồi tự chấm theo đúng rubric của bộ đề. Mẫu design doc và rubric nằm ở chủ đề `sd-framework`.
- **Giáo trình chính giữ nguyên** như tài liệu "Lộ trình tự học 4h/ngày":
  - S1: DDIA bản 2 cộng Alex Xu tập 1
  - S2: *Fundamentals of Data Engineering* cộng Kimball
  - S3: *Designing Machine Learning Systems*; phần LLM thêm *AI Engineering* (thư viện đã có)

  Nguồn miễn phí đã kiểm và thêm vào: *system-design-primer*, Google SRE book, MIT 6.5840, DE Zoomcamp, MLOps Zoomcamp, Kimball Techniques, tài liệu chính thức của Parquet, Iceberg, Kafka 4.4, Spark 4.3, Feast, Evidently, RAGAS. Thêm các bài báo Dynamo, Raft, Dataflow Model, PagedAttention, Orca, MT-Bench.
- **Tầng Chiều sâu là phần chính thức**, theo hướng học sâu đã chốt.
  - S1: bốn lab Go của MIT 6.5840 (MapReduce, Raft, KV trên Raft, KV có shard), có bộ test chấm sẵn, cùng các bài báo kinh điển và SRE.
  - S2: bên trong Spark, Kafka, Iceberg, các engine cột, CDC.
  - S3: bên trong suy luận LLM (PagedAttention, Orca), quantization, độ tin cậy của LLM-as-judge, agent, finetuning.
- **S2 và S3 là Track B của GĐ4, chọn một theo hướng nghề**: Data Engineer học S2, AI Engineer học S3. Cả hai đều có đề cương đầy đủ; app không ẩn môn nào.
- **S1 đã có nội dung chi tiết** cho 24 chủ đề tầng A–E, trong `content-src/sysdesign/s1/tier-*.yaml`.
  - Mỗi chủ đề có lý thuyết, bài tập, phần cài đặt tay và checkpoint; tổng cộng 64 bài tập.
  - Câu Hiểu nằm ở mục "Tự kiểm" cuối mỗi `knowledge`.
  - S1 đổi sang `status: ready`. Tầng Chiều sâu của S1 và toàn bộ S2, S3 vẫn là đề cương.
  - Bảng S1 ở mục 5 là đề cương gốc, giữ lại để đối chiếu.

## 2. Cách học để hiểu sâu với system design

Phần có bằng chứng nghiên cứu (tự kiểm tra, học phân bổ, xen kẽ) đã viết ở `docs/math-roadmaps.md` mục 2.1 và áp dụng y nguyên. Dưới đây là đề xuất riêng cho system design. Đây là ý kiến của mình, không kèm nghiên cứu.

1. **Thiết kế trước, đọc lời giải sau.** Checklist S1.5 đã yêu cầu điều này. Đọc lời giải trước thì chỉ luyện được khả năng nhận ra, không luyện được khả năng tự nghĩ ra. Sau khi đọc, ghi 3 điều lời giải có mà mình bỏ sót. Đó là danh sách ôn tập tốt nhất.
2. **Con số đi trước kiến trúc.** Mỗi thành phần trong sơ đồ phải trả lời được câu "con số nào khiến nó cần thiết". Đây cũng là mức 3 của tiêu chí 2 và tiêu chí 4.
3. **Tự cài cơ chế cốt lõi bằng Python.** Ví dụ: consistent hashing, quorum, LSM mini, idempotency key, rate limiter Redis, vector clock. Mô phỏng 100 dòng dạy nhiều hơn đọc 10 chương. Thang ★★★★ của nhóm là tự cài lại.
4. **Viết phần lỗi như viết test.** Với mỗi thành phần, viết một dòng "chết thì người dùng thấy gì, trong bao lâu". Tiêu chí 6 và 5 câu hỏi lại của đề chấm chính phần này.
5. **Một hệ thống xuyên suốt.** Mini project P2 (app chi tiêu) có thể nhận thêm idempotency key (`sd-delivery-idempotency`), rate limiter (`sd-rate-limiter`) và outbox (`de-cdc-outbox`). Đồ án RAG luật lao động của S3 dùng lại rubric S1 cho phần thiết kế.

Thang ★ của nhóm System Design (ghi ở `stars_note` của mỗi module): ★ nhận ra và dùng được thuật ngữ; ★★ áp dụng vào một đề thiết kế có số liệu; ★★★ giải thích cơ chế và đánh đổi; ★★★★ tự cài lại cơ chế hoặc đọc được bài báo gốc.

## 3. Nguồn

✅ = đã mở trang nguồn ngày 2026-12-06 và đối chiếu cấu trúc; ◐ = theo hiểu biết của mình, chưa đối chiếu.

| Nguồn | Dùng cho | Phí | Kiểm |
|---|---|---|---|
| Kleppmann & Riccomini, *DDIA* 2e (O'Reilly 3/2026) | Trục S1; S2 phần batch và stream | Trả phí | ✅ có bản 2 (trang tác giả); ◐ mục lục: O'Reilly và Amazon chặn bot, nên dẫn **theo chủ đề**, không theo số chương |
| Alex Xu, *System Design Interview* tập 1 | Khung làm bài, ước lượng, đề kinh điển S1 | Trả phí | ✅ tên các chương qua trang khoá học ByteByteGo (gộp hai tập, không ghi chương nào thuộc tập nào); ◐ việc chia tập: theo hiểu biết của mình |
| Donne Martin, *system-design-primer* | Tóm tắt, bảng độ trễ, lời giải mẫu | Miễn phí (CC BY 4.0) | ✅ README và thư mục `solutions/` |
| MIT 6.5840 Spring 2026 | Chiều sâu S1: lab 1–5, danh sách bài báo | Miễn phí | ✅ trang lab và thư mục `papers/` |
| Google *SRE book* (+ Workbook, *Building Secure & Reliable Systems*) | SLO, monitoring, cân bằng tải, quá tải | Miễn phí | ✅ mục lục |
| Raft extended paper; raft.github.io | Đồng thuận | Miễn phí | ✅ |
| DeCandia et al., Dynamo (SOSP 2007) | KV store, consistent hashing, quorum | Miễn phí | ✅ PDF sống |
| Nishtala et al., Memcache at Facebook (NSDI 2013) | Lease, thundering herd | Miễn phí | ✅ PDF trong `papers/` của 6.5840; ◐ chi tiết tần suất cấp lease |
| Jepsen, Consistency Models | Mô hình nhất quán | Miễn phí | ✅ trang |
| van Steen & Tanenbaum, *Distributed Systems* 4e | Tham khảo S1 | Miễn phí (ebook cá nhân qua form) | ✅ trang sách; ◐ mục lục |
| Reis & Housley, *Fundamentals of Data Engineering* (2022) | Trục S2 | Trả phí | ◐ mục lục: Amazon trả 503, O'Reilly chặn; số chương ghi **theo checklist** |
| Kimball Group, Dimensional Modeling Techniques | Star schema, SCD | Miễn phí | ✅ trang và trang type 1/type 2 |
| DataTalksClub, *Data Engineering Zoomcamp* | Thực hành S2 | Miễn phí | ✅ 7 module, đợt 2027 bắt đầu 18/1/2027 |
| Akidau et al., *The Dataflow Model* (VLDB 2015) | Event time, watermark | Miễn phí | ✅ PDF sống |
| Tài liệu Parquet, Iceberg 1.12, Delta Lake, Kafka 4.4 Design, Spark 4.3 Structured Streaming, Airflow 3.4, DuckDB | Công cụ S2 | Miễn phí | ✅ trang chính; ◐ tài liệu dbt incremental (chưa mở) |
| Chip Huyen, *Designing Machine Learning Systems* (2022) | Trục S3 | Trả phí | ✅ 11 chương qua `summary.md` của repo tác giả |
| Chip Huyen, *AI Engineering* (2025) | S3 phần LLM: ch.3–4, 6, 7–8, 9, 10 | Trả phí | ✅ 10 chương qua `ToC.md` của repo tác giả |
| DataTalksClub, *MLOps Zoomcamp* | Thực hành S3 | Miễn phí | ✅ danh sách module |
| Tài liệu Feast (point-in-time joins), Evidently (data drift), RAGAS (metrics) | S3 | Miễn phí | ✅ trang; Evidently: KS cho ≤ 1000 dòng, Wasserstein/JS (ngưỡng 0,1) cho dữ liệu lớn hơn |
| Kwon et al., PagedAttention (SOSP 2023); Yu et al., Orca (OSDI 2022); Zheng et al., MT-Bench (2023) | Chiều sâu S3 | Miễn phí | ✅ trang arXiv/USENIX |
| Stanford CS329S | Tiền thân của DMLS | Miễn phí | ◐ chỉ còn bản 2022; không đưa vào thư viện |
| Made With ML | MLOps | ◐ | không xác nhận được còn miễn phí, không đưa vào |
| Bài báo Kafka (NetDB 2011), Spark SQL (SIGMOD 2015), Dremel (VLDB 2010), DuckDB (SIGMOD 2019), Spanner (OSDI 2012), Chain Replication (OSDI 2004) | Chiều sâu S1, S2 | Miễn phí | ◐ chưa tìm link; Spanner và Chain Replication có trong `papers/` của 6.5840 (✅ tên file) |

## 4. Thứ tự theo phụ thuộc và nối giữa các module

Trong một module, thứ tự là Tầng A → E → Chiều sâu. Mọi tiên quyết của một chủ đề nằm ở cùng tầng hoặc tầng trước; build kiểm tra rằng tiên quyết tồn tại và không có chu trình. Giữa các module, lịch cũ xếp S1 ở GĐ3, rồi S2 hoặc S3 ở GĐ4. Các cạnh tiên quyết khác module:

| Cạnh | Lý do |
|---|---|
| `P4·db-schema-design` → `sd-data-models`, `de-dimensional-modeling` | Chuẩn hoá 3NF là nền để so với document model và với star schema |
| `P4·db-btree-index` → `sd-storage-engines` | So LSM với B-tree đã học |
| `P4·db-mvcc-isolation` → `sd-transactions`, `de-table-formats` | Isolation; snapshot của Iceberg là MVCC trên file |
| `P3·net-application-layer` → `sd-scaling-basics` | HTTP, DNS, load balancer tầng 7 |
| `S1·sd-encoding`, `S1·sd-sharding`, `S1·sd-delivery-idempotency` → S2 | Định dạng, khoá partition Kafka, exactly-once |
| `S1·sd-nfr-tradeoffs`, `S1·sd-estimation`, `S1·sd-caching` → S3 | Yêu cầu, ước lượng, cache cho suy luận |
| `T4·hypothesis-testing` → `mls-drift`; `T4·causal-ab` → `mls-continual-learning` | KS test, PSI; A/B test |
| `A3·llm-decoding` → `mls-llm-serving`; `A3·ann-search` → `mls-rag-architecture` | KV cache và giải mã; tìm láng giềng gần cho retrieval |
| `P2·se-docker-ci` → `mls-model-serving` | Đóng gói và triển khai |

Ở tầng chi tiết của S1, app chỉ cho tiên quyết trong cùng môn. Vì vậy các cạnh sang P3, P4 được ghi trong phần `tips` và `knowledge` của chủ đề, không thành tiên quyết của app. Mục 7, điểm 2 giải thích ràng buộc này.

## 5. Roadmap theo module

Bảng dưới sinh từ YAML. **Làm** là mẫu cho checkpoint: chỉ tick khi có đầu ra kiểm chứng được. **Hiểu** là câu hỏi tự kiểm. Mình đã tự kiểm tính đúng của từng câu hỏi nhưng chưa có người khác duyệt, và tài liệu không kèm đáp án.

### S1 · System design nền tảng

**Tầng A — Nền: yêu cầu, ước lượng, khung làm bài** (DDIA (phần nền), Xu (ước lượng, khung))

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `sd-nfr-tradeoffs` | Yêu cầu phi chức năng: độ tin cậy, khả năng mở rộng, bảo trì; đo bằng percentile | ★★ | DDIA 2e (phần mở đầu: đánh đổi kiến trúc, yêu cầu phi chức năng); SRE book ch.4 Service Level Objectives | — |
| `sd-estimation` | Ước lượng nhanh: bậc độ lớn độ trễ, QPS, dung lượng, băng thông | ★★ | Xu tập 1 (Back-of-the-envelope Estimation); system-design-primer (Latency numbers every programmer should know) | — |
| `sd-framework` | Khung làm bài thiết kế và design doc theo rubric 6 tiêu chí | ★★ | Xu tập 1 (A Framework for System Design Interviews); system-design-primer (How to approach a system design interview question); rubric đề S1 | `sd-nfr-tradeoffs`, `sd-estimation` |
| `sd-scaling-basics` | Từ một máy đến hàng triệu người dùng: stateless, load balancer, CDN, hàng đợi | ★★ | Xu tập 1 (Scale From Zero To Millions Of Users); system-design-primer (load balancer, reverse proxy, CDN, asynchronism) | `sd-estimation`, `P3·net-application-layer` |

- `sd-nfr-tradeoffs` — **Làm:** Viết phần "Yêu cầu" cho đề URL shortener của S1 đạt 3 điểm tiêu chí 1: chức năng, phi chức năng có số (p99, availability), phạm vi loại trừ, giả định (checklist S1.1). **Hiểu:** Vì sao đo độ trễ bằng p99 chứ không bằng trung bình, và tail latency khuếch đại thế nào khi một request gọi song song 100 dịch vụ? SLI, SLO, SLA khác nhau ra sao?
- `sd-estimation` — **Làm:** Thuộc lòng 5 số của câu 1 đề S1 (L1 cache, RAM, đọc ngẫu nhiên SSD, vòng mạng trong data center, vòng mạng xuyên lục địa), sai không quá 10 lần; tính lại mốc của đề URL shortener: ~40 ghi/s, ~4.000 đọc/s, 6 tỷ bản ghi, ~3 TB (checklist S1.1). **Hiểu:** Từ các số đó suy ra được gì: vì sao cache trong RAM đáng giá hơn tối ưu một vòng mạng, và vì sao replication đồng bộ xuyên lục địa đắt?
- `sd-framework` — **Làm:** Một mẫu design doc 2–3 trang dùng lại cho mọi bài: 6 mục ứng với 6 tiêu chí, có ô sơ đồ; áp vào bài Pastebin của system-design-primer rồi tự chấm. **Hiểu:** Vì sao rubric chặn ở L1 khi một tiêu chí 0 điểm? "Dùng số ước lượng để quyết định thiết kế" (3 điểm tiêu chí 2) nghĩa là gì trong một bài cụ thể?
- `sd-scaling-basics` — **Làm:** Vẽ lại 8 bước mở rộng trong chương của Xu cho một app ghi chú; với mỗi bước, ghi con số tải khiến bước đó trở nên cần. **Hiểu:** Vì sao tầng web phải stateless thì mới mở rộng ngang được, và trạng thái phiên đi đâu? Hàng đợi làm mượt đột biến tải nhưng đổi lấy gì?

**Tầng B — Lưu trữ và mô hình dữ liệu** (DDIA (mô hình dữ liệu, lưu trữ, encoding))

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `sd-data-models` | Mô hình dữ liệu: quan hệ, document, đồ thị; chọn loại DB | ★★ | DDIA 2e (mô hình dữ liệu và ngôn ngữ truy vấn) | `P4·db-schema-design` |
| `sd-storage-engines` | Cấu trúc lưu trữ: log, LSM-tree và B-tree; OLTP và OLAP | ★★★ | DDIA 2e (lưu trữ và truy xuất) | `sd-data-models`, `P4·db-btree-index` |
| `sd-encoding` | Encoding và tiến hoá schema: JSON, Protocol Buffers, Avro | ★★ | DDIA 2e (encoding và tiến hoá); tài liệu Protocol Buffers (proto3 language guide) | `sd-data-models` |

- `sd-data-models` — **Làm:** Mô hình hoá hồ sơ người dùng LinkedIn ba cách (bảng quan hệ, một document JSON, đồ thị); viết truy vấn "bạn của bạn" cho từng cách và so độ dài. **Hiểu:** Khi nào document model thắng (locality, schema-on-read) và khi nào thua (quan hệ nhiều-nhiều)? Câu "chọn loại DB" trong tiêu chí 3 của rubric cần lý lẽ gì?
- `sd-storage-engines` — **Làm:** Bảng so sánh LSM-tree và B-tree về ghi, đọc, khuếch đại ghi và không gian (checklist S1.2); cài một LSM mini: memtable, flush thành SSTable, đọc qua nhiều tầng, compaction. **Hiểu:** Vì sao LSM ghi tuần tự nhanh mà đọc lại có thể chậm, và Bloom filter cứu được phần nào? Compaction gây ra loại đột biến độ trễ nào?
- `sd-encoding` — **Làm:** Mã hoá cùng một bản ghi bằng JSON, Protobuf, Avro, so kích thước byte; thêm một trường và xoá một trường, kiểm tra đọc được cả hai chiều (tương thích xuôi và ngược). **Hiểu:** Vì sao Protobuf dùng số thứ tự trường chứ không dùng tên, và vì sao không được tái dùng số của trường đã xoá? Trong một lần rolling deploy, code cũ và mới cùng đọc một dữ liệu thì cần loại tương thích nào?

**Tầng C — Phân tán dữ liệu: replication, sharding, cache** (DDIA (replication, sharding), Xu (consistent hashing))

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `sd-replication` | Replication: single-leader, multi-leader, leaderless; replication lag và quorum | ★★★ | DDIA 2e (replication) | `sd-storage-engines` |
| `sd-sharding` | Sharding theo hash và theo range; rebalancing và định tuyến request | ★★★ | DDIA 2e (sharding) | `sd-replication` |
| `sd-consistent-hashing` | Consistent hashing và virtual node | ★★★ | Xu tập 1 (Design Consistent Hashing); bài báo Dynamo (SOSP 2007), mục 4.2 | `sd-sharding` |
| `sd-caching` | Cache: cache-aside, write-through, write-back; invalidation và thundering herd | ★★★ | system-design-primer (Cache); Xu tập 1 (Scale From Zero, phần cache); Nishtala et al., Scaling Memcache at Facebook (NSDI 2013) | `sd-scaling-basics`, `sd-replication` |

- `sd-replication` — **Làm:** Mô phỏng bằng Python 3 replica leaderless với n, w, r tuỳ chỉnh; cho một node trễ và cho thấy khi nào w + r > n vẫn đọc ra giá trị cũ (sloppy quorum, ghi đồng thời) (checklist S1.3). **Hiểu:** Ba bảo đảm read-your-writes, monotonic reads, consistent prefix chặn ba hiện tượng nào của replication lag? Failover tự động sai theo những cách nào (split brain, mất ghi)?
- `sd-sharding` — **Làm:** Câu 4 đề S1 ở mức L2: bảng so sánh hash và range về truy vấn khoảng, hot spot, rebalancing; chọn khoá phân vùng cho bảng URL và bảng click của đề S1, có lý do (checklist S1.3). **Hiểu:** Vì sao `hash(key) mod N` làm gần như mọi khoá đổi chỗ khi thêm một node? Một khoá "nóng" (tài khoản người nổi tiếng) phá vỡ cả hash sharding thế nào và vá ra sao?
- `sd-consistent-hashing` — **Làm:** Cài consistent hashing có virtual node (thêm, xoá node, tra khoá) kèm test; đo độ lệch tải theo số virtual node (10, 100, 1000) và tỉ lệ khoá phải di chuyển khi thêm node (câu 4 đề S1 mức L3; checklist S1.3). **Hiểu:** Virtual node giải quyết hai vấn đề nào của ring trần (phân bố lệch, tải dồn sang một hàng xóm khi node chết)? Vì sao số khoá phải di chuyển kỳ vọng là K/N?
- `sd-caching` — **Làm:** Câu 3 đề S1 ở mức L3: so sánh ba chiến lược ghi, chiến lược invalidation cụ thể cho trang sản phẩm (xoá sau khi ghi DB, TTL có jitter, lease); mô phỏng thundering herd khi một khoá nóng hết hạn và đo số request dội vào DB trước và sau khi thêm request coalescing. **Hiểu:** Vì sao "xoá cache rồi ghi DB" sai còn "ghi DB rồi xoá cache" ít sai hơn, và vẫn còn race nào? Lease trong bài Memcache của Facebook chặn đồng thời hai vấn đề gì?

**Tầng D — Transaction, lỗi và nhất quán** (DDIA (transaction, hệ phân tán, nhất quán và đồng thuận))

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `sd-transactions` | Transaction trong hệ phân tán: isolation, 2PC và giới hạn của nó | ★★★ | DDIA 2e (transaction) | `sd-replication`, `P4·db-mvcc-isolation` |
| `sd-distributed-faults` | Những vấn đề của hệ phân tán: mạng không tin cậy, đồng hồ, tiến trình bị dừng | ★★★ | DDIA 2e (những vấn đề của hệ phân tán) | `sd-replication` |
| `sd-consistency-models` | Mô hình nhất quán: linearizability, CAP và PACELC | ★★★ | DDIA 2e (nhất quán và đồng thuận); Jepsen, Consistency Models; Herlihy & Wing, Linearizability (1990) | `sd-distributed-faults` |
| `sd-consensus` | Đồng thuận: total order broadcast, bầu leader, dịch vụ điều phối | ★★★ | DDIA 2e (nhất quán và đồng thuận); Ongaro & Ousterhout, In Search of an Understandable Consensus Algorithm (Raft, 2014); Hunt et al., ZooKeeper (2010) | `sd-consistency-models` |
| `sd-delivery-idempotency` | Ngữ nghĩa giao nhận và idempotency: at-least-once, at-most-once, exactly-once | ★★★ | DDIA 2e (xử lý luồng, phần exactly-once); tài liệu Kafka 4.4 Design (Message Delivery Semantics); Stripe API docs (Idempotent requests) | `sd-transactions` |

- `sd-transactions` — **Làm:** Liệt kê dirty read, lost update, write skew, phantom và mức isolation chặn mỗi loại; vẽ luồng two-phase commit kèm điểm coordinator chết, chỉ ra vì sao participant bị kẹt (checklist S1.4). **Hiểu:** Write skew là gì và vì sao snapshot isolation không chặn được (ví dụ trực bác sĩ)? 2PC an toàn nhưng vì sao bị gọi là "blocking"?
- `sd-distributed-faults` — **Làm:** Chọn timeout cho phát hiện node chết dựa trên phân phối độ trễ đo được (p99.9); viết đoạn code sai dùng lease theo đồng hồ hệ thống bị GC pause làm hỏng, rồi sửa bằng fencing token. **Hiểu:** Vì sao không thể phân biệt "node chết" với "mạng chậm"? Vì sao "last write wins" theo timestamp đồng hồ thực có thể mất ghi một cách im lặng?
- `sd-consistency-models` — **Làm:** Câu 2 đề S1 ở mức L3: phát biểu CAP và PACELC, ví dụ hệ cần nhất quán mạnh và hệ chấp nhận nhất quán cuối cùng, và giải thích vì sao "chọn 2 trong 3" là cách hiểu sai (checklist S1.4). **Hiểu:** Vì sao partition không phải thứ "chọn" được, nên CAP thật ra chỉ nói về lúc có partition? PACELC thêm vế "else latency vs consistency" để mô tả điều gì CAP bỏ qua?
- `sd-consensus` — **Làm:** Chạy tay một kịch bản Raft trên trang raft.github.io: leader chết, bầu lại, log bị cắt ngắn; viết một đoạn giải thích vì sao bầu leader cần đa số. **Hiểu:** Vì sao đồng thuận tương đương total order broadcast và tương đương một thanh ghi linearizable compare-and-set? Hệ thống thật dùng ZooKeeper hay etcd để làm những việc gì thay vì tự cài đồng thuận?
- `sd-delivery-idempotency` — **Làm:** Câu 5 đề S1 ở mức L3: thiết kế idempotency key cho API thanh toán, kể cả hai request trùng đến cùng lúc (ràng buộc unique + trạng thái "đang xử lý", trả lại kết quả đã lưu); cài bằng FastAPI + PostgreSQL và test bắn song song (checklist S1.4). **Hiểu:** Vì sao exactly-once trên mạng không có thật, mà chỉ có "at-least-once + xử lý idempotent"? Idempotency key lưu bao lâu, và lưu cùng transaction với thao tác chính để tránh lỗi nào?

**Tầng E — Bài thiết kế kinh điển** (Xu tập 1 (rate limiter … chat))

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `sd-rate-limiter` | Thiết kế rate limiter | ★★★ | Xu tập 1 (Design A Rate Limiter) | `sd-framework`, `sd-caching` |
| `sd-kv-store` | Thiết kế key-value store phân tán | ★★★ | Xu tập 1 (Design A Key-value Store); bài báo Dynamo (SOSP 2007) | `sd-framework`, `sd-consistent-hashing`, `sd-consistency-models` |
| `sd-unique-id` | Thiết kế bộ sinh ID duy nhất trong hệ phân tán | ★★ | Xu tập 1 (Design A Unique ID Generator In Distributed Systems) | `sd-framework`, `sd-distributed-faults` |
| `sd-url-shortener` | Thiết kế URL shortener (đề thiết kế S1) | ★★★ | Xu tập 1 (Design A URL Shortener); system-design-primer (Design Pastebin.com / Bit.ly) | `sd-unique-id`, `sd-caching`, `sd-sharding` |
| `sd-news-feed` | Thiết kế news feed | ★★★ | Xu tập 1 (Design A News Feed System); system-design-primer (Design the Twitter timeline and search) | `sd-url-shortener` |
| `sd-chat` | Thiết kế hệ thống chat | ★★★ | Xu tập 1 (Design A Chat System) | `sd-url-shortener`, `sd-unique-id` |
| `sd-notification` | Thiết kế hệ thống thông báo | ★★ | Xu tập 1 (Design A Notification System) | `sd-url-shortener`, `sd-delivery-idempotency` |
| `sd-retest` | Kiểm tra lại S1 với đề thiết kế mới | ★★★ | Đề S1 (bộ đề kiểm tra năng lực); nút "Ra đề" của chủ đề | `sd-news-feed`, `sd-chat`, `sd-notification`, `sd-kv-store`, `sd-rate-limiter` |

- `sd-rate-limiter` — **Làm:** Design doc trước khi đọc lời giải, chấm theo rubric (checklist S1.5); cài token bucket và sliding window counter trên Redis bằng Lua script, test hai client đồng thời. **Hiểu:** Token bucket và sliding window log đánh đổi bộ nhớ lấy độ chính xác ra sao? Rate limiter chạy trên nhiều máy gặp race condition nào và vì sao cần thao tác nguyên tử?
- `sd-kv-store` — **Làm:** Design doc trước khi đọc lời giải, chấm theo rubric (checklist S1.5); đối chiếu từng quyết định với bảng kỹ thuật của Dynamo (consistent hashing, vector clock, sloppy quorum, hinted handoff, Merkle tree). **Hiểu:** Vector clock phát hiện được điều gì mà timestamp không phát hiện? Anti-entropy bằng Merkle tree giảm lượng dữ liệu phải so khi đồng bộ replica thế nào?
- `sd-unique-id` — **Làm:** Design doc trước khi đọc lời giải, chấm theo rubric (checklist S1.5); cài ID kiểu Snowflake 64 bit (timestamp, máy, sequence), test 1 triệu ID không trùng và xử lý đồng hồ chạy lùi. **Hiểu:** UUID, ticket server, Snowflake đánh đổi gì về độ dài, khả năng sắp xếp theo thời gian, điểm chết đơn? Đồng hồ chạy lùi sau đồng bộ NTP phá Snowflake ra sao?
- `sd-url-shortener` — **Làm:** Design doc đầy đủ cho đề S1 (100 triệu URL/tháng, đọc:ghi 100:1, lưu 5 năm, thống kê click) trước khi đọc lời giải; tự chấm 6 tiêu chí, mục ước lượng khớp mốc ~40 ghi/s, 4.000 đọc/s, 6 tỷ bản ghi, ~3 TB (checklist S1.5). **Hiểu:** Base62 trên ID tự tăng và hash rồi cắt ngắn khác nhau ở xung đột và khả năng đoán URL thế nào? Redirect 301 hay 302 khi cần đếm click?
- `sd-news-feed` — **Làm:** Design doc trước khi đọc lời giải, đạt trung bình ≥ 2 theo rubric (checklist S1.6). **Hiểu:** Fan-out on write và fan-out on read đánh đổi gì, và vì sao hệ thật dùng lai (người nổi tiếng kéo khi đọc)? Feed cache lưu gì: ID hay nội dung bài?
- `sd-chat` — **Làm:** Design doc trước khi đọc lời giải, đạt trung bình ≥ 2 theo rubric (checklist S1.6). **Hiểu:** Vì sao chat dùng WebSocket thay cho polling, và kết nối giữ trạng thái làm khó việc mở rộng ra sao? Thứ tự tin nhắn trong một cuộc trò chuyện được bảo đảm bằng cách nào?
- `sd-notification` — **Làm:** Design doc trước khi đọc lời giải, đạt trung bình ≥ 2 theo rubric (checklist S1.6). **Hiểu:** Hàng đợi riêng cho từng kênh (push, SMS, email) chặn được lỗi lan truyền nào? Retry gửi thông báo cần cơ chế gì để người dùng không nhận hai lần?
- `sd-retest` — **Làm:** Làm một đề thiết kế mới (ví dụ web crawler hoặc search autocomplete của Xu tập 1, không đọc lời giải trước), trả lời 5 câu hỏi lại của Claude; đạt trung bình ≥ 2 (checklist S1.7). **Hiểu:** Nhìn lại các design doc đã viết: tiêu chí nào thường thấp nhất và vì sao? Viết một danh sách kiểm tra cá nhân cho tiêu chí đó.

**Chiều sâu — Chiều sâu** (7 chủ đề)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `sd-mapreduce-lab` | MapReduce và GFS: bài báo và lab 1 của MIT 6.5840 | ★★★★ | MIT 6.5840 Lab 1 (MapReduce); Dean & Ghemawat, MapReduce (OSDI 2004); Ghemawat et al., The Google File System (SOSP 2003) | `sd-distributed-faults` |
| `sd-raft-lab` | Cài Raft: bầu leader, log, persistence, snapshot (lab 3) | ★★★★ | MIT 6.5840 Lab 3 (Raft 3A–3D); Raft extended paper (Ongaro & Ousterhout 2014) | `sd-consensus`, `sd-mapreduce-lab` |
| `sd-kvraft-lab` | KV store linearizable trên Raft (lab 4) | ★★★★ | MIT 6.5840 Lab 2 (Key/Value Server) và Lab 4 (Fault-tolerant KV) | `sd-raft-lab`, `sd-delivery-idempotency` |
| `sd-sharded-kv-lab` | KV có shard và di chuyển shard (lab 5) | ★★★★ | MIT 6.5840 Lab 5 (Sharded KV 5A–5D) | `sd-kvraft-lab`, `sd-sharding` |
| `sd-linearizability-testing` | Kiểm chứng tính nhất quán: Jepsen, linearizability checker | ★★★★ | Jepsen (jepsen.io/consistency và các phân tích); Herlihy & Wing (1990); porcupine (Go linearizability checker) | `sd-consistency-models`, `sd-kvraft-lab` |
| `sd-papers-classics` | Bài báo kinh điển: Dynamo, Spanner, Memcache at Facebook, chain replication | ★★★★ | Danh sách bài báo MIT 6.5840; DeCandia et al., Dynamo (SOSP 2007); Corbett et al., Spanner (OSDI 2012); van Renesse & Schneider, Chain Replication (OSDI 2004) | `sd-consensus`, `sd-kv-store` |
| `sd-sre-reliability` | Độ tin cậy vận hành: SLO, error budget, cân bằng tải, quá tải và lỗi dây chuyền | ★★★ | Google SRE book ch.3 Embracing Risk, ch.4 SLOs, ch.6 Monitoring, ch.19–22 (Load Balancing, Handling Overload, Addressing Cascading Failures) | `sd-url-shortener` |

- `sd-mapreduce-lab` — **Làm:** Hoàn thành Lab 1 bằng Go: coordinator, worker, xử lý worker chết, qua toàn bộ test script. **Hiểu:** Vì sao output của map được ghi file tạm rồi rename nguyên tử? GFS chọn nới lỏng nhất quán ở đâu để đổi lấy thông lượng?
- `sd-raft-lab` — **Làm:** Hoàn thành Lab 3A–3D, chạy mỗi test ít nhất vài trăm lần không lỗi; ghi lại các bug gặp phải và test bắt được chúng. **Hiểu:** Vì sao leader chỉ được commit entry của term hiện tại bằng cách đếm replica (hình 8 của bài báo)? Persistence thiếu một trường nào thì an toàn bị phá?
- `sd-kvraft-lab` — **Làm:** Hoàn thành Lab 2 và Lab 4A–4C; phát hiện request trùng của client bằng client id + sequence number. **Hiểu:** Vì sao đọc cũng phải đi qua log (hoặc dùng read index) mới linearizable? Bảng phát hiện trùng phải nằm trong snapshot vì lý do gì?
- `sd-sharded-kv-lab` — **Làm:** Hoàn thành Lab 5: controller cấu hình, chuyển shard giữa các nhóm Raft khi cấu hình đổi, không mất và không trùng thao tác. **Hiểu:** Trong lúc shard đang chuyển, ai được phục vụ request cho shard đó? Liên hệ với cách Spanner hoặc các DB NewSQL chia và chuyển range.
- `sd-linearizability-testing` — **Làm:** Ghi lịch sử thao tác của KV lab 4 dưới lỗi mạng và đưa vào porcupine; đọc một phân tích Jepsen và tóm tắt lỗi tìm được, mức nhất quán hứa và mức thật. **Hiểu:** Vì sao kiểm linearizability của một lịch sử là bài NP-đầy đủ nhưng vẫn làm được trong thực tế? Snapshot isolation và serializable khác nhau ở loại dị thường nào Jepsen hay tìm thấy?
- `sd-papers-classics` — **Làm:** Mỗi bài một trang tóm tắt theo mẫu: vấn đề, ý tưởng chính, đánh đổi nhất quán, điều đã thay đổi trong hệ hiện đại; trả lời câu hỏi bài đọc của 6.5840. **Hiểu:** TrueTime cho Spanner điều gì mà đồng hồ thường không cho, và commit wait trả giá bằng gì? Chain replication đọc ở đuôi để được linearizable vì sao?
- `sd-sre-reliability` — **Làm:** Viết SLO và error budget cho URL shortener của đề S1; thêm vào design doc mục chống quá tải (load shedding, retry có ngân sách, exponential backoff + jitter) và chỉ ra một đường lỗi dây chuyền. **Hiểu:** Vì sao retry không giới hạn biến một sự cố nhỏ thành sập toàn bộ? Error budget đổi tranh luận "ổn định hay tính năng mới" thành con số ra sao?

### S2 · Data system design

**Tầng A — Nền: vòng đời và kiến trúc dữ liệu** (FDE ch.1–4 (theo checklist))

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `de-lifecycle` | Vòng đời data engineering và các mạch ngầm (bảo mật, quản trị dữ liệu, DataOps) | ★★ | FDE ch.1–2 (theo checklist S2.1) | `S1·sd-nfr-tradeoffs` |
| `de-architecture` | Kiến trúc dữ liệu: warehouse, data lake, lakehouse; chọn công nghệ | ★★ | FDE ch.3–4 (theo checklist S2.1); tài liệu Apache Iceberg (Introduction) | `de-lifecycle`, `P4·db-storage-models` |

- `de-lifecycle` — **Làm:** Sơ đồ vòng đời dữ liệu (sinh, lưu trữ, ingestion, biến đổi, phục vụ) cho một hệ thống bạn từng làm, ghi rõ ai sở hữu từng bước (checklist S2.1). **Hiểu:** Data engineer khác data scientist và software engineer ở trách nhiệm nào? Các "mạch ngầm" chạy xuyên mọi giai đoạn là những gì và vì sao chúng không phải một bước riêng?
- `de-architecture` — **Làm:** Bảng so sánh warehouse, lake, lakehouse theo chi phí lưu trữ, ACID, định dạng mở, người dùng chính; chọn kiến trúc cho đề S2 và ghi lý do. **Hiểu:** Lakehouse lấy gì của warehouse và gì của lake? Quyết định "build hay buy", "serverless hay tự vận hành" dựa trên những chi phí nào ngoài tiền máy?

**Tầng B — Nguồn, lưu trữ và ingestion** (FDE ch.5–7 (theo checklist), Parquet, Iceberg, Kafka)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `de-source-systems` | Hệ nguồn: OLTP, API, log sự kiện; change data capture | ★★ | FDE ch.5 (theo checklist S2.2); DDIA 2e (change data capture, event sourcing) | `de-architecture`, `P4·db-logging-recovery` |
| `de-file-formats` | Định dạng cột: Parquet so với CSV, row group, encoding, predicate pushdown | ★★★ | FDE ch.6 (theo checklist S2.2); tài liệu Apache Parquet (File Format, Concepts) | `de-architecture`, `S1·sd-encoding` |
| `de-partitioning` | Phân vùng theo ngày, small files và compaction | ★★★ | FDE ch.6 (theo checklist S2.2); tài liệu Apache Iceberg (Partitioning, Maintenance) | `de-file-formats` |
| `de-table-formats` | Table format mở: Iceberg và Delta Lake, snapshot, ACID trên object storage | ★★★ | Tài liệu Apache Iceberg 1.12 (Spec, Reliability); tài liệu Delta Lake | `de-partitioning`, `P4·db-mvcc-isolation` |
| `de-ingestion` | Ingestion batch và streaming; Kafka: log, partition, consumer group | ★★★ | FDE ch.7 (theo checklist S2.2); tài liệu Kafka 4.4 (Introduction, Design); DE Zoomcamp module 7 | `de-source-systems`, `S1·sd-sharding` |

- `de-source-systems` — **Làm:** Bật logical replication của PostgreSQL và đọc luồng thay đổi của một bảng; so sánh với cách truy vấn định kỳ theo cột `updated_at` (bỏ sót xoá, bỏ sót cập nhật trong cùng khoảng). **Hiểu:** Vì sao CDC dựa trên log tốt hơn truy vấn định kỳ? Schema của bảng nguồn đổi thì pipeline phía sau vỡ ở đâu, và hợp đồng dữ liệu (data contract) giúp gì?
- `de-file-formats` — **Làm:** Câu 2 đề S2 phần định dạng: ghi 10 triệu dòng ra CSV và Parquet, so kích thước và thời gian một truy vấn lọc + tổng trên 2 cột bằng DuckDB; xem metadata row group (min/max) và chỉ ra row group nào bị bỏ qua (mức L3, predicate pushdown). **Hiểu:** Vì sao lưu theo cột nén tốt hơn và đọc ít byte hơn cho truy vấn phân tích? Dictionary encoding và run-length encoding hợp với loại cột nào?
- `de-partitioning` — **Làm:** Câu 2 đề S2 phần phân vùng: ghi dữ liệu sự kiện phân vùng theo `event_date`, đo truy vấn một ngày trước và sau khi phân vùng; tạo 10.000 file nhỏ rồi compaction, đo lại. **Hiểu:** Small files làm chậm ở đâu (mở file, metadata, task scheduling)? Phân vùng quá mịn (theo user_id) gây ra vấn đề gì, và hidden partitioning của Iceberg tránh lỗi nào của người viết truy vấn?
- `de-table-formats` — **Làm:** Tạo bảng Iceberg cục bộ (PyIceberg hoặc Spark), ghi ba lần, time travel về snapshot đầu, thử hai writer ghi đồng thời và xem xung đột được phát hiện thế nào. **Hiểu:** Table format thêm gì lên trên "một thư mục file Parquet" để có ACID? Snapshot isolation ở đây liên hệ thế nào với MVCC đã học ở P4?
- `de-ingestion` — **Làm:** Chạy Kafka (hoặc Redpanda) trong Docker, tạo topic 6 partition, producer gửi sự kiện có khoá `user_id`, hai consumer cùng group; kiểm tra thứ tự theo khoá được giữ và chuyện gì xảy ra khi một consumer chết. **Hiểu:** Kafka giữ thứ tự ở mức nào và vì sao chọn khoá partition quyết định thứ tự đó? Offset commit trước hay sau khi xử lý cho ra at-most-once hay at-least-once?

**Tầng C — Mô hình hoá, biến đổi và chất lượng** (FDE ch.8–9 (theo checklist), Kimball, dbt)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `de-dimensional-modeling` | Mô hình chiều: fact, dimension, grain, star schema | ★★ | FDE ch.8 (theo checklist S2.3); Kimball Group, Dimensional Modeling Techniques (four-step design process, fact table, star schema) | `de-architecture`, `P4·db-schema-design` |
| `de-scd` | Slowly Changing Dimension type 1 và type 2 | ★★★ | Kimball Group (Type 1: Overwrite; Type 2: Add New Row); tài liệu dbt (Snapshots) | `de-dimensional-modeling`, `P4·db-modern-sql` |
| `de-transformation` | Biến đổi kiểu ELT với dbt: model, test, incremental | ★★ | FDE ch.9 (theo checklist S2.3); tài liệu dbt (Incremental models); DE Zoomcamp module 4 | `de-dimensional-modeling` |
| `de-data-quality` | Chất lượng dữ liệu ở từng tầng: kiểm tra chặn và kiểm tra cảnh báo | ★★★ | FDE (mạch ngầm DataOps, theo checklist); tài liệu dbt (Data tests, severity); tài liệu Great Expectations hoặc Soda | `de-transformation` |

- `de-dimensional-modeling` — **Làm:** Star schema cho báo cáo hằng ngày của đề S2: chọn grain của bảng fact đơn hàng, các dimension (sản phẩm, khách, ngày), ghi rõ 4 bước thiết kế của Kimball (checklist S2.3). **Hiểu:** Vì sao phải chốt grain trước khi chọn cột? Star schema cố tình phi chuẩn hoá: được gì cho truy vấn phân tích và mất gì so với 3NF ở P4?
- `de-scd` — **Làm:** Câu 4 đề S2 ở mức L3: viết SQL cập nhật bảng SCD type 2 (đóng bản ghi cũ bằng `valid_to`, `is_current`, chèn bản mới) và chạy đúng trên dữ liệu mẫu có đổi địa chỉ hai lần và một khách mới (checklist S2.3). **Hiểu:** Fact table nối với dimension SCD2 bằng khoá nào để báo cáo quá khứ đúng theo giá trị lúc đó? Chạy lại SQL SCD2 hai lần trên cùng dữ liệu có tạo bản ghi thừa không?
- `de-transformation` — **Làm:** Dự án dbt trên DuckDB: tầng staging → intermediate → mart, có `unique`/`not_null` test và một model incremental; giải thích khoá `unique_key` quyết định append hay merge. **Hiểu:** ETL và ELT khác nhau ở đâu và vì sao kho dữ liệu cột rẻ làm ELT thắng? Model incremental sai khi dữ liệu đến trễ ra sao, và lookback window vá thế nào?
- `de-data-quality` — **Làm:** Câu 5 đề S2 ở mức L3: bảng kiểm tra cho từng tầng (ingestion: schema, số dòng; staging: null, trùng khoá; mart: tổng khớp nguồn, freshness), đánh dấu kiểm tra nào chặn pipeline và kiểm tra nào chỉ cảnh báo; cài bằng `severity: error/warn` của dbt. **Hiểu:** Vì sao không thể cho mọi kiểm tra đều chặn? Kiểm tra "số dòng hôm nay lệch quá 30% so với trung bình 7 ngày" bắt được loại lỗi mà test schema bỏ sót nào?

**Tầng D — Xử lý batch và stream** (DDIA (batch, stream), Dataflow Model, Spark)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `de-batch-processing` | Batch processing: từ MapReduce đến Spark; shuffle, join phân tán | ★★★ | DDIA 2e (batch processing); tài liệu Spark 4.3 (SQL, DataFrames); DE Zoomcamp module 6 | `de-file-formats`, `P4·db-joins` |
| `de-stream-processing` | Stream processing: event time, processing time, window, watermark | ★★★ | DDIA 2e (stream processing); Akidau et al., The Dataflow Model (VLDB 2015); tài liệu Spark 4.3 Structured Streaming (watermarking) | `de-ingestion`, `de-batch-processing` |
| `de-lambda-kappa` | Kiến trúc Lambda và Kappa; exactly-once đầu-cuối | ★★★ | DDIA 2e (stream processing); tài liệu Kafka 4.4 Design (Message Delivery Semantics, transactions) | `de-stream-processing`, `S1·sd-delivery-idempotency` |

- `de-batch-processing` — **Làm:** Một job PySpark đọc Parquet theo ngày, join sự kiện với bảng sản phẩm, tổng hợp theo danh mục; đọc kế hoạch trong Spark UI, chỉ ra stage nào có shuffle và thử broadcast join (checklist S2.4). **Hiểu:** Vì sao shuffle là bước đắt nhất, và broadcast join tránh nó khi nào? Data skew trên một khoá join biểu hiện trong Spark UI ra sao và salting xử lý thế nào?
- `de-stream-processing` — **Làm:** Câu 1 đề S2 phần L3: job Structured Streaming đếm sự kiện theo cửa sổ 1 phút theo event time, watermark 5 phút; gửi sự kiện trễ 2 phút và 10 phút, ghi lại cái nào được tính và cái nào bị bỏ (checklist S2.4). **Hiểu:** Event time và processing time lệch nhau vì những lý do nào? Watermark đánh đổi độ trễ ra kết quả lấy độ đầy đủ ra sao, và output mode append khác update ở chỗ nào?
- `de-lambda-kappa` — **Làm:** Câu 1 đề S2 ở mức L2: so sánh batch và stream, Lambda và Kappa, vẽ cả hai cho đề S2 và chọn một, có lý do; mô tả cách sink idempotent hoặc transactional cho ra exactly-once (checklist S2.4). **Hiểu:** Lambda phải viết logic hai lần: hậu quả vận hành là gì? Kappa xử lý lại lịch sử bằng cách phát lại log: cần điều kiện gì về thời gian giữ log và về code?

**Tầng E — Pipeline thực hành và đề thiết kế** (Airflow, mini pipeline, đề S2)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `de-orchestration` | Điều phối bằng Airflow: DAG, task idempotent, backfill | ★★ | Tài liệu Airflow 3 (Core Concepts, DAG runs, backfill); DE Zoomcamp module 2 | `de-transformation` |
| `de-idempotent-backfill` | Pipeline idempotent và backfill không trùng: ghi đè phân vùng, MERGE | ★★★ | FDE (theo checklist S2.5); tài liệu Iceberg (Writes: INSERT OVERWRITE, MERGE INTO); tài liệu dbt (incremental strategy) | `de-orchestration`, `de-table-formats` |
| `de-mini-pipeline` | Mini pipeline: Kafka/Redpanda → Spark hoặc DuckDB → Parquet → dashboard | ★★★ | Checklist S2.5; DE Zoomcamp (dự án cuối khoá) | `de-idempotent-backfill`, `de-stream-processing`, `de-data-quality` |
| `de-design-retest` | Đề thiết kế S2 và kiểm tra lại | ★★★ | Đề S2 (bộ đề kiểm tra năng lực); nút "Ra đề" của chủ đề | `de-mini-pipeline`, `de-lambda-kappa`, `de-scd` |

- `de-orchestration` — **Làm:** DAG hằng ngày: ingest → biến đổi → kiểm tra chất lượng → công bố, mỗi task nhận `logical_date` và chỉ xử lý phân vùng của ngày đó; chạy backfill 7 ngày. **Hiểu:** Vì sao task phải đọc ngày từ `logical_date` chứ không từ "hôm nay"? Retry một task chỉ an toàn khi task có tính chất gì?
- `de-idempotent-backfill` — **Làm:** Câu 3 đề S2 ở mức L3: backfill lại 30 ngày hai lần liên tiếp, đếm số dòng không đổi; làm một lần bằng ghi đè theo phân vùng và một lần bằng MERGE theo khoá sự kiện, so sánh khi nào dùng cái nào (checklist S2.5). **Hiểu:** Append thuần tuý không bao giờ idempotent: vì sao? MERGE theo khoá cần điều kiện gì về dữ liệu nguồn (khoá duy nhất, không trùng trong cùng lô)?
- `de-mini-pipeline` — **Làm:** Repo chạy bằng Docker Compose: generator sự kiện → Redpanda → job xử lý → Parquet phân vùng theo ngày → dashboard (Streamlit hoặc Metabase), điều phối bằng Airflow; có kiểm tra chất lượng và README có sơ đồ (checklist S2.5). **Hiểu:** Chỗ nào trong pipeline của bạn là nút cổ chai khi tải tăng 10 lần? Nếu job xử lý chết 2 giờ thì dashboard và báo cáo hằng ngày bị ảnh hưởng thế nào, và phục hồi ra sao?
- `de-design-retest` — **Làm:** Design doc cho đề S2 (1 tỷ sự kiện/ngày, dashboard < 1 phút, báo cáo hằng ngày, feature gợi ý), mục ước lượng khớp mốc ~11.600 sự kiện/s, cao điểm 3–5 lần, ~1 TB/ngày; rồi một đề mới, trả lời 5 câu hỏi lại, đạt trung bình ≥ 2,5 (checklist S2.6). **Hiểu:** Ba đầu ra (thời gian thực, hằng ngày, feature) có yêu cầu độ trễ và độ đúng khác nhau: thiết kế của bạn có cho chúng nhất quán với nhau không, và chấp nhận lệch ở đâu?

**Chiều sâu — Chiều sâu** (6 chủ đề)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `de-spark-internals` | Spark bên trong: Catalyst, Tungsten, Adaptive Query Execution | ★★★★ | Tài liệu Spark 4.3 (Performance Tuning, AQE); Armbrust et al., Spark SQL (SIGMOD 2015) | `de-batch-processing`, `P4·db-query-optimization` |
| `de-kafka-internals` | Kafka bên trong: lưu log, replication ISR, transaction | ★★★★ | Tài liệu Kafka 4.4 Design (Persistence, Replication, Transactions); Kreps et al., Kafka (NetDB 2011) | `de-ingestion`, `S1·sd-replication` |
| `de-dataflow-model` | Mô hình Dataflow: trigger, accumulation, xử lý dữ liệu trễ | ★★★★ | Akidau et al., The Dataflow Model (VLDB 2015); tài liệu Apache Beam (Programming Guide: windowing, triggers) | `de-stream-processing` |
| `de-table-format-internals` | Iceberg bên trong: cây metadata, manifest, optimistic concurrency | ★★★★ | Apache Iceberg Table Spec (v2, v3) | `de-table-formats` |
| `de-columnar-engines` | Engine phân tích dạng cột: thực thi vector hoá, Dremel, DuckDB | ★★★★ | Melnik et al., Dremel (VLDB 2010); Raasveldt & Mühleisen, DuckDB (SIGMOD 2019 demo); CMU 15-445 (storage models) | `de-file-formats`, `P4·db-query-execution` |
| `de-cdc-outbox` | CDC dựa trên log và outbox pattern | ★★★★ | Tài liệu Debezium (PostgreSQL connector, Outbox Event Router); DDIA 2e (CDC, event sourcing) | `de-source-systems`, `de-kafka-internals` |

- `de-spark-internals` — **Làm:** Đọc `explain(mode="extended")` của một truy vấn qua các pha logical → optimized → physical; bật và tắt AQE trên dữ liệu lệch, đo số partition sau shuffle và thời gian. **Hiểu:** Catalyst giống và khác bộ tối ưu của PostgreSQL ở P4 thế nào? AQE sửa được những quyết định sai nào chỉ biết được lúc chạy?
- `de-kafka-internals` — **Làm:** Đọc cấu trúc file segment và index của một partition trên đĩa; chạy producer idempotent + transaction, giết broker leader giữa chừng và kiểm tra không mất, không trùng. **Hiểu:** Vì sao Kafka nhanh dù ghi đĩa (ghi tuần tự, page cache, zero-copy)? `acks=all` cùng `min.insync.replicas` bảo đảm điều gì và đánh đổi gì?
- `de-dataflow-model` — **Làm:** Viết lại job đếm theo cửa sổ bằng Apache Beam (Python, DirectRunner) với trigger sớm, đúng hạn, trễ và hai chế độ accumulating/discarding; so sánh output. **Hiểu:** Bốn câu hỏi What, Where, When, How của bài báo tách bạch những quyết định nào? Vì sao watermark heuristic vẫn có thể sai và phải có allowed lateness?
- `de-table-format-internals` — **Làm:** Mở các file metadata.json, manifest list, manifest của một bảng sau vài lần ghi và giải thích từng tầng; viết script đếm file dữ liệu được đọc khi lọc theo phân vùng. **Hiểu:** Commit của Iceberg là một thao tác compare-and-swap con trỏ metadata: liên hệ với linearizability ở S1? Vì sao planning truy vấn không cần liệt kê thư mục?
- `de-columnar-engines` — **Làm:** Cài tay record shredding (repetition/definition level) cho một schema lồng 2 cấp; so sánh DuckDB với pandas trên một truy vấn group-by 100 triệu dòng và đọc `EXPLAIN ANALYZE`. **Hiểu:** Thực thi vector hoá (xử lý theo lô cột) nhanh hơn mô hình Volcano từng dòng ở đâu? Repetition và definition level mã hoá được những gì của dữ liệu lồng?
- `de-cdc-outbox` — **Làm:** Debezium đọc WAL của PostgreSQL đẩy vào Kafka; cài outbox pattern cho app chi tiêu ở P2 để sự kiện và dữ liệu ghi cùng một transaction. **Hiểu:** Dual write (ghi DB rồi ghi Kafka) hỏng theo những cách nào và outbox chặn chúng ra sao? Snapshot ban đầu và luồng thay đổi được ghép thế nào để không hụt, không trùng?

### S3 · ML/AI system design

**Tầng A — Nền: hệ thống ML trong production** (DMLS ch.1–3)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `mls-overview` | Hệ thống ML trong production khác ML nghiên cứu ở đâu | ★★ | DMLS ch.1 Overview of Machine Learning Systems | `S1·sd-nfr-tradeoffs` |
| `mls-design-framing` | Thiết kế hệ thống ML: mục tiêu kinh doanh, yêu cầu, đóng khung bài toán | ★★ | DMLS ch.2 Introduction to Machine Learning Systems Design | `mls-overview`, `S1·sd-estimation` |
| `mls-data-engineering` | Nền data engineering cho ML: nguồn, định dạng, luồng dữ liệu batch và stream | ★★ | DMLS ch.3 Data Engineering Fundamentals | `mls-overview`, `S1·sd-encoding` |

- `mls-overview` — **Làm:** Với 3 bài toán (gợi ý sản phẩm, phát hiện gian lận, hỏi đáp luật), ghi có nên dùng ML không theo các tiêu chí của ch.1 và ai là bên liên quan với mục tiêu xung đột. **Hiểu:** Vì sao trong production dữ liệu quan trọng hơn mô hình, và độ trễ suy luận quan trọng hơn thông lượng huấn luyện? Khi nào không nên dùng ML?
- `mls-design-framing` — **Làm:** Viết phần yêu cầu và ước lượng cho đề S3 (RAG luật lao động): 50.000 câu/ngày ra QPS trung bình, so với cao điểm 20 QPS, ngân sách token mỗi câu, chi phí theo ngày (checklist S3.1). **Hiểu:** Cùng một mục tiêu kinh doanh có thể đóng khung thành classification hay regression hay ranking: chọn cách nào thay đổi gì? Vì sao nên tách nhiều mục tiêu thành nhiều mô hình?
- `mls-data-engineering` — **Làm:** So sánh ba chế độ truyền dữ liệu (qua database, qua request/response, qua message broker) cho pipeline tính feature của bài phát hiện gian lận; chọn một và ghi lý do. **Hiểu:** Vì sao feature tính từ luồng (streaming feature) khó làm đúng hơn feature batch? Định dạng cột hay dòng hợp với huấn luyện, hợp với suy luận online?

**Tầng B — Dữ liệu huấn luyện và feature** (DMLS ch.4–5, Feast)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `mls-training-data` | Dữ liệu huấn luyện: lấy mẫu, gán nhãn, mất cân bằng lớp, augmentation | ★★ | DMLS ch.4 Training Data | `mls-design-framing` |
| `mls-feature-engineering` | Feature engineering: rò rỉ dữ liệu, chuẩn hoá, độ quan trọng feature | ★★★ | DMLS ch.5 Feature Engineering | `mls-training-data` |
| `mls-feature-store` | Training–serving skew, feature store và point-in-time correctness | ★★★ | DMLS ch.5 và ch.10 (feature store); tài liệu Feast (Point-in-time joins) | `mls-feature-engineering` |

- `mls-training-data` — **Làm:** Trên một bộ dữ liệu mất cân bằng (gian lận), so sánh class weight, oversampling, đổi ngưỡng; báo cáo PR-AUC; thử weak supervision bằng vài hàm gán nhãn. **Hiểu:** Vì sao chia train/test ngẫu nhiên sai với dữ liệu có thời gian? Nhãn tự nhiên (natural label) và độ trễ phản hồi ảnh hưởng thế nào tới vòng lặp cải tiến?
- `mls-feature-engineering` — **Làm:** Tìm và sửa 3 kiểu rò rỉ dữ liệu cố ý cài vào một notebook (chuẩn hoá trên toàn bộ dữ liệu, feature dùng thông tin tương lai, trùng mẫu giữa train và test) (checklist S3.2). **Hiểu:** Vì sao rò rỉ dữ liệu cho kết quả offline đẹp mà production tệ? Hashing trick xử lý feature hạng mục có tập giá trị mở thế nào và đánh đổi gì?
- `mls-feature-store` — **Làm:** Câu 1 đề S3 ở mức L3: dựng Feast cục bộ, tạo dữ liệu huấn luyện bằng point-in-time join; viết thêm bản join ngây thơ (lấy giá trị feature mới nhất) và đo độ lệch metric giữa hai bản (checklist S3.2). **Hiểu:** Skew sinh ra từ hai đường code tính feature khác nhau hay từ thời điểm lấy feature: phân biệt hai nguồn đó. Feature store giải quyết cả hai bằng cơ chế nào?

**Tầng C — Phát triển, đánh giá và triển khai mô hình** (DMLS ch.6–7)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `mls-offline-eval` | Phát triển và đánh giá offline: baseline, đánh giá theo lát, hiệu chỉnh xác suất | ★★ | DMLS ch.6 Model Development and Offline Evaluation | `mls-feature-engineering` |
| `mls-inference-modes` | Batch inference, online inference và phương án lai | ★★★ | DMLS ch.7 Model Deployment and Prediction Service | `mls-offline-eval`, `S1·sd-caching` |
| `mls-model-serving` | Triển khai mô hình: FastAPI + Docker, nén mô hình, suy luận ở edge | ★★ | DMLS ch.7; MLOps Zoomcamp module Deployment | `mls-inference-modes`, `P2·se-docker-ci` |

- `mls-offline-eval` — **Làm:** Báo cáo đánh giá có 3 baseline (ngẫu nhiên, heuristic, mô hình đơn giản), metric theo từng lát dữ liệu, test bất biến (perturbation, invariance), biểu đồ calibration. **Hiểu:** Vì sao metric tổng tốt hơn vẫn có thể giấu một lát tệ hơn (nghịch lý Simpson)? Experiment tracking cần ghi những gì để tái lập được một lần huấn luyện?
- `mls-inference-modes` — **Làm:** Câu 3 đề S3 ở mức L3: bảng so sánh chi phí và độ trễ batch vs online cho gợi ý sản phẩm, ước lượng bằng số, và thiết kế lai (tính trước cho người dùng hoạt động, online cho người mới) (checklist S3.3). **Hiểu:** Batch inference lãng phí ở đâu và lỗi thời ở đâu? Phương án lai cần thêm thành phần nào để hai đường cho kết quả nhất quán?
- `mls-model-serving` — **Làm:** Triển khai một mô hình bằng FastAPI + Docker có health check, validate input, log request; đo p50/p95 dưới tải bằng locust trước và sau khi quantize (checklist S3.3). **Hiểu:** Bốn kỹ thuật nén mô hình (low-rank, distillation, pruning, quantization) đổi gì lấy gì? Vì sao cùng một mô hình trên CPU và GPU cần chiến lược batching khác nhau?

**Tầng D — Drift, monitoring và học liên tục** (DMLS ch.8–9, Evidently)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `mls-drift` | Data drift và concept drift: phát hiện khi chưa có nhãn, PSI và KS | ★★★ | DMLS ch.8 Data Distribution Shifts and Monitoring; tài liệu Evidently (Data drift) | `mls-offline-eval`, `T4·hypothesis-testing` |
| `mls-monitoring` | Monitoring hệ thống ML: metric vận hành, metric mô hình, cảnh báo | ★★ | DMLS ch.8; MLOps Zoomcamp module Monitoring | `mls-drift`, `mls-model-serving` |
| `mls-continual-learning` | Học liên tục và test trong production: shadow, A/B, canary, bandit | ★★★ | DMLS ch.9 Continual Learning and Test in Production | `mls-monitoring`, `T4·causal-ab` |

- `mls-drift` — **Làm:** Câu 2 đề S3 ở mức L3: tự cài PSI và KS test, tính trên hai tháng dữ liệu cho từng feature, chọn ngưỡng (PSI 0,1 và 0,25) và so với báo cáo Evidently (checklist S3.4). **Hiểu:** Covariate shift, label shift, concept drift khác nhau ở phân phối nào thay đổi? Vì sao KS test trên hàng triệu dòng gần như luôn báo "có drift", và cần làm gì với điều đó?
- `mls-monitoring` — **Làm:** Dashboard (Evidently + Grafana) cho mô hình đã triển khai: độ trễ, tỉ lệ lỗi, phân phối dự đoán, drift feature; viết quy tắc cảnh báo và kịch bản xử lý khi cảnh báo nổ. **Hiểu:** Khi chưa có nhãn, phân phối dự đoán thay đổi nói lên được gì? Vì sao quá nhiều cảnh báo cũng nguy hiểm như không có cảnh báo?
- `mls-continual-learning` — **Làm:** Kế hoạch đưa mô hình mới ra production: shadow deployment → canary 5% → A/B test có cỡ mẫu tính trước; chọn tần suất huấn luyện lại dựa trên thí nghiệm "giá trị của dữ liệu mới". **Hiểu:** Stateful training (fine-tune tiếp) và stateless retraining (huấn luyện lại từ đầu) đánh đổi gì? Bandit khác A/B test ở đâu và khi nào đáng dùng?

**Tầng E — Hạ tầng MLOps và hệ thống LLM** (DMLS ch.10–11, AI Engineering)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `mls-mlops-infra` | Hạ tầng MLOps và yếu tố con người | ★★ | DMLS ch.10 Infrastructure and Tooling for MLOps, ch.11 The Human Side of Machine Learning; MLOps Zoomcamp (Experiment Tracking, Orchestration) | `mls-continual-learning`, `mls-feature-store` |
| `mls-llm-serving` | Phục vụ LLM: KV cache, continuous batching, quantization | ★★★ | AI Engineering ch.9 Inference Optimization; tài liệu vLLM | `mls-model-serving`, `A3·llm-decoding` |
| `mls-rag-architecture` | Kiến trúc RAG: chunking, retrieval lai, rerank, trích dẫn, cập nhật chỉ mục | ★★★ | AI Engineering ch.6 RAG and Agents, ch.10 AI Engineering Architecture and User Feedback | `mls-llm-serving`, `A3·ann-search` |
| `mls-rag-evaluation` | Đánh giá RAG: tách retrieval và generation, LLM-as-judge | ★★★ | AI Engineering ch.3 Evaluation Methodology, ch.4 Evaluate AI Systems; tài liệu RAGAS (Available metrics) | `mls-rag-architecture` |
| `mls-design-retest` | Đề thiết kế S3 và kiểm tra lại | ★★★ | Đề S3 (bộ đề kiểm tra năng lực); nút "Ra đề" của chủ đề | `mls-rag-evaluation`, `mls-mlops-infra`, `mls-inference-modes` |

- `mls-mlops-infra` — **Làm:** Sơ đồ hạ tầng cho đồ án RAG luật lao động: lưu trữ, compute, môi trường phát triển, orchestration, registry, monitoring, ai vận hành phần nào (checklist S3.5). **Hiểu:** Bốn tầng hạ tầng của ch.10 là gì, và tầng nào nên mua thay vì tự làm ở quy mô một nhóm nhỏ? Ch.11 nêu những rủi ro trách nhiệm nào cho một hệ hỏi đáp pháp luật?
- `mls-llm-serving` — **Làm:** Câu 4 đề S3 ở mức L3: ước lượng bộ nhớ KV cache = 2 × số lớp × số KV head × head dim × độ dài ngữ cảnh × byte/phần tử × batch cho một mô hình mở cụ thể; chạy vLLM, đo thông lượng và TTFT khi tăng số request đồng thời. **Hiểu:** Prefill và decode bị giới hạn bởi tài nguyên khác nhau (compute hay băng thông bộ nhớ) thế nào? Continuous batching tăng thông lượng nhờ đâu, và GQA giảm KV cache bao nhiêu lần?
- `mls-rag-architecture` — **Làm:** RAG nhỏ trên Bộ luật Lao động 2019: chunk theo điều khoản, BM25 + embedding + rerank, câu trả lời bắt buộc dẫn số điều; cơ chế cập nhật khi một điều bị sửa đổi (thay chunk, giữ lịch sử hiệu lực). **Hiểu:** Vì sao chunk theo cấu trúc văn bản (điều, khoản) tốt hơn chunk theo số token với văn bản luật? Retrieval lai (từ khoá + vector) bù cho nhau ở loại câu hỏi nào?
- `mls-rag-evaluation` — **Làm:** Câu 5 đề S3 ở mức L3: bộ test 50 câu hỏi có nhãn (điều luật đúng, đáp án), đo recall@k cho retrieval và faithfulness cho generation; kiểm độ tin cậy của LLM-as-judge bằng cách so với 30 câu chấm tay (độ đồng thuận). **Hiểu:** Vì sao phải đánh giá retrieval riêng trước khi đánh giá câu trả lời? LLM-as-judge có những thiên lệch nào (vị trí, độ dài, tự thiên vị) và kiểm soát ra sao?
- `mls-design-retest` — **Làm:** Design doc cho đề S3 (RAG luật lao động, 20 QPS cao điểm, p95 < 5 s), tiêu chí 6 có cách xử lý câu trả lời bịa điều luật không tồn tại (kiểm số điều với chỉ mục trước khi trả); rồi một đề mới, trả lời 5 câu hỏi lại, đạt trung bình ≥ 2,5 (checklist S3.6). **Hiểu:** Ngân sách 5 giây p95 chia cho retrieval, rerank, prefill, decode thế nào? Khi luật sửa đổi, câu hỏi về một sự việc xảy ra trước ngày hiệu lực phải dùng bản nào?

**Chiều sâu — Chiều sâu** (6 chủ đề)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `mls-llm-inference-internals` | Suy luận LLM bên trong: PagedAttention, lập lịch mức iteration | ★★★★ | Kwon et al., PagedAttention / vLLM (SOSP 2023); Yu et al., Orca (OSDI 2022) | `mls-llm-serving` |
| `mls-quantization` | Quantization và tối ưu suy luận ở mức số học | ★★★★ | AI Engineering ch.9 Inference Optimization | `mls-llm-serving` |
| `mls-llm-judge` | Độ tin cậy của LLM-as-judge | ★★★★ | Zheng et al., Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (NeurIPS 2023) | `mls-rag-evaluation` |
| `mls-agents` | Agent: lập kế hoạch, dùng công cụ, chế độ lỗi | ★★★★ | AI Engineering ch.6 RAG and Agents (phần Agents) | `mls-rag-architecture` |
| `mls-finetuning-data` | Finetuning và dataset engineering | ★★★★ | AI Engineering ch.7 Finetuning, ch.8 Dataset Engineering | `mls-rag-evaluation`, `mls-training-data` |
| `mls-online-experiments` | Thí nghiệm online cho hệ ML: chỉ số guardrail, interleaving, thiên lệch phản hồi | ★★★★ | DMLS ch.9 (test in production); AI Engineering ch.10 (user feedback) | `mls-continual-learning` |

- `mls-llm-inference-internals` — **Làm:** Mô phỏng bằng Python bộ cấp phát KV cache theo block và theo vùng liền kề; đo tỉ lệ bộ nhớ lãng phí với phân phối độ dài output thực tế. **Hiểu:** Phân mảnh trong và ngoài của KV cache đến từ đâu, và PagedAttention mượn ý tưởng gì của bộ nhớ ảo ở P3? Lập lịch mức iteration của Orca khác batching theo request ở đâu?
- `mls-quantization` — **Làm:** Quantize một mô hình nhỏ sang int8 và 4 bit, đo bộ nhớ, tốc độ và độ chính xác trên một bộ đánh giá cố định; ghi lại lớp nào nhạy nhất. **Hiểu:** Vì sao quantize trọng số dễ hơn quantize activation (outlier)? Speculative decoding tăng tốc mà không đổi phân phối output nhờ cơ chế nào?
- `mls-llm-judge` — **Làm:** Tái lập thí nghiệm thiên lệch vị trí trên bộ test RAG của mình: đổi thứ tự hai câu trả lời, đo tỉ lệ đổi phán quyết; thử cách giảm (chấm hai chiều, rubric chi tiết). **Hiểu:** Bài báo đo mức đồng thuận giữa judge mạnh và người ra sao, và so với đồng thuận giữa người với người? Vì sao judge chấm điểm tuyệt đối kém ổn định hơn so sánh cặp?
- `mls-agents` — **Làm:** Agent tra cứu luật có hai công cụ (tìm điều luật, tính trợ cấp thôi việc); log từng bước và phân loại lỗi trên 30 câu: chọn sai công cụ, tham số sai, lặp vô hạn. **Hiểu:** Lỗi của agent cộng dồn theo số bước thế nào? Khi nào một pipeline RAG cố định tốt hơn agent tự lập kế hoạch?
- `mls-finetuning-data` — **Làm:** Tạo bộ dữ liệu hỏi đáp luật bằng sinh tổng hợp + lọc chất lượng; LoRA finetune một mô hình nhỏ, so với RAG thuần trên cùng bộ test. **Hiểu:** Khi nào finetune, khi nào RAG, khi nào cả hai? LoRA giảm số tham số cần huấn luyện nhờ giả định gì về cập nhật trọng số?
- `mls-online-experiments` — **Làm:** Thiết kế thí nghiệm so hai bộ rerank cho RAG: metric chính, guardrail (độ trễ, tỉ lệ từ chối trả lời), cỡ mẫu, thời gian chạy; mô phỏng interleaving và so số mẫu cần với A/B. **Hiểu:** Vòng phản hồi (mô hình ảnh hưởng tới dữ liệu huấn luyện kế tiếp) làm sai lệch đánh giá thế nào? Vì sao interleaving cần ít mẫu hơn A/B cho bài xếp hạng?


## 6. Đối chiếu với đề kiểm tra và checklist

| Đề / checklist | Chủ đề phủ |
|---|---|
| S1 câu 1 bậc độ lớn độ trễ | `sd-estimation` |
| S1 câu 2 CAP, PACELC; L3 "chọn 2 trong 3" sai | `sd-consistency-models` |
| S1 câu 3 cache-aside / write-through / write-back, thundering herd; L3 invalidation | `sd-caching` |
| S1 câu 4 hash vs range, consistent hashing; L3 virtual node | `sd-sharding`, `sd-consistent-hashing` |
| S1 câu 5 at-least/at-most/exactly-once, idempotency key; L3 hai request trùng đồng thời | `sd-delivery-idempotency` |
| S1 đề thiết kế URL shortener (mốc 40 ghi/s, 4.000 đọc/s, 6 tỷ bản ghi, 3 TB) | `sd-nfr-tradeoffs`, `sd-estimation`, `sd-url-shortener` |
| Checklist S1.1 … S1.7 | `sd-nfr-tradeoffs` + `sd-estimation` + `sd-framework`; `sd-storage-engines` (+ `sd-data-models`, `sd-encoding`); `sd-replication` + `sd-sharding` + `sd-consistent-hashing`; `sd-transactions` … `sd-delivery-idempotency`; `sd-rate-limiter`, `sd-kv-store`, `sd-unique-id`, `sd-url-shortener`; `sd-news-feed`, `sd-chat`, `sd-notification`; `sd-retest` |
| S2 câu 1 batch vs stream, Lambda/Kappa; L3 event time, watermark | `de-stream-processing`, `de-lambda-kappa` |
| S2 câu 2 Parquet vs CSV, phân vùng, small files; L3 predicate pushdown | `de-file-formats`, `de-partitioning` |
| S2 câu 3 pipeline idempotent, backfill 30 ngày; L3 partition overwrite / MERGE | `de-idempotent-backfill` |
| S2 câu 4 SCD 1 vs 2, SQL SCD2; L3 chạy đúng dữ liệu mẫu | `de-scd` |
| S2 câu 5 kiểm tra chất lượng theo tầng; L3 chặn vs cảnh báo | `de-data-quality` |
| S2 đề thiết kế pipeline thương mại điện tử (11.600 sự kiện/s, cao điểm 3–5×, 1 TB/ngày) | `de-design-retest` |
| Checklist S2.1 … S2.6 | `de-lifecycle` + `de-architecture`; `de-source-systems` … `de-ingestion`; `de-dimensional-modeling` … `de-data-quality`; `de-batch-processing` … `de-lambda-kappa`; `de-orchestration` + `de-idempotent-backfill` + `de-mini-pipeline`; `de-design-retest` |
| S3 câu 1 training–serving skew, feature store; L3 point-in-time | `mls-feature-store` |
| S3 câu 2 data vs concept drift; L3 PSI, KS, ngưỡng | `mls-drift` |
| S3 câu 3 batch vs online inference; L3 lai | `mls-inference-modes` |
| S3 câu 4 KV cache, continuous batching, quantization; L3 ước lượng bộ nhớ KV cache | `mls-llm-serving` |
| S3 câu 5 đánh giá RAG; L3 bộ test có nhãn, độ tin cậy LLM-as-judge | `mls-rag-evaluation` |
| S3 đề thiết kế RAG luật lao động (20 QPS cao điểm, p95 < 5 s, trích dẫn, tự cập nhật; tiêu chí 6 xử lý điều luật bịa) | `mls-design-framing`, `mls-rag-architecture`, `mls-design-retest` |
| Checklist S3.1 … S3.6 | `mls-overview` … `mls-data-engineering` (đầu ra: yêu cầu và ước lượng cho đề S3 ở `mls-design-framing`); `mls-training-data` … `mls-feature-store`; `mls-offline-eval` … `mls-model-serving` (FastAPI + Docker); `mls-drift` (PSI hai tháng) … `mls-continual-learning`; `mls-mlops-infra` (sơ đồ hạ tầng RAG); `mls-design-retest` |

Khác với nhóm Lập trình, các mục "Kiểm tra lại" (S1.7, S2.6, S3.6) **thành chủ đề**: `sd-retest`, `de-design-retest`, `mls-design-retest`. Mỗi lần kiểm tra lại cần một đề thiết kế mới, kèm 5 câu hỏi lại và một danh sách kiểm tra cá nhân, nên chúng cần chỗ cho checkpoint và nút "Ra đề".

## 7. Ràng buộc kỹ thuật khi soạn chi tiết

Giống nhóm Toán (`docs/math-roadmaps.md` mục 7) và nhóm Lập trình (`docs/prog-roadmaps.md` mục 7), cộng mấy điểm riêng:

1. **`problems` bắt buộc và phải là link https.** System design hầu như không có judge. Bài tập có ba loại:
   - "Thiết kế: …" là một design doc. `url` trỏ tới lời giải mẫu của *system-design-primer* hoặc tài liệu đối chiếu.
   - "Tự cài: …" là một mô phỏng hoặc cài đặt cơ chế bằng Python, kèm tiêu chí đạt ghi ngay trong tên bài.
   - Một số bài LeetCode thiết kế: Encode and Decode TinyURL, Design Twitter, Snapshot Array…

   Id bài là `x-` cộng tên đã slug hoá, nên **tên bài phải giữ ổn định**.
2. **Tiên quyết khác môn chỉ có ở đề cương.** `validate_subject` chỉ chấp nhận tiên quyết trong cùng môn cho chủ đề chi tiết. Vì vậy cạnh sang P3, P4 của S1 nằm trong nội dung, không nằm trong `prereq`. Nếu muốn app hiện cạnh khác môn cho chủ đề chi tiết, cần sửa `build_content.py` và `js/progress.js` (backlog).
3. **`languages: [py]`** cho cả ba môn. Lab của 6.5840 viết bằng Go, nên 5 chủ đề `sd-mapreduce-lab`, `sd-raft-lab`, `sd-kvraft-lab`, `sd-sharded-kv-lab`, `sd-linearizability-testing` khai báo `languages: [go]` ở mức chủ đề (đã làm 2026-12-06): app hiện tab **Go** riêng, phần lưu ý viết ở `lang.go`, và prompt Hỏi Claude nêu ngôn ngữ của chủ đề. Giữ trường này khi soạn chi tiết.
4. **Nút "Ra đề" theo môn**: mỗi `_subject.yaml` có `tutor` và `quiz_format`. Đề sinh ra gồm câu khái niệm và một đề thiết kế chấm theo rubric 6 tiêu chí, kèm câu hỏi lại. Smoke test kiểm tra prompt của S1.
5. **Đánh dấu nguồn trả phí.** Sách trả phí (DDIA, Xu, FDE, DMLS, AI Engineering) chỉ ghi tên và phạm vi đọc, với `url: ''`. Ở mục `refs` của chủ đề, app hiện chúng dạng chữ thường, không có link. Nguồn có bản miễn phí luôn gắn link.
6. **Rừng, Thống kê vẫn chỉ tính `algo`** (`docs/design.md`, backlog).

## 8. Giới hạn kiểm chứng

- **Đã đối chiếu trực tiếp (✅)**: các mục được đánh dấu trong bảng nguồn. Mục lục DMLS lấy từ `summary.md` (file tóm tắt chương của tác giả), không lấy từ trang nhà xuất bản. Mục lục *AI Engineering* lấy từ `ToC.md` của repo tác giả.
- **Chưa đối chiếu (◐)**:
  - Mục lục DDIA bản 2 và FDE: O'Reilly chặn, Amazon trả 503, Ternary Data chỉ còn trang "đang xây dựng".
  - Việc chia chương giữa hai tập của Xu.
  - Mục lục van Steen.
  - Tài liệu dbt incremental.
  - Link các bài báo Kafka, Spark SQL, Dremel, DuckDB.

  Nội dung chi tiết S1 vì thế dẫn DDIA và Xu theo **tên chủ đề hoặc tên chương**, không theo số chương.
- **Bảng số độ trễ** ở `sd-estimation` là bảng kinh điển do *system-design-primer* chép lại. Cột "phần cứng mới" là ước chừng của mình (◐). Đề S1 chỉ đòi sai không quá 10 lần, nên cả hai cột đều đạt.
- **Các chi tiết lấy từ hiểu biết của mình, chưa mở nguồn (◐)**:
  - Bố cục bit của Snowflake (41/5/5/12)
  - Tên header của rate limiter theo Xu
  - Bảng kỹ thuật (Bảng 1) của Dynamo
  - Thời gian Stripe giữ idempotency key (ít nhất 24 giờ)
  - Tần suất cấp lease của Memcache

  Các link của từng nguồn đều sống (đã chạy `check_links.py`), nhưng mình chưa đối chiếu từng câu trong đó.
- **Dòng Làm và Hiểu là đề xuất của mình**, không lấy từ các sách. Mình đã tự kiểm tính đúng, ví dụ các mốc ước lượng của ba đề, công thức $1 - 0{,}99^n$, kỳ vọng $K/N$ của consistent hashing, công thức bộ nhớ KV cache, nhưng chưa có người duyệt.

## 9. Quyết định cần bạn chốt

Đã chốt (2026-12-06), theo cùng cách làm của nhóm Lập trình:

- Đề cương cả ba module trước, có tầng Chiều sâu chính thức; sau đó soạn chi tiết S1 (đã xong tầng A–E).
- Sách trả phí chỉ đề xuất, không gắn link; nguồn có bản miễn phí luôn gắn link.
- **Chủ đề viết bằng Go có tab Go riêng** (mục 7 điểm 3).

Câu hỏi còn mở (không chặn việc học S1):

1. **Track B của GĐ4**: bạn sẽ đi S2 (Data Engineer) hay S3 (AI Engineer)? Câu trả lời quyết định nên soạn chi tiết module nào tiếp theo. Cả hai đều có đề cương đầy đủ.
