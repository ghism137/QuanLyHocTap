#!/usr/bin/env python3
"""Kiểm tra đồng bộ giữa hai nơi cùng mở (bản claude.ai và app máy tính) trên một kho claude.ai giả lập.
Chạy: python3 tests/sync.py . [thư_mục_ảnh]"""
import functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
OUT = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/shots"); OUT.mkdir(parents=True, exist_ok=True)
DB = {}          # kho chung, nằm ngoài trình duyệt
FAIL = {"get": False, "null": False}
errors, pages = [], []

FAKE = """
window.__subs = new Set();
window.claude = { use: async (cap) => {
  if (cap === 'user') return (await window.__null()) ? null : { id: async () => 'u1' };
  if (cap !== 'db') return null;
  if (await window.__null()) return null;
  const snap = async () => { const o = JSON.parse(await window.__get()); return { metadata: { hasPendingWrites: false, fromCache: false }, docs: Object.entries(o).map(([id, b]) => ({ id, exists: true, data: () => JSON.parse(JSON.stringify(b)) })) }; };
  return { collection: () => ({ get: snap,
    onSnapshot: (fn) => { const f = async () => fn(await snap()); window.__subs.add(f); f(); return () => window.__subs.delete(f); },
    doc: (id) => ({ set: async (b) => { await window.__set(id, JSON.stringify(b)); } }) }) };
} };
"""
def db_get():
    if FAIL["get"]: raise Exception("kho không trả lời")
    return json.dumps(DB)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"
def ok(cond, msg):
    print(("ok   " if cond else "FAIL ") + msg)
    if not cond: errors.append(msg)

with sync_playwright() as pw:
    b = pw.chromium.launch()
    def open_(name, w=1280):
        ctx = b.new_context(viewport={"width": w, "height": 820})   # localStorage riêng, như app và trình duyệt
        ctx.route("https://**", lambda r: r.abort())
        ctx.expose_function("__get", db_get)
        ctx.expose_function("__null", lambda: FAIL["null"])
        def put(id, body):
            DB[id] = json.loads(body)
        ctx.expose_function("__set", put)
        ctx.add_init_script(FAKE)
        pg = ctx.new_page(); pg.on("pageerror", lambda e: errors.append(f"{name}: {e}"))
        pg.goto(URL + "#roadmap"); pg.wait_for_timeout(1200); pages.append(pg)
        return pg
    def notify():                                              # kho báo cho mọi nơi đang nghe
        for p in pages: p.evaluate("() => window.__subs.forEach((f) => f())")
        for p in pages: p.wait_for_timeout(900)
    A, B = open_("claude.ai"), open_("app")
    ok(A.inner_text("#storage-badge") == "SYNC" and B.inner_text("#storage-badge") == "SYNC", "hai nơi đều vào SYNC")

    A.evaluate("LT.store.setTopicStatus('env', 'learning')"); A.wait_for_timeout(1500); notify()
    ok(B.evaluate("LT.store.topic('env').status") == "learning", "đổi ở claude.ai → app nhận ngay")
    B.evaluate("LT.store.addSession({start: Date.now() - 5400000, end: Date.now(), planned: 90, actual: 90, completed: true, focus: 4, block: 'K2', tree: 'peach'})")
    B.wait_for_timeout(1500); notify()
    ok(A.evaluate("LT.store.state.sessions.length") == 1, "phiên học ở app → claude.ai nhận ngay")

    # Bấm nút: đồng bộ thật dù chưa có thông báo từ kho
    A.evaluate("LT.store.setProblem('cses-1068', { status: 'ac' })"); A.wait_for_timeout(1500)
    B.click("#storage-badge"); B.wait_for_selector(".sync-pop"); B.wait_for_timeout(700)
    ok("nhận 1 phần" in B.inner_text(".sync-pop"), "bấm SYNC ở app: báo đã nhận 1 phần")
    ok(B.evaluate("LT.store.problem('cses-1068').status") == "ac", "bấm SYNC kéo được dữ liệu mới")
    B.screenshot(path=str(OUT / "sync_pop.png"))
    B.keyboard.press("Escape"); ok(B.locator(".sync-pop").count() == 0, "Esc đóng bảng")

    # Kho lỗi: không ghi đè, giữ hàng đợi, bấm lại thì gửi
    before = json.dumps(DB); FAIL["get"] = True
    B.evaluate("LT.store.setCheckpoint('env/CP1', { done: true })") if B.evaluate("LT.store.setCheckpoint.length") == 2 else B.evaluate("LT.store.setCheckpoint('env', 'CP1', { done: true })")
    B.wait_for_timeout(1300)
    ok(B.inner_text("#storage-badge") == "SYNC !" and json.dumps(DB) == before, "kho lỗi: hiện SYNC !, không ghi mù")
    FAIL["get"] = False
    B.click("#storage-badge"); B.wait_for_timeout(1200)
    ok(B.inner_text("#storage-badge") == "SYNC" and DB["core"]["checkpoints"].get("env/CP1", {}).get("done"), "kho chạy lại: bấm SYNC gửi phần còn chờ")

    # Kho chưa sẵn sàng lúc mở trang: LOCAL, bấm thì kết nối lại
    FAIL["null"] = True; C = open_("mở lúc kho chưa sẵn sàng", 390)
    ok(C.inner_text("#storage-badge") == "LOCAL", "kho chưa sẵn sàng: LOCAL")
    FAIL["null"] = False
    C.click("#storage-badge"); C.wait_for_timeout(1500)
    ok(C.inner_text("#storage-badge") == "SYNC" and C.evaluate("LT.store.state.sessions.length") == 1, "bấm LOCAL trên claude.ai: kết nối lại và có dữ liệu")
    box = C.locator(".sync-pop").bounding_box()
    ok(box and box["x"] >= 0 and box["x"] + box["width"] <= 390, "bảng vừa màn hình điện thoại")
    C.screenshot(path=str(OUT / "sync_pop_mobile.png"))
    n = len(DB); v = json.dumps(DB); C.wait_for_timeout(2500)
    ok(json.dumps(DB) == v, "không ghi lặp khi không có thay đổi")
    b.close()
print("ERRORS:", errors)
sys.exit(bool(errors))
