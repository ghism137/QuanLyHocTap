# Nguồn và roadmap cho nhóm Lập trình (P1–P4)

Viết ngày 2026-12-06. Roadmap dạng đề cương đã vào app ở `content-src/prog/p1…p4/_subject.yaml`; **các file YAML đó là nguồn chính**, bảng ở mục 5 sinh từ chúng ngày viết tài liệu này và không tự cập nhật.

## 1. Kết luận

- **88 chủ đề**, trong đó 28 ở tầng Chiều sâu: P1 Python chuyên sâu 25 (7), P2 Kỹ nghệ phần mềm 16 (6), P3 Hệ điều hành và mạng 23 (8), P4 Cơ sở dữ liệu và SQL 24 (7). Mỗi chủ đề có nguồn đến tận chương hoặc bài giảng, độ khó ★, tiên quyết, dòng **Làm** (đầu ra kiểm chứng được) và dòng **Hiểu** (câu hỏi tự kiểm).
- **Bám đề và checklist đã có.** Mọi câu của đề P1, P3, P4, mọi mục của checklist 10 điểm của đề P2 và mọi đầu ra P1.1–P4.7 của checklist tiến độ đều được phủ bởi ít nhất một dòng Làm (bảng đối chiếu ở mục 6).
- **Giáo trình chính giữ nguyên** như tài liệu "Lộ trình tự học 4h/ngày": Fluent Python 2e (P1), Cosmic Python (P2), OSTEP + Kurose & Ross (P3), CMU 15-445 (P4). Thêm nguồn miễn phí đã kiểm: *From Python to Numpy*, *Software Engineering at Google*, *Pro Git*, *High Performance Browser Networking*, *Computer Networks: A Systems Approach*, *Use The Index, Luke*, PostgreSQL Exercises, Hermitage.
- **Tầng Chiều sâu là phần chính thức**, theo hướng học sâu đã chốt cho nhóm Toán. Ở nhóm Lập trình, "sâu" nghĩa là **tự cài lại cơ chế**: bên trong CPython (P1), Cosmic Python phần II (P2), lab xv6 của MIT 6.1810 và TCP của Stanford CS144 (P3), bốn project BusTub của CMU 15-445 (P4). Các lab này có bộ test chấm sẵn, nên bằng chứng là "qua toàn bộ test".
- **Hai điểm cập nhật so với tài liệu cũ:** Kurose & Ross đã ra **bản 9 (2025)** (thêm HTTP/3, QUIC, BBR, TLS 1.3), và CMU 15-445 bản mới nhất là **Fall 2026** (bài giảng #04 nay là Memory Management, #08–#09 là Indexes & Filters).
- **P1 đã có nội dung chi tiết** cho 18 chủ đề tầng A–E (`content-src/prog/p1/tier-*.yaml`: lý thuyết, 56 bài tập, cài đặt tay, checkpoint; câu Hiểu nằm ở mục "Tự kiểm" cuối mỗi `knowledge`), P1 đổi sang `status: ready`. Tầng Chiều sâu của P1 và toàn bộ P2–P4 vẫn là đề cương. Bảng P1 ở mục 5 là đề cương gốc, giữ lại để đối chiếu.

## 2. Cách học để hiểu sâu với môn lập trình

Phần có bằng chứng nghiên cứu (tự kiểm tra, học phân bổ, xen kẽ) đã viết ở `docs/math-roadmaps.md` mục 2.1 và áp dụng y nguyên. Dưới đây là đề xuất riêng cho lập trình (của mình, không kèm nghiên cứu).

1. **Dự đoán trước khi chạy.** Viết ra output dự đoán và lý do, rồi mới chạy. Đây là luật của đề P1, và là cách rẻ nhất để lộ mô hình sai trong đầu. Đoán đúng mà không giải thích được thì vẫn tính là chưa hiểu.
2. **Tự cài lại cái mình dùng.** Hiểu `property` bằng cách tự viết descriptor, hiểu TCP bằng cách viết bên nhận và bên gửi, hiểu buffer pool bằng cách cài BusTub. Đây là ý nghĩa của ★★★★ trong thang độ khó.
3. **Đo, đừng đoán.** Mọi khẳng định về hiệu năng (GIL, NumPy, index, column store, false sharing) đi kèm một thí nghiệm có số đo và một câu giải thích vì sao số đo ra như vậy.
4. **Một repo xuyên suốt.** Schema ở P4 (`db-schema-design`) thành domain model ở P2, chạy trong container ở P3, viết bằng các thành ngữ ở P1. Một hệ thống mình hiểu từ đầu đến cuối dạy nhiều hơn nhiều bài tập rời.
5. **Không AI sinh code cho phần chấm.** Đề P2 và chính sách của 15-445 (P1–P2 cấm coding agent) đều yêu cầu vậy. Dùng Claude để chấm, ra đề, và chỉ chỗ hổng trong lời giải thích, không để viết lời giải.

Thang ★ của nhóm Lập trình (ghi ở `stars_note` của mỗi module): ★ dùng được; ★★ tự viết và giải thích được; ★★★ giải thích được cơ chế bên dưới; ★★★★ cài lại hoặc đọc mã nguồn cơ chế đó.

## 3. Nguồn

✅ = đã mở trang nguồn ngày 2026-12-06 và đối chiếu cấu trúc; ◐ = theo hiểu biết của mình, chưa đối chiếu.

| Nguồn | Dùng cho | Phí | Kiểm |
|---|---|---|---|
| Ramalho, *Fluent Python* 2e (2022) | Trục P1, 24 chương / 5 phần | Trả phí | ✅ mục lục qua repo `fluentpython/example-code-2e` (O'Reilly chặn bot) |
| fluentpython.com/extra | Bài đọc thêm (dict/set internals, classic coroutines) | Miễn phí | ✅ trang |
| Python docs 3.15 | Data model, Execution model, Descriptor Guide, asyncio, free-threading HOWTO | Miễn phí | ✅ trang |
| Python Packaging User Guide | `py-packaging` | Miễn phí | ✅ trang |
| Rougier, *From Python to Numpy* (2017) | `py-numpy-vectorization` | Miễn phí | ✅ mục lục; ví dụ viết cho NumPy 1.12 |
| *Python behind the scenes* (tenthousandmeters.com, 13 bài) | Chiều sâu P1 | Miễn phí | ✅ danh sách bài |
| CPython `InternalDocs/` | Chiều sâu P1 (interpreter, GC, asyncio) | Miễn phí | ✅ danh sách file |
| Percival & Gregory, *Architecture Patterns with Python* | Trục P2, ch.1–7 tầng chính, ch.8–13 Chiều sâu | Miễn phí | ✅ mục lục (dùng Flask, SQLAlchemy, pytest) |
| Ousterhout, *A Philosophy of Software Design* 2e (2021) | `se-software-design` | Trả phí | ◐ |
| *Software Engineering at Google* | Kiểm thử ch.11–14, code review ch.9 | Miễn phí | ✅ mục lục |
| Chacon & Straub, *Pro Git* 2e | Git, ch.10 Git Internals | Miễn phí | ✅ mục lục |
| MIT Missing Semester 2026 | Shell, Git, debug, đóng gói | Miễn phí | ✅ danh sách bài |
| FastAPI, Alembic, Docker Compose, GitHub Actions, OpenTelemetry, Hypothesis, The Twelve-Factor App | P2 | Miễn phí | ◐ (Twelve-Factor đã vào thư viện; các tài liệu còn lại gắn link khi soạn chi tiết P2) |
| Arpaci-Dusseau, *OSTEP* 1.10 (11/2023) | Trục P3 phần hệ điều hành | Miễn phí | ✅ danh sách chương và homework |
| Kurose & Ross, *Computer Networking* **9e (2025)** | Trục P3 phần mạng | Trả phí | ✅ có bản 9 và nội dung thay đổi theo chương; ◐ tên chương |
| Grigorik, *High Performance Browser Networking* | TCP, TLS, HTTP/2 | Miễn phí | ✅ mục lục |
| Peterson & Davie, *Computer Networks: A Systems Approach* 6e | Thay Kurose nếu không có sách giấy | Miễn phí | ✅ mục lục |
| Shotts, *The Linux Command Line* (bản Internet thứ 7) | `os-linux-shell` | Miễn phí | ✅ trang |
| Beej's Guide to Network Programming | `net-sockets` | Miễn phí | ◐ link sống, chưa đối chiếu nội dung |
| Drepper, *What Every Programmer Should Know About Memory* (2007) | `os-memory-hierarchy` | Miễn phí | ◐ link PDF sống, chưa đối chiếu nội dung |
| MIT 6.1810 Fall 2025 (xv6) | Chiều sâu P3: 9 lab | Miễn phí | ✅ danh sách lab, xv6 book rev5 |
| Stanford CS144 Fall 2026 | Chiều sâu P3: checkpoint 0–7 | Miễn phí | ✅ danh sách checkpoint |
| CMU 15-445/645 Fall 2026 | Trục P4: bài giảng #01–#24, HW1–HW6, Project #0–#4 | Miễn phí | ✅ lịch học và trang bài tập |
| Winand, *Use The Index, Luke* | `db-btree-index`, `db-indexing-sql` | Miễn phí | ✅ mục lục |
| PostgreSQL 19 docs (Transaction Isolation) | `db-mvcc-isolation` | Miễn phí | ✅ trang và bảng 13.1 |
| PostgreSQL Exercises | Luyện SQL có chấm, 7 nhóm bài | Miễn phí | ✅ trang |
| Kleppmann, Hermitage | Test isolation (G0 … G2) | Miễn phí | ✅ README |
| Silberschatz, Korth, Sudarshan, *Database System Concepts* | Chuẩn hoá (`db-schema-design`) | Trả phí | ◐ |
| Berenson và cộng sự (1995); Hellerstein, Stonebraker, Hamilton (2007) | Chiều sâu P4 | Miễn phí | ◐ link PDF sống, chưa đối chiếu nội dung |

## 4. Thứ tự theo phụ thuộc và nối giữa các module

Trong một module, thứ tự là Tầng A → E → Chiều sâu; mọi tiên quyết của một chủ đề nằm ở cùng tầng hoặc tầng trước (build kiểm tồn tại và không có chu trình). Giữa các module, lịch cũ xếp P1 (GĐ1) → P4, P3 (GĐ2) → P2 (GĐ3); các cạnh tiên quyết khác module khớp với thứ tự đó:

| Cạnh | Lý do |
|---|---|
| `P1·py-testing-profiling` → `se-testing` | pytest học ở P1 trước khi dựng chiến lược kiểm thử |
| `P4·db-schema-design` → `se-domain-repository` | Schema 3NF của P4 là đầu vào của domain model (checklist P2.1 dùng lại P4.6) |
| `P3·os-containers` → `se-docker-ci` | Docker Compose cần hiểu image và container |
| `P3·os-swapping-vm` → `db-buffer-pool` | Buffer pool là phân trang do CSDL tự quản lý; câu hỏi "vì sao không dùng mmap" |
| `P3·os-concurrency-bugs` → `db-2pl-to` | Deadlock và đồ thị chờ |
| `P3·os-threads-locks` → `db-index-concurrency` | Latch là mutex |

Các nối khác ghi trong dòng Hiểu, không thành tiên quyết: `os-persistence` ↔ `db-logging-recovery` (journaling và WAL), `py-numpy-vectorization` ↔ `db-query-execution` ↔ `os-memory-hierarchy` (vector hoá và cache), `py-concurrency-models` ↔ `os-threads-locks` (GIL và race), `se-uow-aggregates` ↔ `db-mvcc-isolation` (hai request cùng sửa một ngân sách), `db-architecture-classics` → S1.

## 5. Roadmap theo module

Bảng dưới sinh từ YAML. **Làm** là mẫu cho checkpoint (chỉ tick khi có đầu ra kiểm chứng được); **Hiểu** là câu hỏi tự kiểm. Mình đã tự kiểm tính đúng của từng câu hỏi nhưng chưa có người khác duyệt, và tài liệu không kèm đáp án.

### P1 · Python chuyên sâu

**Tầng A — Mô hình dữ liệu và object** (FP ch.1–6)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `py-data-model` | Data model: special method và giao thức ngầm | ★★ | FP ch.1; Python docs Language Reference §3 Data model | — |
| `py-sequences` | Sequence: list, tuple, slicing, array, memoryview | ★★ | FP ch.2 | `py-data-model` |
| `py-dict-set` | dict và set: bảng băm, hashable, view | ★★★ | FP ch.3; fluentpython.com/extra: Internals of sets and dicts | `py-data-model` |
| `py-text-bytes` | Unicode, str và bytes | ★★ | FP ch.4 | `py-sequences` |
| `py-data-classes` | Data class builder: namedtuple, NamedTuple, dataclass | ★★ | FP ch.5 | `py-data-model` |
| `py-references` | Tham chiếu object, mutability, copy và thu hồi bộ nhớ | ★★★ | FP ch.6 | `py-data-model` |

- `py-data-model` — **Làm:** Viết class `Vector` hỗ trợ `len`, chỉ số, `+`, `*` vô hướng, `==`, `abs`, `bool`, `repr`; mỗi phép có test pytest (checklist P1.1). **Hiểu:** Vì sao `len(x)` gọi `x.__len__` qua kiểu chứ không qua instance (thử gán `x.__len__ = ...` lên instance)? `__bool__` vắng mặt thì Python dùng gì để quyết định truthiness?
- `py-sequences` — **Làm:** Đo bộ nhớ và thời gian của `list` vs `array.array` vs `numpy` cho 10⁷ số thực; viết một class hỗ trợ slicing trả về chính kiểu đó. **Hiểu:** Vì sao `t = (1, [2]); t[1] += [3]` vừa ném `TypeError` vừa sửa được list (xem bytecode bằng `dis`)? Tuple bất biến nghĩa là gì khi phần tử của nó khả biến?
- `py-dict-set` — **Làm:** Viết một class hashable đúng hợp đồng (`__eq__` khớp `__hash__`) và một phản ví dụ phá dict (đổi hash sau khi đã làm khoá); đo thời gian tra cứu khi mọi khoá cùng hash. **Hiểu:** Vì sao object khả biến không nên hashable? Vì sao từ 3.7 dict giữ thứ tự chèn mà vẫn tra O(1) (bố cục bảng chỉ số tách khỏi mảng entry)?
- `py-text-bytes` — **Làm:** Đọc một file CSV lỗi mã hoá (trộn UTF-8 và cp1258/Latin-1), phát hiện dòng lỗi và chuẩn hoá NFC để so sánh tiếng Việt có dấu đúng. **Hiểu:** Vì sao `len("ệ")` có thể là 1 hoặc 2? "Unicode sandwich" là gì và vì sao chỉ decode/encode ở biên I/O?
- `py-data-classes` — **Làm:** Viết cùng một bản ghi bằng ba cách; chỉ ra khác biệt về bất biến, `__eq__`, `__hash__`, và lỗi `field(default_factory=list)` khi quên. **Hiểu:** Vì sao `@dataclass` không cho mặc định là list mà bắt dùng `default_factory`? Liên hệ với lỗi tham số mặc định khả biến của hàm.
- `py-references` — **Làm:** Câu 1 và câu 2 đề P1 (ω = 2) giải thích được không cần chạy code, bằng sơ đồ "tên trỏ tới object" (checklist P1.2); tạo một vòng tham chiếu và quan sát `gc.collect()` thu hồi nó qua `weakref.finalize`. **Hiểu:** Vì sao `a = [[0]*3]*3` chia sẻ hàng còn `[[0]*3 for _ in range(3)]` thì không? Vì sao chỉ đếm tham chiếu là không đủ và Python cần thêm GC phát hiện vòng (câu 2 đề P1, mức L3)?

**Tầng B — Hàm là object** (FP ch.7–10)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `py-functions-scope` | Hàm first-class, phạm vi LEGB và closure | ★★★ | FP ch.7, ch.9 (phần closure); Python docs Language Reference §4 Execution model | `py-references` |
| `py-decorators` | Decorator: functools.wraps, decorator có tham số, cache, singledispatch | ★★★ | FP ch.9, ch.10 | `py-functions-scope` |
| `py-type-hints` | Type hint, gradual typing và mypy | ★★★ | FP ch.8, ch.15 | `py-functions-scope` |

- `py-functions-scope` — **Làm:** Giải thích output của `[g() for g in [lambda: i for i in range(3)]]` và ba cách sửa (tham số mặc định, `functools.partial`, closure factory) (câu 1 đề P1, mức L3). **Hiểu:** Vì sao gán vào một tên trong hàm làm tên đó thành cục bộ cho **cả** hàm (`UnboundLocalError`)? Closure giữ biến hay giữ giá trị (cell object)?
- `py-decorators` — **Làm:** Viết `@retry(n, delay)` giữ tên và docstring hàm gốc, và `@cache` tự viết có giới hạn kích thước (LRU), kèm test (câu 5 đề P1; checklist P1.3). **Hiểu:** Decorator chạy lúc nào: lúc import hay lúc gọi? Vì sao `@retry(3, 0.1)` cần ba tầng hàm còn `@retry` không tham số chỉ cần hai? Strategy pattern rút gọn còn gì khi hàm là object (FP ch.10)?
- `py-type-hints` — **Làm:** Thêm type hint cho một module 200 dòng, chạy `mypy --strict` về 0 lỗi; viết một hàm generic với `TypeVar` có bound. **Hiểu:** Type hint có ảnh hưởng gì lúc chạy không? Vì sao `list[int]` không phải kiểu con của `list[float]` (bất biến) còn `Sequence[int]` thì là kiểu con của `Sequence[float]` (hiệp biến)?

**Tầng C — Thành ngữ hướng đối tượng** (FP ch.11–16)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `py-pythonic-object` | Pythonic object: repr/format, hashable, slicing, nạp chồng toán tử | ★★★ | FP ch.11, ch.12, ch.16 | `py-data-model`, `py-dict-set` |
| `py-protocols-abc` | Interface: protocol, ABC, kế thừa và MRO | ★★★ | FP ch.13, ch.14 | `py-pythonic-object`, `py-type-hints` |

- `py-pythonic-object` — **Làm:** Mở rộng `Vector` thành n chiều: `__format__`, `__hash__` bằng reduce XOR, slicing trả về `Vector`, `__matmul__`, toán tử ngược và tại chỗ; `NotImplemented` đúng chỗ. **Hiểu:** Khi `a + b` mà `a.__add__` trả `NotImplemented` thì Python làm gì tiếp? Vì sao `__iadd__` của list khác `+` (thử với tuple)?
- `py-protocols-abc` — **Làm:** Một interface bằng `typing.Protocol` với hai cài đặt, kiểm bằng mypy (checklist P1.4); một ví dụ đa kế thừa in `__mro__` và giải thích thứ tự `super()`. **Hiểu:** Duck typing, goose typing (ABC) và static duck typing (Protocol) khác nhau ở thời điểm kiểm tra nào? Vì sao `super()` trong đa kế thừa không gọi lớp cha "trực tiếp" mà gọi lớp kế tiếp trong MRO (C3)?

**Tầng D — Luồng điều khiển và đồng thời** (FP ch.17–21)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `py-iterators-generators` | Iterator, generator và yield from | ★★★ | FP ch.17 | `py-sequences`, `py-functions-scope` |
| `py-context-managers` | Context manager, contextlib và khối else/match | ★★★ | FP ch.18 | `py-iterators-generators`, `py-decorators` |
| `py-concurrency-models` | Mô hình đồng thời: thread, process, GIL, executor | ★★★ | FP ch.19, ch.20 | `py-iterators-generators` |
| `py-asyncio` | asyncio: coroutine, event loop, TaskGroup, giới hạn đồng thời | ★★★ | FP ch.21; Python docs asyncio (Coroutines and Tasks, Synchronization Primitives) | `py-concurrency-models`, `py-context-managers` |

- `py-iterators-generators` — **Làm:** Generator đọc file rất lớn trả từng lô k dòng, xử lý đúng lô cuối, không đọc toàn bộ vào bộ nhớ (đo bằng `tracemalloc`); viết lại bằng class có `__iter__`/`__next__` (câu 3 đề P1; checklist P1.5). **Hiểu:** Iterable khác iterator ở đâu, và vì sao iterator chỉ duyệt được một lần? `yield from` làm thêm gì ngoài vòng `for ... yield` (chuyển tiếp `send`, `throw`, giá trị `return`)?
- `py-context-managers` — **Làm:** Context manager đo thời gian dạng class và dạng `@contextmanager`; một test chứng minh `__exit__` trả `True` nuốt exception (câu 5 đề P1, mức L3). **Hiểu:** Vì sao `@contextmanager` phải bọc `yield` trong `try/finally`? `ExitStack` giải quyết bài toán gì mà `with` lồng nhau không giải được?
- `py-concurrency-models` — **Làm:** Đo một tác vụ CPU-bound và một tác vụ I/O-bound với tuần tự, `ThreadPoolExecutor`, `ProcessPoolExecutor`; bảng kết quả và giải thích (câu 4 đề P1; checklist P1.6). **Hiểu:** GIL chặn cái gì và không chặn cái gì (I/O, hàm C nhả GIL như NumPy)? Vì sao thread có GIL vẫn có race condition với `x += 1`?
- `py-asyncio` — **Làm:** Chạy 100 tác vụ giả lập (`asyncio.sleep`) với tối đa 10 tác vụ cùng lúc bằng `Semaphore` trong `TaskGroup`; đo tổng thời gian khớp dự đoán (câu 4 đề P1, mức L3). **Hiểu:** Vì sao một lời gọi `time.sleep` trong coroutine làm đứng cả event loop? Cancel một task thì exception nào được ném vào đâu, và `TaskGroup` xử lý lỗi của một task con thế nào?

**Tầng E — Hiệu năng, đóng gói và công cụ** (NumPy, Packaging Guide, pytest)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `py-numpy-vectorization` | NumPy: bố cục bộ nhớ, view, broadcasting, vector hoá | ★★★ | Rougier, From Python to Numpy (Anatomy of an array, Code vectorization); NumPy docs Broadcasting | `py-sequences` |
| `py-packaging` | Import system, môi trường ảo và đóng gói | ★★ | Python Packaging User Guide (Packaging Python Projects); Python docs The import system | `py-functions-scope` |
| `py-testing-profiling` | pytest, đo hiệu năng và gỡ lỗi | ★★ | Tài liệu pytest; Python docs cProfile, timeit, pdb; Missing Semester 2026 (Debugging and Profiling) | `py-decorators` |

- `py-numpy-vectorization` — **Làm:** Ma trận khoảng cách Euclid giữa X (n×d) và Y (m×d) không dùng vòng for: bản broadcasting và bản khai triển $\lVert x\rVert^2 + \lVert y\rVert^2 - 2x^\top y$; đo bộ nhớ đỉnh hai bản (câu 6 đề P1). **Hiểu:** Vì sao NumPy nhanh hơn vòng lặp Python (kiểu đồng nhất, bộ nhớ liền, vòng lặp C, SIMD)? Khi nào phép cắt trả view và khi nào trả bản sao; stride là gì?
- `py-packaging` — **Làm:** Một package bố cục `src/` có `pyproject.toml`, cài bằng `pip install -e .` trong venv và chạy được bằng `python -m` (câu 7 đề P1; checklist P1.7). **Hiểu:** Vì sao `python src/app/main.py` lỗi import còn `python -m app.main` thì không (`sys.path[0]` là gì trong hai trường hợp)? Bố cục `src/` ngăn lỗi gì khi chạy test?
- `py-testing-profiling` — **Làm:** Bộ test pytest có fixture và `parametrize` cho mọi bài cài đặt của P1; một lần dùng `cProfile` tìm điểm nóng và tăng tốc ≥ 5 lần, có số đo trước/sau. **Hiểu:** Vì sao `timeit` tắt GC và chạy nhiều lần? Profiler tất định (cProfile) và profiler lấy mẫu (py-spy) sai lệch theo hai hướng nào?

**Chiều sâu — Chiều sâu: bên trong CPython** (7 chủ đề)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `py-descriptors` | Thuộc tính động, property và descriptor | ★★★★ | FP ch.22, ch.23; Python docs Descriptor Guide | `py-protocols-abc` |
| `py-metaprogramming` | Metaprogramming lớp: class decorator, __init_subclass__, metaclass | ★★★★ | FP ch.24 | `py-descriptors` |
| `py-cpython-vm` | CPython: compiler, bytecode và vòng lặp thông dịch | ★★★★ | Python behind the scenes #1–#5 (tenthousandmeters.com); CPython InternalDocs: compiler.md, interpreter.md | `py-functions-scope`, `py-iterators-generators` |
| `py-object-memory` | Object system, bộ nhớ và garbage collector của CPython | ★★★★ | Python behind the scenes #6–#10; CPython InternalDocs: garbage_collector.md | `py-references`, `py-cpython-vm` |
| `py-gil-free-threading` | GIL và free-threading | ★★★★ | Python behind the scenes #13; Python docs Python support for free threading; PEP 703 | `py-concurrency-models`, `py-object-memory` |
| `py-async-internals` | Bên trong async/await | ★★★★ | Python behind the scenes #12; FP extra: Classic Coroutines; CPython InternalDocs: asyncio.md, generators.md | `py-asyncio`, `py-cpython-vm` |
| `py-native-extensions` | Mở rộng bằng C: C API, Cython, ctypes | ★★★★ | Python docs Extending and Embedding the Python Interpreter; Python docs ctypes | `py-object-memory`, `py-numpy-vectorization` |

- `py-descriptors` — **Làm:** Tự cài lại `property`, `staticmethod`, `classmethod` bằng descriptor thuần Python và chạy bộ test so với bản gốc. **Hiểu:** Thứ tự tra thuộc tính của `obj.x` là gì (data descriptor > `__dict__` instance > non-data descriptor > `__getattr__`)? Vì sao hàm thường lại thành bound method khi truy cập qua instance?
- `py-metaprogramming` — **Làm:** Viết một ORM tí hon: khai báo field bằng descriptor, kiểm tra kiểu bằng `__init_subclass__`, sinh `__repr__`; rồi viết lại bằng metaclass và so sánh độ phức tạp. **Hiểu:** Code nào chạy lúc import và theo thứ tự nào (thân class, `__set_name__`, `__init_subclass__`, class decorator, metaclass `__new__`)? Khi nào thật sự cần metaclass?
- `py-cpython-vm` — **Làm:** Dùng `dis` giải thích bytecode của ba ví dụ ở tầng A–B (`t[1] += [3]`, closure, generator); build CPython từ mã nguồn và thêm một dòng in trong một opcode. **Hiểu:** Vì sao biến cục bộ nhanh hơn biến toàn cục (`LOAD_FAST` vs `LOAD_GLOBAL`)? Specializing adaptive interpreter (3.11+) tăng tốc bằng cách nào?
- `py-object-memory` — **Làm:** Đo kích thước object bằng `sys.getsizeof` và `tracemalloc` cho int, str, dict, class có/không `__slots__`; vẽ lại thuật toán phát hiện vòng của GC trên một ví dụ 3 object. **Hiểu:** Vì sao `int` nhỏ được cache còn `int` lớn thì không, và vì sao không được dùng `is` để so sánh số? GC thế hệ dựa trên giả thuyết nào?
- `py-gil-free-threading` — **Làm:** Chạy cùng benchmark CPU-bound nhiều thread trên bản build thường và bản free-threaded (`python3.15t`); bảng tốc độ và giải thích. **Hiểu:** Gỡ GIL đòi đổi những gì ở đếm tham chiếu (biased reference counting) và ở dict/list? Vì sao code đúng nhờ GIL có thể sai khi chạy free-threaded?
- `py-async-internals` — **Làm:** Tự viết một event loop tí hon (≤ 150 dòng) dựa trên generator và `selectors`, chạy được một echo server nhiều kết nối. **Hiểu:** Coroutine native khác generator ở đâu, và `await` quy về cơ chế nào của generator? Future/Task nối callback của event loop với coroutine thế nào?
- `py-native-extensions` — **Làm:** Viết cùng một hàm nóng bằng Python thuần, NumPy và một extension C (hoặc Cython); đo tốc độ và kiểm tra rò tham chiếu bằng `sys.getrefcount`. **Hiểu:** Vì sao extension C phải tự `Py_INCREF`/`Py_DECREF` và lỗi nào xảy ra nếu quên? Khi nào nhả GIL trong code C là an toàn?

### P2 · Kỹ nghệ phần mềm

**Tầng A — Nền: Git và kiểm thử** (Pro Git, SWE@Google ch.11–14)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `se-git` | Git: mô hình commit, nhánh, rebase và pull request | ★★ | Pro Git ch.2, 3, 5; Missing Semester 2026 (Version Control and Git) | — |
| `se-testing` | Kiểm thử: unit, integration, test double, coverage | ★★ | SWE@Google ch.11–14; tài liệu pytest | `P1·py-testing-profiling` |

- `se-git` — **Làm:** Repo của mini project có lịch sử sạch: commit nhỏ, message rõ, mỗi tính năng một nhánh và một pull request (mục 4 checklist P2); một lần `git rebase -i` dọn lịch sử và một lần giải xung đột merge. **Hiểu:** Commit là snapshot hay diff? Vì sao rebase một nhánh đã push là nguy hiểm, và `merge` khác `rebase` ở đồ thị commit thế nào?
- `se-testing` — **Làm:** Bộ test chia unit/integration (integration chạy với PostgreSQL thật trong container), coverage ≥ 70% (mục 3 checklist P2). **Hiểu:** Vì sao SWE@Google ưu tiên fake hơn mock, và test kiểm "trạng thái" hơn test kiểm "tương tác"? Coverage 100% vẫn bỏ sót loại lỗi nào?

**Tầng B — Kiến trúc: Cosmic Python phần I** (Cosmic Python ch.1–7)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `se-domain-repository` | Domain model và repository pattern | ★★★ | Cosmic Python ch.1–2 | `se-testing`, `P4·db-schema-design` |
| `se-service-layer-tdd` | Coupling và abstraction, service layer, TDD hai số | ★★★ | Cosmic Python ch.3–5 | `se-domain-repository` |
| `se-uow-aggregates` | Unit of Work và aggregate | ★★★ | Cosmic Python ch.6–7 | `se-service-layer-tdd` |

- `se-domain-repository` — **Làm:** Domain model và repository (SQLAlchemy + bản fake trong bộ nhớ) cho app chi tiêu, schema lấy từ P4 (checklist P2.1); domain model không import gì từ tầng hạ tầng. **Hiểu:** Dependency inversion ở đây đảo chiều phụ thuộc nào? Vì sao repository giúp test nhanh, và cái giá của nó là gì (thêm một lớp ánh xạ)?
- `se-service-layer-tdd` — **Làm:** Service layer có unit test viết theo TDD, dùng fake repository; coverage ≥ 70% (checklist P2.2). **Hiểu:** "TDD số cao" và "số thấp" là gì: khi nào test ở tầng service, khi nào xuống tầng domain? Vì sao test chạm vào chi tiết cài đặt làm refactor khó?
- `se-uow-aggregates` — **Làm:** Unit of Work bao một transaction khi tạo giao dịch và cập nhật ngân sách; test cho thấy lỗi giữa chừng không để lại dữ liệu nửa vời (checklist P2.3). **Hiểu:** Ranh giới aggregate quyết định điều gì về tính nhất quán và về khoá? Liên hệ với mức isolation ở P4: hai request đồng thời cập nhật cùng ngân sách thì sao?

**Tầng C — Đưa vào vận hành** (FastAPI, Alembic, Docker, CI)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `se-api-design` | REST API: validate, mã lỗi HTTP, thiết kế endpoint | ★★ | Tài liệu FastAPI (Tutorial, Handling Errors); Cosmic Python ch.4 | `se-uow-aggregates` |
| `se-config-migrations-logging` | Cấu hình qua môi trường, migration, logging có cấu trúc | ★★ | The Twelve-Factor App (III Config, XI Logs); tài liệu Alembic; Python docs logging | `se-api-design` |
| `se-docker-ci` | Docker Compose, CI, README có sơ đồ kiến trúc | ★★ | Tài liệu Docker Compose; tài liệu GitHub Actions; Missing Semester 2026 (Packaging and Shipping Code) | `se-config-migrations-logging`, `P3·os-containers` |
| `se-software-design` | Thiết kế module: module sâu, che giấu thông tin, độ phức tạp | ★★★ | Ousterhout, A Philosophy of Software Design 2e | `se-uow-aggregates` |
| `se-capstone` | Mini project: chấm theo checklist 10 mục | ★★★ | Đề P2 (bộ đề kiểm tra năng lực) | `se-docker-ci`, `se-software-design`, `se-git` |

- `se-api-design` — **Làm:** Endpoint CRUD giao dịch, lọc theo tháng, thống kê theo danh mục; lỗi trả đúng 400/404/422, có test cho từng mã (mục 2 checklist P2; checklist P2.4). **Hiểu:** Khác nhau giữa 400 và 422, giữa PUT và PATCH, và vì sao PUT phải idempotent? Validate ở biên API khác validate trong domain thế nào?
- `se-config-migrations-logging` — **Làm:** Cấu hình chỉ qua biến môi trường, không secret trong repo; migration Alembic tạo được schema từ đầu; log JSON có request id (mục 6–8 checklist P2). **Hiểu:** Vì sao migration phải chạy được cả lên lẫn xuống, và đổi tên một cột trên bảng đang chạy cần mấy bước? Log có cấu trúc giúp gì so với log dạng câu?
- `se-docker-ci` — **Làm:** Clone về máy sạch, `docker compose up` chạy được; CI chạy lint và test trên mỗi pull request; README có cách chạy và sơ đồ kiến trúc (mục 5, 9, 10 checklist P2; checklist P2.5). **Hiểu:** Vì sao container app phải chờ database "sẵn sàng" chứ không chỉ "đã khởi động" (healthcheck)? CI bắt được loại lỗi nào mà chạy test trên máy mình không bắt?
- `se-software-design` — **Làm:** Một pull request refactor 2 module của mini project, mô tả vì sao module mới "sâu" hơn (giao diện nhỏ hơn so với chức năng che giấu) (checklist P2.6). **Hiểu:** Ousterhout nói gì về "classitis" và vì sao nó trái với lời khuyên "hàm ngắn"? Chỉ ra một chỗ rò rỉ thông tin (information leakage) giữa hai module trong code của bạn.
- `se-capstone` — **Làm:** Claude review repo theo checklist 10 mục, đạt ≥ 7/10 (L2), ≥ 9/10 là L3; trả lời câu vấn đáp: chỉ ra một chỗ dùng dependency injection và vì sao nó làm test dễ hơn (checklist P2.7). **Hiểu:** Nếu phải đổi PostgreSQL sang SQLite (hoặc CSV, phụ lục C của Cosmic Python), những file nào phải sửa? Câu trả lời đo độ tách lớp thật của repo.

**Chiều sâu — Chiều sâu** (6 chủ đề)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `se-event-driven` | Sự kiện, message bus và command | ★★★★ | Cosmic Python ch.8–11 | `se-capstone` |
| `se-cqrs-di` | CQRS và dependency injection có bootstrap | ★★★★ | Cosmic Python ch.12–13 | `se-event-driven` |
| `se-property-testing` | Kiểm thử dựa trên tính chất (property-based testing) | ★★★★ | Tài liệu Hypothesis | `se-testing` |
| `se-git-internals` | Git bên trong: object, ref, packfile | ★★★★ | Pro Git ch.10 | `se-git` |
| `se-engineering-at-scale` | Code review, deprecation và thay đổi quy mô lớn | ★★★ | SWE@Google ch.9, 15, 22 | `se-capstone` |
| `se-observability` | Quan sát hệ thống: log, metric, trace | ★★★ | Tài liệu OpenTelemetry (Concepts, Python); SWE@Google ch.23–24 | `se-docker-ci` |

- `se-event-driven` — **Làm:** Thêm vào mini project: vượt ngân sách thì phát sự kiện, handler gửi cảnh báo qua message bus; một sự kiện ngoài (Redis pub/sub) tích hợp với dịch vụ thứ hai. **Hiểu:** Command khác event ở đâu về xử lý lỗi (command thất bại thì báo, event thất bại thì sao)? Kiến trúc hướng sự kiện đổi tính nhất quán tức thời lấy gì?
- `se-cqrs-di` — **Làm:** Tách đường đọc thống kê thành view model đọc thẳng SQL; gom việc khởi tạo phụ thuộc vào một `bootstrap`; test thay mọi phụ thuộc bằng fake. **Hiểu:** Vì sao đường đọc không cần đi qua domain model? DI thủ công với bootstrap khác DI framework ở đâu, và khi nào framework đáng giá?
- `se-property-testing` — **Làm:** Viết test Hypothesis cho logic thống kê và một stateful test (`RuleBasedStateMachine`) cho repository; ghi lại ít nhất một lỗi thật mà Hypothesis tìm ra. **Hiểu:** Shrinking là gì và vì sao nó làm phản ví dụ dễ đọc? Viết được tính chất nào cho một hàm mà mình không biết đáp án đúng (oracle, round-trip, bất biến)?
- `se-git-internals` — **Làm:** Tạo một commit chỉ bằng lệnh plumbing (`hash-object`, `update-index`, `write-tree`, `commit-tree`, `update-ref`); viết script Python đọc và giải nén một object trong `.git/objects`. **Hiểu:** Vì sao đổi một byte trong commit cũ làm đổi hash của mọi commit sau nó? Branch thật ra là gì trên đĩa?
- `se-engineering-at-scale` — **Làm:** Review một pull request thật của dự án mã nguồn mở (hoặc của bạn bè) theo hướng dẫn ch.9; viết kế hoạch deprecation cho một endpoint của mini project. **Hiểu:** Định luật Hyrum nói gì, và nó làm deprecation khó ở đâu? Code review ở Google nhằm mục tiêu chính nào ngoài bắt lỗi?
- `se-observability` — **Làm:** Gắn OpenTelemetry vào mini project; một trace đi qua API → service → database hiện trên Jaeger chạy trong Docker Compose. **Hiểu:** Ba tín hiệu log, metric, trace trả lời ba câu hỏi khác nhau nào khi có sự cố? Lấy mẫu trace (sampling) đánh đổi cái gì?

### P3 · Hệ điều hành và mạng

**Tầng A — Ảo hoá CPU** (OSTEP ch.4–10)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `os-processes` | Process, process API và limited direct execution | ★★ | OSTEP ch.4–6 | — |
| `os-scheduling` | Lập lịch CPU: FIFO, SJF, RR, MLFQ, lottery, đa CPU | ★★ | OSTEP ch.7–10 | `os-processes` |

- `os-processes` — **Làm:** Chương trình C dùng `fork`/`exec`/`wait` và chuyển hướng output như shell; giải thích từng dòng output (checklist P3.1); làm homework mô phỏng `process-run.py` ch.4. **Hiểu:** Vì sao `fork` rồi `exec` tách đôi lại là thiết kế tốt (shell chen chuyển hướng vào giữa)? Hệ điều hành lấy lại CPU từ một process vòng lặp vô hạn bằng cách nào (timer interrupt, trap)?
- `os-scheduling` — **Làm:** Làm homework `scheduler.py` và `mlfq.py`; dựng một workload mà MLFQ không có priority boost làm đói một job, rồi sửa bằng boost. **Hiểu:** Vì sao không thể vừa tối ưu turnaround time vừa tối ưu response time? MLFQ "học" độ dài job mà không biết trước bằng cách nào, và bị lừa thế nào?

**Tầng B — Ảo hoá bộ nhớ** (OSTEP ch.13–23)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `os-address-translation` | Không gian địa chỉ, dịch địa chỉ, segmentation, quản lý vùng trống | ★★ | OSTEP ch.13–17 | `os-processes` |
| `os-paging-tlb` | Phân trang, TLB và bảng trang nhiều cấp | ★★★ | OSTEP ch.18–20 | `os-address-translation` |
| `os-swapping-vm` | Swap, chính sách thay trang, hệ thống VM hoàn chỉnh | ★★★ | OSTEP ch.21–23 | `os-paging-tlb` |

- `os-address-translation` — **Làm:** Làm homework `relocation.py` và `segmentation.py`; chạy một chương trình C có lỗi bộ nhớ dưới `valgrind` và giải thích từng cảnh báo (ch.14). **Hiểu:** Vì sao mỗi process thấy địa chỉ giống nhau mà không đè lên nhau? Phân mảnh ngoài sinh ra từ đâu, và phân trang loại bỏ nó bằng cái giá nào?
- `os-paging-tlb` — **Làm:** Làm homework `paging-linear-translate.py` và `paging-multilevel-translate.py`; viết chương trình đo TLB (bài tập ch.19) và vẽ thời gian truy cập theo số trang. **Hiểu:** Tính kích thước bảng trang tuyến tính cho không gian 48 bit, trang 4 KB, mục 8 byte: vì sao phải nhiều cấp? Vì sao duyệt mảng 2 chiều theo cột chậm hơn theo hàng?
- `os-swapping-vm` — **Làm:** Đọc file lớn hơn RAM bằng `numpy.memmap` và bằng đọc theo chunk; đo page fault bằng `/usr/bin/time -v` (checklist P3.2; câu 3 đề P3). **Hiểu:** Vì sao đọc dataset 20 GB trên máy 12 GB RAM có thể chạy (mmap, chunk) hoặc bị thrashing (câu 3 đề P3, mức L3)? LRU xấp xỉ bằng clock thế nào, và vì sao copy-on-write làm `fork` rẻ?

**Tầng C — Đồng thời** (OSTEP ch.26–33)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `os-threads-locks` | Thread, lock và cấu trúc dữ liệu có khoá | ★★★ | OSTEP ch.26–29 | `os-processes` |
| `os-condvars-semaphores` | Condition variable, semaphore và producer–consumer | ★★★ | OSTEP ch.30–31 | `os-threads-locks` |
| `os-concurrency-bugs` | Lỗi đồng thời, deadlock và mô hình hướng sự kiện | ★★★ | OSTEP ch.32–33 | `os-condvars-semaphores` |

- `os-threads-locks` — **Làm:** Tái hiện race condition với hai thread tăng một bộ đếm 10⁶ lần, sửa bằng mutex; so tốc độ bộ đếm một khoá với bộ đếm xấp xỉ (sloppy counter) theo số thread (câu 2 đề P3). **Hiểu:** Process khác thread ở bộ nhớ dùng chung và chi phí chuyển ngữ cảnh thế nào (câu 2 đề P3)? Spin lock dựng bằng test-and-set có công bằng không; khi nào spin tốt hơn ngủ?
- `os-condvars-semaphores` — **Làm:** Cài producer–consumer có bộ đệm giới hạn bằng condition variable và bằng semaphore, nhiều producer và consumer, kiểm bằng test đếm phần tử (checklist P3.3). **Hiểu:** Vì sao phải kiểm điều kiện trong vòng `while` chứ không phải `if` (Mesa semantics)? Vì sao bản một condition variable cho cả hai phía có thể kẹt?
- `os-concurrency-bugs` — **Làm:** Tạo một deadlock bằng hai khoá lấy ngược thứ tự, quan sát bằng `gdb`/`py-spy dump`, rồi sửa bằng thứ tự khoá toàn cục (checklist P3.3); giải LeetCode The Dining Philosophers. **Hiểu:** Nêu 4 điều kiện Coffman và cách phá từng điều kiện (câu 2 đề P3, mức L3). Server hướng sự kiện tránh được lỗi nào của thread và gặp vấn đề gì khi có I/O chặn?

**Tầng D — Mạng** (Kurose ch.1–3, 8; HPBN)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `net-internet-architecture` | Kiến trúc Internet: phân tầng, chuyển mạch gói, độ trễ | ★★ | Kurose ch.1; HPBN ch.1 | — |
| `net-application-layer` | Tầng ứng dụng: HTTP/1.1, HTTP/2, HTTP/3, DNS, CDN | ★★ | Kurose ch.2; HPBN ch.9–12 | `net-internet-architecture` |
| `net-transport` | Tầng giao vận: UDP, TCP tin cậy, flow control, congestion control, QUIC | ★★★ | Kurose ch.3; HPBN ch.2–3 | `net-internet-architecture` |
| `net-sockets` | Lập trình socket | ★★ | Beej's Guide to Network Programming; Python docs socket, selectors | `net-transport`, `os-threads-locks` |
| `net-tls` | TLS 1.3: trao đổi khoá, chứng chỉ, chuỗi tin cậy | ★★★ | Kurose ch.8 (phần TLS); HPBN ch.4 | `net-transport` |

- `net-internet-architecture` — **Làm:** Dùng `traceroute` và `ping` tới ba máy chủ ở ba châu lục; tách độ trễ thành lan truyền, truyền, xếp hàng và đối chiếu với khoảng cách địa lý. **Hiểu:** Vì sao băng thông tăng mà trang web không nhanh hơn tương ứng (độ trễ là giới hạn)? Mỗi tầng thêm header gì và vì sao phân tầng giúp thay thế công nghệ?
- `net-application-layer` — **Làm:** Dùng `dig +trace` và `curl -v --http2` theo dõi một request thật, giải thích từng dòng (checklist P3.4). **Hiểu:** HTTP/2 khác HTTP/1.1 ở đâu (đa luồng trên một kết nối, nén header) và vì sao vẫn còn head-of-line blocking ở tầng TCP? Cache DNS nằm ở những tầng nào?
- `net-transport` — **Làm:** Bắt gói bắt tay ba bước và đóng kết nối của TCP bằng Wireshark hoặc `tcpdump`, chú thích từng cờ và số thứ tự (checklist P3.5; câu 4 đề P3). **Hiểu:** Phân biệt flow control (bảo vệ bên nhận) và congestion control (bảo vệ mạng) (câu 4 đề P3). Vì sao QUIC xây trên UDP (câu 4, mức L3)? Slow start ảnh hưởng thế nào đến một request ngắn?
- `net-sockets` — **Làm:** Viết một HTTP/1.1 server tối giản bằng socket (C++ hoặc Python) phục vụ file tĩnh cho nhiều client: một bản thread-per-connection, một bản `select`/`epoll`; đo bằng `wrk` hoặc `ab`. **Hiểu:** Vì sao `recv` có thể trả về ít byte hơn đã gửi (TCP là luồng byte, không có ranh giới thông điệp)? Backlog của `listen` và trạng thái TIME_WAIT là gì?
- `net-tls` — **Làm:** Dùng `openssl s_client` xem chuỗi chứng chỉ và bộ mã của một trang; mô tả đầy đủ chuyện xảy ra khi gõ https://example.com và nhấn Enter (câu 1 đề P3, ω = 2, mức L3; checklist P3.6). **Hiểu:** Trao đổi khoá Diffie–Hellman cho bí mật chung mà không truyền bí mật đó thế nào, và forward secrecy nghĩa là gì? TLS 1.3 bớt được một vòng bắt tay so với 1.2 nhờ đâu?

**Tầng E — Linux và container** (TLCL, namespaces, cgroups)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `os-linux-shell` | Dòng lệnh Linux: process, tín hiệu, quyền, pipe | ★★ | The Linux Command Line (phần 1–2); Missing Semester 2026 (Shell, Command-line Environment) | `os-processes` |
| `os-containers` | Container: namespaces, cgroups, image theo lớp | ★★★ | man namespaces(7), cgroups(7); tài liệu Docker (Multi-stage builds) | `os-linux-shell`, `os-address-translation` |

- `os-linux-shell` — **Làm:** Lệnh tìm và dừng tiến trình chiếm cổng 8000, tìm 10 file lớn nhất trong một thư mục, giải thích `chmod 640` (câu 5 đề P3); một script shell xử lý log bằng pipe. **Hiểu:** `kill` và `kill -9` khác nhau thế nào (SIGTERM bắt được, SIGKILL thì không) (câu 5, mức L3)? Vì sao process có thể thành zombie?
- `os-containers` — **Làm:** Dockerfile multi-stage cho một app Python, image dưới 200 MB (checklist P3.7); dùng `unshare` tạo một namespace PID và mount riêng bằng tay. **Hiểu:** Container khác máy ảo ở đâu (chung nhân) (câu 6 đề P3)? Vì sao đổi thứ tự lệnh trong Dockerfile làm hỏng cache lớp? Namespaces cô lập cái "thấy", cgroups giới hạn cái "dùng" (câu 6, mức L3).

**Chiều sâu — Chiều sâu** (8 chủ đề)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `os-persistence` | Lưu trữ bền: thiết bị, hệ thống file, journaling, SSD | ★★★ | OSTEP ch.36–45 | `os-swapping-vm` |
| `os-memory-hierarchy` | Phân cấp bộ nhớ: cache CPU, locality, false sharing | ★★★★ | Drepper, What Every Programmer Should Know About Memory (2007); Bryant & O'Hallaron, CS:APP ch.6 (trả phí) | `os-paging-tlb`, `os-threads-locks` |
| `os-xv6-kernel` | xv6 (1): system call và trap | ★★★★ | MIT 6.1810 Fall 2025: lab util, syscall, traps; xv6 book rev5 | `os-processes`, `os-linux-shell` |
| `os-xv6-vm` | xv6 (2): bảng trang, copy-on-write, mmap | ★★★★ | MIT 6.1810 Fall 2025: lab pgtbl, cow, mmap; xv6 book rev5 | `os-xv6-kernel`, `os-swapping-vm` |
| `os-xv6-concurrency-fs` | xv6 (3): khoá trong nhân, hệ thống file, driver mạng | ★★★★ | MIT 6.1810 Fall 2025: lab lock, fs, net; xv6 book rev5 | `os-xv6-kernel`, `os-concurrency-bugs` |
| `net-cs144-tcp` | CS144 (1): tự cài TCP | ★★★★ | Stanford CS144 Fall 2026: checkpoint 0–4 | `net-transport`, `net-sockets` |
| `net-cs144-ip` | CS144 (2): giao diện mạng, ARP và router IP | ★★★★ | Stanford CS144 Fall 2026: checkpoint 5–7; Kurose ch.4–6 | `net-cs144-tcp` |
| `os-security` | Bảo mật hệ điều hành: xác thực, kiểm soát truy cập, mật mã | ★★★ | OSTEP ch.53–57 | `os-linux-shell`, `net-tls` |

- `os-persistence` — **Làm:** Đo chi phí `fsync` trên SSD của máy; viết chương trình ghi file "an toàn khi mất điện" (ghi file tạm, `fsync`, `rename`, `fsync` thư mục) và giải thích từng bước. **Hiểu:** Journaling ghi gì trước và vì sao thứ tự đó đảm bảo nhất quán sau crash? Liên hệ trực tiếp với WAL của cơ sở dữ liệu (P4 `db-logging-recovery`).
- `os-memory-hierarchy` — **Làm:** Ba thí nghiệm: duyệt mảng theo hàng/cột, nhân ma trận chia khối (blocking), và false sharing giữa hai thread (sửa bằng padding); bảng thời gian kèm giải thích. **Hiểu:** Vì sao hai thread ghi hai biến khác nhau vẫn làm chậm nhau? Liên hệ với lý do NumPy nhanh và lý do column store hợp với truy vấn phân tích.
- `os-xv6-kernel` — **Làm:** Hoàn thành lab util, syscall và traps, `make grade` đạt toàn bộ test. **Hiểu:** Đi theo một lời gọi `write` từ user space vào nhân và trở ra: thanh ghi nào được lưu, ở đâu, và vì sao?
- `os-xv6-vm` — **Làm:** Hoàn thành lab pgtbl, cow và mmap, `make grade` đạt toàn bộ test. **Hiểu:** Copy-on-write fork cần đếm tham chiếu trang vật lý ở đâu, và lỗi nào xảy ra nếu đếm sai?
- `os-xv6-concurrency-fs` — **Làm:** Hoàn thành lab lock, fs và net, `make grade` đạt toàn bộ test; ghi lại số tranh chấp khoá trước và sau khi sửa ở lab lock. **Hiểu:** Vì sao nhân phải tắt ngắt khi giữ spinlock? Log của hệ thống file xv6 đảm bảo nguyên tử cho một thao tác ghi nhiều block thế nào?
- `net-cs144-tcp` — **Làm:** Hoàn thành checkpoint 0–3 (byte stream, ghép đoạn, TCP receiver, TCP sender), qua toàn bộ test; checkpoint 4 đo mạng thật. **Hiểu:** Vì sao bên nhận phải chịu được đoạn đến trùng lặp, chồng lấn và sai thứ tự? Bộ định thời truyền lại tính RTO và lùi theo cấp số nhân thế nào?
- `net-cs144-ip` — **Làm:** Hoàn thành checkpoint 5–7 (network interface với ARP, router khớp tiền tố dài nhất, nối thành một Internet nhỏ), qua toàn bộ test. **Hiểu:** Vì sao router dùng khớp tiền tố dài nhất? Một gói đi từ máy bạn tới example.com đổi những header nào ở mỗi chặng và giữ nguyên những gì?
- `os-security` — **Làm:** Cấu hình một user không quyền root chạy dịch vụ, giới hạn bằng quyền file và capability; giải thích vì sao container chạy root vẫn là rủi ro. **Hiểu:** Nguyên tắc đặc quyền tối thiểu áp dụng vào Docker và CI thế nào? Vì sao lưu mật khẩu phải dùng hàm băm chậm có salt?

### P4 · Cơ sở dữ liệu và SQL

**Tầng A — Mô hình quan hệ và SQL** (15-445 #01–#02)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `db-relational-model` | Mô hình quan hệ, đại số quan hệ, khoá và NULL | ★★ | 15-445 #01 Relational Model & Algebra | — |
| `db-modern-sql` | SQL hiện đại: join, aggregate, subquery, CTE, window function | ★★★ | 15-445 #02 Modern SQL, HW1; tài liệu PostgreSQL (Window Functions); pgexercises.com | `db-relational-model` |
| `db-schema-design` | Thiết kế schema: phụ thuộc hàm, chuẩn hoá 1NF–3NF/BCNF, phi chuẩn hoá | ★★★ | Silberschatz, Korth, Sudarshan, Database System Concepts (chương thiết kế quan hệ, ◐); 15-445 #01 | `db-relational-model` |

- `db-relational-model` — **Làm:** Viết lại 5 truy vấn SQL thành biểu thức đại số quan hệ và ngược lại; một bảng chân trị logic ba giá trị cho `AND`, `OR`, `NOT` với NULL. **Hiểu:** Vì sao `WHERE x = NULL` không bao giờ đúng? Đại số quan hệ dùng tập hợp còn SQL dùng bag (multiset): khác biệt này lộ ra ở đâu?
- `db-modern-sql` — **Làm:** Câu SQL 1–4 đề P4 khớp output trên dữ liệu mẫu (checklist P4.1): top 3 user mỗi thành phố, doanh thu lũy kế và trung bình trượt 7 ngày, tỉ lệ có đơn thứ hai trong 30 ngày, user chưa đặt đơn bằng 3 cách; làm hết các mục của pgexercises. **Hiểu:** Vì sao `NOT IN` cho kết quả rỗng khi danh sách con có NULL (câu 4 đề P4)? `ROW_NUMBER`, `RANK`, `DENSE_RANK` khác nhau khi có giá trị bằng nhau, và đề "top 3" nên chọn cái nào?
- `db-schema-design` — **Làm:** Thiết kế schema 3NF cho ứng dụng quản lý chi tiêu (dùng lại ở P2), kèm danh sách phụ thuộc hàm và lý do từng bảng (checklist P4.6; câu 7 đề P4). **Hiểu:** Bất thường cập nhật nào xảy ra với bảng chưa chuẩn hoá? Khi nào nên phi chuẩn hoá, và star schema của kho dữ liệu khác mô hình OLTP ở đâu (câu 7, mức L3)?

**Tầng B — Lưu trữ** (15-445 #03–#06)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `db-storage` | Lưu trữ trên đĩa: page, heap file, slotted page, bản ghi | ★★★ | 15-445 #03 Database Storage I, #05 Database Storage II, HW2 | `db-modern-sql` |
| `db-buffer-pool` | Quản lý bộ nhớ: buffer pool, chính sách thay thế | ★★★ | 15-445 #04 Memory Management | `db-storage`, `P3·os-swapping-vm` |
| `db-storage-models` | Mô hình lưu trữ: row store, column store, nén | ★★★ | 15-445 #06 Storage Models & Compression | `db-storage` |

- `db-storage` — **Làm:** Dùng extension `pageinspect` của PostgreSQL xem header và line pointer của một heap page trước và sau `UPDATE`; giải thích vì sao bản ghi cũ vẫn còn đó. **Hiểu:** Slotted page giải quyết vấn đề gì khi bản ghi có độ dài thay đổi? Lưu trữ kiểu log-structured đổi chi phí đọc lấy chi phí ghi thế nào?
- `db-buffer-pool` — **Làm:** Mô phỏng LRU, clock và LRU-K trên một trace truy cập có quét tuần tự lớn; bảng tỉ lệ hit cho thấy hiện tượng sequential flooding. **Hiểu:** Vì sao hệ quản trị CSDL không muốn giao việc quản lý trang cho `mmap` của hệ điều hành? Một trang "bẩn" bị loại thì phải làm gì trước?
- `db-storage-models` — **Làm:** Cùng một bảng 10⁷ dòng trong PostgreSQL (row) và DuckDB hoặc Parquet (column): đo một truy vấn OLTP lấy một dòng và một truy vấn phân tích tổng một cột; giải thích vì sao kho dữ liệu dùng column store (checklist P4.2). **Hiểu:** Vì sao nén hiệu quả hơn nhiều trên column store? Mã hoá từ điển và run-length cho phép truy vấn chạy thẳng trên dữ liệu nén thế nào?

**Tầng C — Index** (15-445 #07–#09, Use The Index, Luke)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `db-hash-tables` | Bảng băm trong CSDL: băm tĩnh, extendible, linear hashing | ★★★ | 15-445 #07 Hash Tables | `db-storage` |
| `db-btree-index` | B+ tree, index kết hợp và bộ lọc | ★★★ | 15-445 #08–#09 Indexes & Filters, HW3; Use The Index, Luke: Anatomy of an Index, The Where Clause | `db-hash-tables` |
| `db-indexing-sql` | Index nhìn từ SQL: join, sắp xếp, phân trang, index-only scan | ★★★ | Use The Index, Luke: The Join Operation, Clustering Data, Sorting and Grouping, Partial Results, Execution Plans | `db-btree-index` |

- `db-hash-tables` — **Làm:** Cài extendible hashing trên các "page" cố định kích thước (Python), có test tách bucket và tăng độ sâu toàn cục. **Hiểu:** Vì sao bảng băm của CSDL phải tăng dần từng bucket thay vì rehash toàn bộ như dict của Python? Index băm không hỗ trợ được loại truy vấn nào?
- `db-btree-index` — **Làm:** Tạo index kết hợp `(a, b)` trên bảng 1 triệu dòng; `EXPLAIN ANALYZE` ba truy vấn: dùng được index, không dùng được, chỉ dùng một phần (checklist P4.3; câu 5 đề P4). **Hiểu:** Quy tắc tiền tố trái nhất đến từ thứ tự sắp xếp của khoá kết hợp thế nào (câu 5)? Khi nào index bị bỏ qua (hàm trên cột, độ chọn lọc thấp) và vì sao mỗi index làm ghi chậm đi (câu 5, mức L3)?
- `db-indexing-sql` — **Làm:** Tối ưu một truy vấn phân trang `OFFSET` lớn thành keyset pagination; một covering index biến truy vấn thành index-only scan; số đo trước/sau. **Hiểu:** Vì sao `OFFSET 100000` chậm dù có index? Clustering factor là gì và vì sao cùng một index có thể nhanh với bảng này, chậm với bảng khác?

**Tầng D — Thực thi và tối ưu truy vấn** (15-445 #11, #13–#17)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `db-sort-agg` | Sắp xếp ngoài và aggregate | ★★★ | 15-445 #11 Sorting & Aggregations Algorithms | `db-buffer-pool` |
| `db-joins` | Thuật toán join: nested loop, sort-merge, hash join | ★★★ | 15-445 #13 Joins Algorithms | `db-sort-agg`, `db-btree-index` |
| `db-query-execution` | Thực thi truy vấn: mô hình iterator, vectorized, song song | ★★★ | 15-445 #14–#15 Query Execution I–II | `db-joins` |
| `db-query-optimization` | Lập kế hoạch và tối ưu truy vấn: viết lại, ước lượng, chi phí | ★★★★ | 15-445 #16–#17 Query Planning & Optimization I–II, HW4 | `db-query-execution` |

- `db-sort-agg` — **Làm:** Cài external merge sort với bộ nhớ B trang (Python, mô phỏng page); kiểm số lần đọc/ghi khớp công thức $2N(1 + \lceil \log_{B-1} \lceil N/B \rceil \rceil)$. **Hiểu:** Vì sao sắp xếp ngoài dùng merge chứ không dùng quicksort? Aggregate bằng băm và bằng sắp xếp: khi nào cái nào thắng?
- `db-joins` — **Làm:** Bảng so sánh chi phí I/O của nested loop (đơn giản, theo khối, có index), sort-merge và hash join theo kích thước hai bảng; ép PostgreSQL chọn từng loại bằng `enable_*` và đo (checklist P4.4). **Hiểu:** Khi nào planner chọn nested loop dù độ phức tạp tệ nhất? Grace hash join xử lý thế nào khi bảng băm không vừa bộ nhớ?
- `db-query-execution` — **Làm:** Viết một bộ thực thi kiểu iterator (Volcano) tí hon trong Python cho scan, filter, projection, hash join, aggregate; chạy một truy vấn và in cây toán tử. **Hiểu:** Mô hình iterator gọi `next()` mỗi bộ tốn chi phí gì, và vectorized execution giảm chi phí đó thế nào? Liên hệ với vector hoá NumPy ở P1.
- `db-query-optimization` — **Làm:** Đọc `EXPLAIN ANALYZE` của 5 truy vấn có join; tìm một truy vấn mà ước lượng số dòng sai ≥ 10 lần, giải thích vì sao (tương quan giữa cột) và sửa bằng `CREATE STATISTICS`. **Hiểu:** Vì sao ước lượng cardinality là phần dễ sai nhất của optimizer? Giả thiết độc lập giữa các điều kiện gây sai số theo hướng nào?

**Tầng E — Transaction và phục hồi** (15-445 #18–#23)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `db-cc-theory` | Lý thuyết điều khiển đồng thời: ACID, serializability, bất thường | ★★★ | 15-445 #18 Concurrency Control Theory | `db-modern-sql` |
| `db-2pl-to` | Khoá hai pha và timestamp ordering | ★★★ | 15-445 #19 Two-Phase Locking, #20 Timestamp Ordering | `db-cc-theory`, `P3·os-concurrency-bugs` |
| `db-mvcc-isolation` | MVCC, snapshot isolation và write skew | ★★★★ | 15-445 #21 Multi-Version Concurrency Control, HW5; tài liệu PostgreSQL 19 Transaction Isolation; Hermitage | `db-2pl-to` |
| `db-logging-recovery` | Ghi log và phục hồi: WAL, checkpoint, ARIES | ★★★★ | 15-445 #22 Database Logging, #23 Database Recovery, HW6 | `db-mvcc-isolation`, `db-buffer-pool` |

- `db-cc-theory` — **Làm:** Với 4 lịch thực thi cho sẵn, vẽ đồ thị phụ thuộc và kết luận lịch nào conflict-serializable; giải thích ACID và 4 mức isolation cùng hiện tượng mỗi mức ngăn được (câu 6 đề P4, ω = 2). **Hiểu:** Conflict serializability khác view serializability ở đâu, và vì sao hệ thống thật chỉ dùng loại thứ nhất? "C" trong ACID là trách nhiệm của ai?
- `db-2pl-to` — **Làm:** Mô phỏng 2PL nghiêm ngặt với phát hiện deadlock bằng đồ thị chờ (Python); chạy một lịch gây deadlock và in nạn nhân bị huỷ. **Hiểu:** Vì sao 2PL cơ bản có thể gây cascading abort còn strict 2PL thì không? Phantom xuất hiện thế nào dù mọi bộ đã đọc đều bị khoá?
- `db-mvcc-isolation` — **Làm:** Tái hiện non-repeatable read và write skew bằng hai phiên `psql` song song (checklist P4.5); chạy các test G2-item của Hermitage trên PostgreSQL ở Repeatable Read và Serializable. **Hiểu:** Cho ví dụ write skew và giải thích vì sao snapshot isolation không chặn được (câu 6 đề P4, mức L3). Serializable Snapshot Isolation của PostgreSQL phát hiện nguy cơ bằng gì?
- `db-logging-recovery` — **Làm:** Với một log ARIES cho sẵn, chạy tay ba pha Analysis, Redo, Undo và ghi bảng transaction, bảng dirty page sau từng pha (checklist P4.6). **Hiểu:** Chính sách STEAL/NO-FORCE đòi hỏi những gì ở log (undo và redo)? Vì sao WAL cho phép commit chỉ cần ghi tuần tự log mà không cần ghi trang dữ liệu?

**Chiều sâu — Chiều sâu** (7 chủ đề)

| id | Chủ đề | ★ | Nguồn | Tiên quyết |
|---|---|---|---|---|
| `db-bustub-buffer-pool` | BusTub P1: buffer pool manager | ★★★★ | 15-445 Fall 2026 Project #1 Buffer Pool Manager (C++) | `db-buffer-pool` |
| `db-index-concurrency` | Điều khiển đồng thời trong index: latch crabbing | ★★★★ | 15-445 #10 Index Concurrency Control | `db-btree-index`, `P3·os-threads-locks` |
| `db-bustub-index` | BusTub P2: index | ★★★★ | 15-445 Fall 2026 Project #2 Database Index (C++) | `db-bustub-buffer-pool`, `db-index-concurrency` |
| `db-bustub-execution` | BusTub P3: thực thi truy vấn | ★★★★ | 15-445 Fall 2026 Project #3 Query Execution (C++) | `db-bustub-index`, `db-query-optimization` |
| `db-bustub-mvcc` | BusTub P4: điều khiển đồng thời MVCC | ★★★★ | 15-445 Fall 2026 Project #4 Concurrency Control (C++) | `db-bustub-execution`, `db-mvcc-isolation` |
| `db-isolation-anomalies` | Lý thuyết isolation: Adya, Berenson và các bất thường | ★★★★ | Berenson và cộng sự, A Critique of ANSI SQL Isolation Levels (SIGMOD 1995); Hermitage README | `db-mvcc-isolation` |
| `db-architecture-classics` | Kiến trúc hệ quản trị CSDL và CSDL phân tán | ★★★★ | Hellerstein, Stonebraker, Hamilton, Architecture of a Database System (2007); 15-445 #24 Distributed Databases | `db-logging-recovery`, `db-query-optimization` |

- `db-bustub-buffer-pool` — **Làm:** Hoàn thành Project #1 (bộ thay thế, đĩa, buffer pool), qua toàn bộ test cục bộ. **Hiểu:** Ghim trang (pin) bảo vệ chống điều gì? Latch khác lock ở đâu, và vì sao giữ latch trong lúc chờ I/O là tệ?
- `db-index-concurrency` — **Làm:** Vẽ từng bước latch crabbing cho một lần chèn làm tách nút lá và nút trong; liệt kê latch đang giữ ở mỗi bước. **Hiểu:** Vì sao có thể nhả latch của nút cha khi nút con "an toàn"? Cách lạc quan (optimistic) đặt cược vào điều gì?
- `db-bustub-index` — **Làm:** Hoàn thành Project #2, qua toàn bộ test cục bộ, kể cả test đồng thời. **Hiểu:** Lỗi đồng thời nào chỉ lộ ra khi chạy nhiều lần, và bạn đã tìm nó bằng cách nào (sanitizer, log, thu nhỏ test)?
- `db-bustub-execution` — **Làm:** Hoàn thành Project #3 (các executor và một quy tắc tối ưu), qua toàn bộ test SQLLogicTest cục bộ. **Hiểu:** Quy tắc tối ưu bạn cài đổi cây kế hoạch thế nào, và vì sao kết quả không đổi?
- `db-bustub-mvcc` — **Làm:** Hoàn thành Project #4, qua toàn bộ test cục bộ. **Hiểu:** Version chain lưu theo chiều mới→cũ hay cũ→mới, và lựa chọn đó ảnh hưởng gì đến đọc và dọn rác?
- `db-isolation-anomalies` — **Làm:** Chạy toàn bộ test của Hermitage trên PostgreSQL ở ba mức isolation, so với bảng trong README; viết một trang giải thích G0 đến G2 bằng ví dụ của chính mình. **Hiểu:** Vì sao định nghĩa ANSI SQL dựa trên "hiện tượng" là mơ hồ, và Berenson sửa bằng gì? Snapshot isolation không khớp với mức ANSI nào?
- `db-architecture-classics` — **Làm:** Tóm tắt mỗi chương của bài báo trong một trang, đối chiếu từng phần với PostgreSQL (process model, buffer, optimizer, log). **Hiểu:** Vì sao PostgreSQL dùng một process cho mỗi kết nối, và hệ quả với connection pool? Commit hai pha (2PC) chặn ở đâu khi coordinator chết? (nối sang S1)


## 6. Đối chiếu với đề kiểm tra và checklist

| Đề / checklist | Chủ đề phủ |
|---|---|
| P1 câu 1 (ω = 2) tham số mặc định khả biến; L3 late binding | `py-references`, `py-functions-scope` |
| P1 câu 2 (ω = 2) `[[0]*3]*3`, `is`/`==`, copy; L3 refcount và GC | `py-references` |
| P1 câu 3 generator đọc theo lô; L3 iterator protocol, `yield from` | `py-iterators-generators` |
| P1 câu 4 threading/multiprocessing/asyncio, GIL; L3 Semaphore | `py-concurrency-models`, `py-asyncio` |
| P1 câu 5 `@retry`, context manager; L3 `__exit__` | `py-decorators`, `py-context-managers` |
| P1 câu 6 ma trận khoảng cách NumPy | `py-numpy-vectorization` |
| P1 câu 7 lỗi import, `pyproject.toml`, venv | `py-packaging` |
| Checklist P1.1 … P1.7 | `py-data-model`, `py-references`, `py-decorators`, `py-protocols-abc`, `py-iterators-generators` + `py-context-managers`, `py-concurrency-models`, `py-packaging` |
| P2 mục 1 tách lớp | `se-domain-repository`, `se-service-layer-tdd`, `se-uow-aggregates` |
| P2 mục 2 validate, mã HTTP | `se-api-design` |
| P2 mục 3 test, coverage ≥ 70% | `se-testing`, `se-service-layer-tdd` |
| P2 mục 4 Git history, PR | `se-git` |
| P2 mục 5, 9, 10 Docker Compose, CI, README | `se-docker-ci` |
| P2 mục 6, 7, 8 cấu hình, migration, logging | `se-config-migrations-logging` |
| P2 câu vấn đáp dependency injection | `se-capstone` (DI từ Cosmic Python ch.3–4; bản đầy đủ ở `se-cqrs-di`) |
| Checklist P2.1 … P2.7 | `se-domain-repository`, `se-service-layer-tdd`, `se-uow-aggregates`, `se-api-design`, `se-docker-ci`, `se-software-design`, `se-capstone` |
| P3 câu 1 (ω = 2) gõ URL và nhấn Enter | `net-application-layer`, `net-tls` |
| P3 câu 2 (ω = 2) process/thread, race; L3 Coffman | `os-threads-locks`, `os-concurrency-bugs` |
| P3 câu 3 bộ nhớ ảo, TLB; L3 dataset lớn hơn RAM | `os-paging-tlb`, `os-swapping-vm` |
| P3 câu 4 TCP/UDP, flow/congestion; L3 QUIC | `net-transport` |
| P3 câu 5 lệnh Linux; L3 SIGTERM/SIGKILL | `os-linux-shell` |
| P3 câu 6 container, image layer; L3 namespaces, cgroups | `os-containers` |
| Checklist P3.1 … P3.7 | `os-processes`, `os-swapping-vm`, `os-condvars-semaphores` + `os-concurrency-bugs`, `net-application-layer`, `net-transport`, `net-tls`, `os-containers` |
| P4 câu 1–4 SQL | `db-modern-sql` |
| P4 câu 5 (ω = 2) B-tree, index kết hợp | `db-btree-index` |
| P4 câu 6 (ω = 2) ACID, isolation; L3 write skew | `db-cc-theory`, `db-mvcc-isolation` |
| P4 câu 7 chuẩn hoá; L3 OLTP vs star schema | `db-schema-design` |
| Checklist P4.1 … P4.6 | `db-modern-sql`, `db-storage-models`, `db-btree-index`, `db-joins`, `db-mvcc-isolation`, `db-logging-recovery` + `db-schema-design` |

Các mục "Kiểm tra lại, đạt từ 2 trở lên" (P1.8, P3.8, P4.7) không thành chủ đề: đó là lần làm lại đề ở màn Kiểm tra.

## 7. Ràng buộc kỹ thuật khi soạn chi tiết

Giống nhóm Toán (`docs/math-roadmaps.md` mục 7), cộng mấy điểm riêng:

1. **`problems` bắt buộc và phải là link https.** Môn lập trình có judge cho một phần: LeetCode (SQL, concurrency), PostgreSQL Exercises, Exercism, test của lab (xv6, CS144, BusTub). Phần còn lại là bài "Tự cài" (`src: 'Tự cài'`, `url` trỏ tới tài liệu đối chiếu, tên bài nêu tiêu chí đạt). Id bài ngoài CSES/Codeforces/LeetCode là `x-` + tên đã slug hoá, nên **tên bài phải ổn định ngay từ đầu**.
2. **`languages`**: P1, P2, P4 là `[py]` (SQL viết trong khối mã của phần lý thuyết); P3 là `[cpp, py]` vì phần hệ điều hành viết C và lab CS144 viết C++. BusTub (Chiều sâu P4) cũng là C++; khi soạn chi tiết tầng đó có thể cần `lang.cpp` cho riêng các chủ đề BusTub.
3. **Nút "Ra đề" theo môn** (đã làm 2026-12-06): `_subject.yaml` có `tutor` và `quiz_format`; `js/claude.js` dùng chúng, môn không khai báo giữ mẫu "2 bài lập trình + 1 câu chứng minh" của Thuật toán. Đã khai báo cho P1–P4, A3, T0–T5, S1–S3, M1–M3.
4. **Dòng Hiểu chưa có chỗ trong schema của chủ đề chi tiết.** Khi soạn P1, đặt các câu Hiểu ở cuối `knowledge` (mục "Tự kiểm") và một checkpoint "trả lời bằng văn bản" để có bằng chứng.
5. **Rừng, Thống kê vẫn chỉ tính `algo`** (`docs/design.md`, backlog).

## 8. Giới hạn kiểm chứng

- **Đã đối chiếu trực tiếp (✅)**: các mục đánh dấu ở bảng nguồn. Mục lục Fluent Python lấy từ README của repo code đi kèm sách, không từ trang nhà xuất bản (O'Reilly trả 403).
- **Chưa đối chiếu (◐)**: tên chương của Kurose & Ross bản 9 (trang tác giả chỉ mô tả thay đổi theo số chương: ch.1–3 như bản 8, TLS 1.3 ở ch.8); Ousterhout; Silberschatz; Beej; Drepper; Berenson; Hellerstein–Stonebraker–Hamilton; số chương cụ thể trong xv6 book rev5 (nên chỉ ghi tên sách).
- **Video 15-445 Fall 2026** gắn qua Panopto; không xác nhận được có công khai hay không. Các năm trước khoá có playlist YouTube công khai (theo hiểu biết của mình, ◐).
- **Lab tự học**: 6.1810, CS144 và BusTub chấm bằng test cục bộ có sẵn trong repo của khoá; mình không kiểm tra người ngoài trường có được nộp lên hệ thống chấm của khoá hay không. Bằng chứng ở roadmap là "qua toàn bộ test cục bộ".
- **Redbook** (redbook.io) không kết nối được từ máy này nên không đưa vào.
- **Dòng Làm và Hiểu là đề xuất của mình**, không lấy từ các sách; đã tự kiểm tính đúng (ví dụ công thức I/O của external sort, bảng isolation của PostgreSQL 19, bất thường G2-item của Hermitage) nhưng chưa có người duyệt.

## 9. Quyết định cần bạn chốt

Đã chốt (2026-12-06):

- Đề cương cả bốn module trước, có tầng Chiều sâu chính thức; sau đó soạn chi tiết P1 (đã xong tầng A–E).
- **P3 giữ mức đích L2** cho điều kiện qua giai đoạn; tầng Chiều sâu (xv6, CS144) học theo hứng.
- **Nút "Ra đề" theo môn**: đã làm (mục 7 điểm 3).
- **Sách trả phí** (Kurose & Ross, Ousterhout, Silberschatz…): chỉ cần đề xuất tên sách và phạm vi đọc, không cần tìm link hay bản miễn phí; bạn tự lo nguồn sách. Kurose bản 8 hay 9 đều dùng được.

Hiện không còn câu hỏi mở.
