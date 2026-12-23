# CLAUDE.md — hướng dẫn cho Claude Code

Website học tập cá nhân (một người dùng). Đọc `README.md` để biết cấu trúc, `docs/design.md` cho thiết kế và backlog, `docs/content-guide.md` trước khi viết nội dung.

## Quy tắc

- Trả lời và viết nội dung bằng tiếng Việt; giữ thuật ngữ tiếng Anh khi là tên chuẩn.
- Không framework, không bước build cho web: JavaScript thuần, script cổ điển gắn vào `window.LT` (để mở được bằng `file://`). Thêm file JS mới thì thêm thẻ `<script>` vào `index.html` đúng thứ tự phụ thuộc.
- Tạo DOM bằng `LT.h()`; chuỗi luôn là textContent. Chỉ dùng `html:` với đầu ra của `LT.md()` (đã escape HTML thô).
- Nội dung học sửa trong `content-src/*.yaml`, rồi chạy `python3 scripts/build_content.py`. Không sửa tay `content/`.
- Không đổi `id` chủ đề hoặc URL bài tập đã dùng: chúng là khoá của dữ liệu tiến độ người dùng.
- Đồng bộ: trên claude.ai dùng kho của claude.ai; nơi khác dùng Firebase nếu `js/firebase-config.js` có cấu hình (`js/cloud.js`, `firestore.rules`, xem `docs/firebase.md`). Hai kho tách biệt.
- Cây: dạng và số cây theo phút trồng nằm ở `MILESTONES` trong `js/forest.js`; mỗi loài có đủ `YOUNG`, `SHAPES` (trưởng thành), `GIANT`.
- Sau khi sửa `js/store.js` hoặc nút đồng bộ: `python3 tests/sync.py .` phải in `ERRORS: []`.
- Mọi thay đổi `js/store.js` phải giữ tương thích dữ liệu cũ trong localStorage (`lt:core`, `lt:notes`, `lt:sessions-YYYY-MM`).
- Sau mỗi thay đổi giao diện: `python3 tests/smoke.py . /tmp/shots` phải in `ERRORS: []`.

## Lệnh

```bash
python3 scripts/build_content.py
python3 scripts/check_links.py
python3 -m http.server 8000   # mở http://localhost:8000
python3 tests/smoke.py . /tmp/shots
```
