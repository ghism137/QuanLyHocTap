"""Smoke test: mở từng màn, bắt lỗi console, thao tác cơ bản, chụp ảnh."""
import subprocess, sys, time, json
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path(sys.argv[1])
OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
srv = subprocess.Popen([sys.executable, "-m", "http.server", "8765"], cwd=REPO, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
errors = []


def check(page, route):
    txt = page.inner_text("#view")
    if "Lỗi khi hiển thị" in txt:
        errors.append(f"render error on {route}: {txt[:200]}")


try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1366, "height": 900})
        # Lỗi mạng tới CDN/Google Fonts khi máy không có mạng không phải lỗi của trang: vendor/ thay thế.
        NET = ("ERR_TUNNEL_CONNECTION_FAILED", "ERR_NAME_NOT_RESOLVED", "ERR_INTERNET_DISCONNECTED", "ERR_CONNECTION_REFUSED", "ERR_CONNECTION_TIMED_OUT")
        pg.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" and not any(x in m.text for x in NET) else None)
        pg.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        base = "http://localhost:8765/index.html"
        pg.goto(base + "#forest"); pg.wait_for_timeout(600)
        # Seed vài phiên học + trạng thái để các biểu đồ có dữ liệu
        pg.evaluate("""() => {
          const S = LT.store;
          const mk = (dAgo, hr, min, focus, done, block) => { const d = new Date(); d.setDate(d.getDate()-dAgo); d.setHours(hr,0,0,0);
            S.addSession({start:+d, end:+d+min*60000, planned:min, actual: done?min:Math.round(min/2), block, topic:'greedy', completed:done, focus, distractions: done?1:4, leaves:0}); };
          for (let i=0;i<20;i++) mk(i, i%3===0?8:20, [25,50,80][i%3], 1+(i%5), i%4!==0, ['K1','K2','K3','K4'][i%4]);
          mk(0, 14, 50, 4, true, 'K2'); mk(0, 16, 25, 5, true, 'K3');
          S.setTopicStatus('env','done'); S.setTopicStatus('complexity','done'); S.setTopicStatus('greedy','learning');
          S.setProblem('cses-1629',{status:'ac'}); S.setProblem('cses-1630',{status:'hint'});
          S.setCheckpoint('greedy','CP1',{done:true, evidence:'ghi chú'});
          S.addTest({subject:'t0', date:'2026-12-10', c:1.5}); S.addTest({subject:'algo', date:'2026-12-10', c:2});
        }""")
        for route in ["forest", "roadmap", "module-algo", "topic-greedy", "focus", "schedule", "stats", "tests", "library", "profile"]:
            pg.goto(base + "#" + route); pg.evaluate("LT.app.render()"); pg.wait_for_timeout(700)
            pg.screenshot(path=str(OUT / f"{route}.png"), full_page=True)
            check(pg, route)
        # Roadmap Toán dạng đề cương: thẻ module mở được, đủ chủ đề, mở một chủ đề xem Làm/Hiểu
        pg.goto(base + "#roadmap"); pg.wait_for_timeout(300)
        if not pg.locator("a.mod[href='#module-t3']").count(): errors.append("thẻ T3 trên Roadmap không dẫn tới trang module")
        # Số chủ đề đề cương lấy từ dữ liệu: môn đã soạn chi tiết thì không còn mục đề cương
        OL = "(sid) => LT.data.content[sid].tiers.flatMap((t) => (t.topics || []).filter((x) => x && typeof x === 'object')).length"
        for sid in ["t0", "t1", "t2", "t3", "t4", "t5"]:
            n = pg.evaluate(OL, sid)
            pg.goto(base + "#module-" + sid); pg.wait_for_timeout(300)
            got = pg.locator("details.outline").count()
            if got != n: errors.append(f"module-{sid}: {got} chủ đề đề cương, cần {n}")
            check(pg, "module-" + sid)
        pg.goto(base + "#module-t3"); pg.wait_for_timeout(300)
        if pg.locator("#ol-t3-markov-mixing").count():
            pg.click("#ol-t3-markov-mixing > summary"); pg.wait_for_timeout(200)
            body = pg.inner_text("#ol-t3-markov-mixing")
            if "hiểu" not in body.lower() or "T1 · " not in body: errors.append(f"đề cương markov-mixing thiếu Hiểu/tiên quyết khác môn: {body[:200]}")
        pg.screenshot(path=str(OUT / "module-t3.png"), full_page=True)
        pg.set_viewport_size({"width": 390, "height": 844}); pg.wait_for_timeout(200)
        pg.screenshot(path=str(OUT / "module-t3_mobile.png"), full_page=True)
        pg.set_viewport_size({"width": 1366, "height": 900})
        pg.goto(base + "#module-algo"); pg.wait_for_timeout(300)
        if "vượt mục tiêu 1900" not in pg.inner_text("#view"): errors.append("bậc khoá của algo mất nhãn 'vượt mục tiêu 1900'")
        # A3 — Thuật toán cho AI: module có nội dung, chủ đề chỉ có Python, Focus chọn được chủ đề A3
        pg.goto(base + "#module-a3"); pg.wait_for_timeout(300); check(pg, "module-a3")
        if pg.locator("details.outline").count() != pg.evaluate("() => LT.data.content.a3.tiers.filter((t) => t.locked).flatMap((t) => (t.topics || []).filter((x) => x && typeof x === 'object')).length"): errors.append("module-a3: số chủ đề đề cương ở tầng Chiều sâu không khớp dữ liệu")
        pg.screenshot(path=str(OUT / "module-a3.png"), full_page=True)
        for tid in ["astar-search", "adversarial-search", "mcts-bandits", "hmm-viterbi", "llm-decoding", "kmeans-lloyd", "ann-search"]:
            pg.goto(base + "#topic-" + tid); pg.wait_for_timeout(250); check(pg, "topic-" + tid)
        pg.goto(base + "#topic-hmm-viterbi"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / "topic-hmm-viterbi.png"), full_page=True)
        pg.click(".tabs button[data-k=lang]"); pg.wait_for_timeout(200)
        lang_txt = pg.inner_text("#view")
        if pg.locator(".tabs button[data-k=lang]").inner_text().strip() != "Python" or "C++" in lang_txt:
            errors.append("chủ đề A3 không được hiện C++ (môn chỉ dùng Python)")
        # Nhóm Lập trình: P1 có 18 chủ đề chi tiết + 7 đề cương; P2–P4 chỉ đề cương
        for sid in ['p1', 'p2', 'p3', 'p4']:
            n = pg.evaluate(OL, sid)
            pg.goto(base + "#module-" + sid); pg.wait_for_timeout(300)
            got = pg.locator("details.outline").count()
            if got != n: errors.append(f"module-{sid}: {got} chủ đề đề cương, cần {n}")
            check(pg, "module-" + sid)
        pg.screenshot(path=str(OUT / "module-p4.png"), full_page=True)
        pg.goto(base + "#module-p1"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / "module-p1.png"), full_page=True)
        p1_ids = pg.evaluate("LT.data.content.p1.topics.map(t => t.id)")
        if len(p1_ids) < 18: errors.append(f"P1 cần ít nhất 18 chủ đề chi tiết, có {len(p1_ids)}")
        for tid in p1_ids:
            pg.goto(base + "#topic-" + tid); pg.wait_for_timeout(250); check(pg, "topic-" + tid)
        pg.goto(base + "#topic-py-asyncio"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / "topic-py-asyncio.png"), full_page=True)
        pg.click(".tabs button[data-k=lang]"); pg.wait_for_timeout(200)
        if pg.locator(".tabs button[data-k=lang]").inner_text().strip() != "Python":
            errors.append("chủ đề P1 chỉ có tab Python")
        # "Ra đề" theo môn: P1 dùng quiz_format riêng, Thuật toán giữ mẫu mặc định
        q_p1 = pg.evaluate("LT.claude.prompt('quiz', LT.progress.topicById('py-asyncio'))")
        q_algo = pg.evaluate("LT.claude.prompt('quiz', LT.progress.topicById('greedy'))")
        if "dự đoán output" not in q_p1 or "gia sư Python" not in q_p1: errors.append("prompt Ra đề của P1 không theo quiz_format/tutor của môn")
        if "câu chứng minh" not in q_algo or "gia sư thuật toán/toán" not in q_algo: errors.append("prompt Ra đề của Thuật toán mất mẫu mặc định")
        # Nhóm System Design: S1 có 24 chủ đề chi tiết + 7 đề cương; S2, S3 chỉ đề cương
        for sid in ['s1', 's2', 's3']:
            n = pg.evaluate(OL, sid)
            pg.goto(base + "#module-" + sid); pg.wait_for_timeout(300)
            got = pg.locator("details.outline").count()
            if got != n: errors.append(f"module-{sid}: {got} chủ đề đề cương, cần {n}")
            check(pg, "module-" + sid)
        pg.goto(base + "#module-s1"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / "module-s1.png"), full_page=True)
        s1_ids = pg.evaluate("LT.data.content.s1.topics.map(t => t.id)")
        if len(s1_ids) < 24: errors.append(f"S1 cần ít nhất 24 chủ đề chi tiết, có {len(s1_ids)}")
        for tid in s1_ids:
            pg.goto(base + "#topic-" + tid); pg.wait_for_timeout(250); check(pg, "topic-" + tid)
        pg.goto(base + "#topic-sd-consistent-hashing"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / "topic-sd-consistent-hashing.png"), full_page=True)
        q_s1 = pg.evaluate("LT.claude.prompt('quiz', LT.progress.topicById('sd-url-shortener'))")
        # Ngôn ngữ theo chủ đề: lab MIT 6.5840 (Chiều sâu S1) khai báo Go, ghi đè `[py]` của môn
        langs = pg.evaluate("[LT.langsOf(LT.data.content.s1, {languages: ['go']}), LT.langsOf(LT.data.content.s1, {}), LT.langsOf({}, {})]")
        if langs != [["go"], ["py"], ["cpp", "py"]]: errors.append(f"LT.langsOf sai: {langs}")
        pg.goto(base + "#module-s1"); pg.wait_for_timeout(300)
        if pg.locator("#ol-s1-sd-raft-lab").count() and "Go" not in pg.locator("#ol-s1-sd-raft-lab").text_content(): errors.append("đề cương sd-raft-lab không hiện ngôn ngữ Go")
        # Chủ đề chi tiết có languages: [go] phải có tab "Go" (gắn tạm vào một chủ đề S1 trong trang, không đổi dữ liệu)
        pg.evaluate("LT.progress.topicById('sd-retest').languages = ['go']")
        pg.goto(base + "#topic-sd-retest"); pg.wait_for_timeout(300)
        if pg.locator(".tabs button[data-k=lang]").inner_text().strip() != "Go": errors.append("chủ đề có languages: [go] không hiện tab Go")
        pg.click(".tabs button[data-k=lang]"); pg.wait_for_timeout(200)
        pg.screenshot(path=str(OUT / "topic-lang-go.png"), full_page=True)
        if "Go" not in pg.evaluate("LT.claude.prompt('quiz', LT.progress.topicById('sd-retest'))"): errors.append("prompt không nêu ngôn ngữ Go của chủ đề")
        pg.evaluate("delete LT.progress.topicById('sd-retest').languages")
        if "6 tiêu chí của rubric" not in q_s1 or "phỏng vấn system design" not in q_s1: errors.append("prompt Ra đề của S1 không theo quiz_format/tutor của môn")
        # Nhóm ML/AI: M1, M2 mỗi môn 17 chủ đề chi tiết + 8/7 đề cương; M3 chỉ đề cương
        for sid in ['m1', 'm2', 'm3']:
            n = pg.evaluate(OL, sid)
            pg.goto(base + "#module-" + sid); pg.wait_for_timeout(300)
            got = pg.locator("details.outline").count()
            if got != n: errors.append(f"module-{sid}: {got} chủ đề đề cương, cần {n}")
            check(pg, "module-" + sid)
        pg.goto(base + "#module-m1"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / "module-m1.png"), full_page=True)
        m1_ids = pg.evaluate("LT.data.content.m1.topics.map(t => t.id)")
        if len(m1_ids) < 17: errors.append(f"M1 cần ít nhất 17 chủ đề chi tiết, có {len(m1_ids)}")
        for tid in m1_ids:
            pg.goto(base + "#topic-" + tid); pg.wait_for_timeout(250); check(pg, "topic-" + tid)
        pg.goto(base + "#topic-ml-logistic-regression"); pg.wait_for_timeout(400)
        pg.screenshot(path=str(OUT / "topic-ml-logistic-regression.png"), full_page=True)
        if not pg.locator("math").count(): errors.append("chủ đề ml-logistic-regression không render công thức")
        q_m1 = pg.evaluate("LT.claude.prompt('quiz', LT.progress.topicById('ml-calibration-threshold'))")
        if "leakage" not in q_m1 or "gia sư machine learning" not in q_m1: errors.append("prompt Ra đề của M1 không theo quiz_format/tutor của môn")
        m2_ids = pg.evaluate("LT.data.content.m2.topics.map(t => t.id)")
        if len(m2_ids) < 17: errors.append(f"M2 cần ít nhất 17 chủ đề chi tiết, có {len(m2_ids)}")
        for tid in m2_ids:
            pg.goto(base + "#topic-" + tid); pg.wait_for_timeout(250); check(pg, "topic-" + tid)
        pg.goto(base + "#topic-dl-attention"); pg.wait_for_timeout(400)
        pg.screenshot(path=str(OUT / "topic-dl-attention.png"), full_page=True)
        q_m2 = pg.evaluate("LT.claude.prompt('quiz', LT.progress.topicById('dl-cnn'))")
        if "debug" not in q_m2 or "gia sư deep learning" not in q_m2: errors.append("prompt Ra đề của M2 không theo quiz_format/tutor của môn")
        # Gợi ý học M3 song song với S3 nằm ở summary của M3 (bảng ghép cặp)
        pg.goto(base + "#module-m3"); pg.wait_for_timeout(300)
        if "song song với S3" not in pg.locator("body").inner_text(): errors.append("trang module M3 thiếu gợi ý học song song với S3")
        pg.screenshot(path=str(OUT / "module-m3.png"), full_page=True)
        pg.goto(base + "#focus"); pg.wait_for_timeout(300)
        if not pg.locator("option[value='hmm-viterbi']").count(): errors.append("Focus không chọn được chủ đề của A3")
        # Rừng theo tuần / tháng
        pg.goto(base + "#forest"); pg.wait_for_timeout(300)
        for period in ["Tuần", "Tháng"]:
            pg.click(f".seg button:has-text('{period}')"); pg.wait_for_timeout(900)
            pg.screenshot(path=str(OUT / f"forest_{period}.png"), full_page=True); check(pg, "forest " + period)
        pg.click(".mday.today"); pg.wait_for_timeout(300)  # bấm một ngày trong lịch tháng → xem ngày đó
        if not pg.locator(".seg button.on:has-text('Ngày')").count(): errors.append("bấm ngày trong lịch tháng không chuyển sang xem theo ngày")
        # Alias cũ
        for old, want in [("today", "Khu rừng"), ("config", "Lịch học"), ("settings", "Lịch học")]:
            pg.goto(base + "#" + old); pg.wait_for_timeout(300)
            if want not in pg.inner_text("#view"): errors.append(f"alias #{old} không mở đúng màn")
        # Tabs của chủ đề
        pg.goto(base + "#topic-greedy"); pg.wait_for_timeout(400)
        for tab in ["Dạng bài", "Bài tập", "Checkpoint", "C++ / Python", "Ghi chú", "Hỏi Claude"]:
            pg.click(f".tabs button:has-text('{tab}')"); pg.wait_for_timeout(250)
            pg.screenshot(path=str(OUT / f"topic_tab_{tab.replace(' ', '').replace('/', '')}.png"), full_page=True)
        # Lịch: chọn Thứ Hai, bỏ K1, sửa phút K2, thêm lại K1; đặt lịch riêng cho một ngày; thêm giai đoạn lộ trình
        pg.goto(base + "#schedule"); pg.wait_for_timeout(300)
        pg.locator(".pday").nth(0).click(); pg.wait_for_timeout(200)
        pg.click("button[aria-label='Bỏ K1 khỏi ngày này']"); pg.wait_for_timeout(200)
        plan = pg.evaluate("() => LT.store.state.settings.dayPlans['1']")
        if not plan or "K1" in plan: errors.append(f"bỏ khối K1 cho Thứ Hai không lưu: {plan}")
        pg.fill("input[aria-label='Số phút khối K2']", "70"); pg.press("input[aria-label='Số phút khối K2']", "Tab"); pg.wait_for_timeout(200)
        pg.select_option("select[aria-label='Chọn khối để thêm']", "K1"); pg.click(".ed-add button"); pg.wait_for_timeout(200)
        mon = pg.evaluate("() => ({ p: LT.store.state.settings.dayPlans['1'], m: LT.store.state.settings.dayMins['1'], t: LT.store.state.settings.dailyMinutes['1'] })")
        if mon["p"][-1] != "K1" or mon["m"].get("K2") != 70 or mon["t"] != sum(mon["m"].values()):
            errors.append(f"sửa phút / thêm khối cho Thứ Hai không đúng: {mon}")
        pg.click("[role=tablist] button:has-text('Lộ trình tuần')"); pg.wait_for_timeout(200)  # Lịch có tab từ bản fa09672
        pg.click("text=Thêm giai đoạn"); pg.wait_for_timeout(200)
        if len(pg.evaluate("() => LT.progress.phases()")) != 7: errors.append("thêm giai đoạn lộ trình không lưu")
        pg.click("button:has-text('Về mặc định') >> nth=-1"); pg.click("button:has-text('Bấm lần nữa')"); pg.wait_for_timeout(200)
        if pg.evaluate("() => LT.store.state.settings.phases") is not None: errors.append("không về được giai đoạn mặc định")
        pg.click("[role=tablist] button:has-text('Lịch tuần')"); pg.wait_for_timeout(200)
        pg.locator(".pday").nth(0).click(); pg.wait_for_timeout(200)
        pg.click(".seg button:has-text('Chỉ ngày')"); pg.wait_for_timeout(200)
        pg.click(".panel .row .btn.small:has-text('1h')"); pg.wait_for_timeout(200)
        ov = pg.evaluate("() => Object.values(LT.store.state.settings.dayOverrides)")
        if not ov or ov[0].get("minutes") != 60: errors.append(f"lịch riêng theo ngày không lưu: {ov}")
        pg.screenshot(path=str(OUT / "schedule_edit.png"), full_page=True); check(pg, "schedule edit")
        # Focus: bắt đầu timer 5 phút rồi giả lập hết giờ
        pg.goto(base + "#focus"); pg.wait_for_timeout(300)
        pg.fill(".focus-form input[type=number]", "5")
        # Chọn loài cây trong bộ sưu tập 7 màu × 3
        if pg.locator(".tree-pick .tp-item").count() != 21: errors.append(f"bảng chọn cây không đủ 21 loài: {pg.locator('.tree-pick .tp-item').count()}")
        pg.click(".tree-pick-box > summary"); pg.click(".tp-item[data-tree=sakura]")
        pg.screenshot(path=str(OUT / "focus_pick.png"), full_page=True)
        pg.click("button:has-text('Bắt đầu')"); pg.wait_for_timeout(1200)
        if pg.evaluate("() => LT.store.getActive().tree") != "sakura": errors.append("Focus không lưu loài cây đã chọn")
        pg.evaluate("() => { const a = LT.store.getActive(); a.start -= 2*60000; LT.store.setActive(a); }"); pg.wait_for_timeout(1200)
        pg.screenshot(path=str(OUT / "focus_running.png"))
        pg.evaluate("() => { const a = LT.store.getActive(); a.start -= 6*60000; LT.store.setActive(a); LT.app.render(); }")
        pg.wait_for_timeout(500)
        pg.screenshot(path=str(OUT / "focus_rate.png"), full_page=True)
        pg.click("button:has-text('Lưu phiên')"); pg.wait_for_timeout(300)
        if not pg.evaluate("() => LT.store.state.sessions.some((s) => s.planned === 5 && s.tree === 'sakura')"): errors.append("phiên đã lưu thiếu loài cây")
        # Dạng và số cây theo số phút trồng
        got = pg.evaluate("() => [5, 29, 30, 59, 60, 89, 90, 120, 149, 150, 179, 180].map((m) => LT.forest.groveOf(m).map((t) => t[0]).join(''))")
        if got != ["y", "y", "m", "m", "g", "g", "gm", "gg", "gg", "ggm", "ggm", "ggg"]: errors.append(f"mốc phút của cây sai: {got}")
        cells = pg.evaluate("""() => { const mk = (id, m, c = true) => ({ id, start: Date.now(), actual: m, completed: c, block: 'K2', tree: 'round' });
          const el = LT.forest.plot([mk('a', 180), mk('b', 90), mk('c', 20), mk('d', 180, false), ...Array.from({ length: 12 }, (_, i) => mk('x' + i, 180))]);
          const all = [...el.querySelectorAll('.tree-cell')]; return [all.length, new Set(all.map((g) => g.getAttribute('transform'))).size, el.querySelectorAll('.tree-one').length]; }""")
        if cells != [43, 43, 43]: errors.append(f"rừng phải có một cây mỗi ô (43 cây): {cells}")
        bad = pg.evaluate("() => LT.forest.TREES.flatMap((t) => ['sprout','young','mature','giant'].filter((st) => LT.forest.treeSvg({ species: t.id, trees: [st] }).querySelectorAll('.tree-one *').length < 4).map((st) => t.id + ':' + st))")
        if bad: errors.append(f"thiếu hình cây: {bad}")
        pg.goto(base + "#focus"); pg.evaluate("LT.app.render()"); pg.wait_for_timeout(300)
        for i, n_trees in [(0, 1), (2, 1), (3, 2), (6, 3)]:
            pg.locator(".stage-item").nth(i).click(); pg.wait_for_timeout(100)
            n_ = pg.locator(".fc-visual .tree-one").count()
            if n_ != n_trees: errors.append(f"mốc {i}: vẽ {n_} cây, cần {n_trees}")
        if pg.input_value(".fc-dur-input") != "180": errors.append("bấm mốc 180' không đặt thời lượng")
        pg.screenshot(path=str(OUT / "focus_180.png"), full_page=True); check(pg, "focus 180")
        # Nút "Trồng cây" trên trang Rừng chuyển sang Focus kèm khối
        pg.goto(base + "#forest"); pg.evaluate("LT.app.render()"); pg.wait_for_timeout(300)
        pg.click(".next-card .btn.cta"); pg.wait_for_timeout(300)
        if "#focus" not in pg.url: errors.append("nút Trồng cây không chuyển trang: " + pg.url)
        n = pg.evaluate("() => LT.store.state.sessions.length")
        print("sessions after save:", n)
        # Reload: dữ liệu còn trong localStorage
        pg.reload(); pg.wait_for_timeout(600)
        n2 = pg.evaluate("() => LT.store.state.sessions.length")
        print("sessions after reload:", n2)
        if n2 != n: errors.append(f"mất phiên sau khi tải lại: {n} → {n2}")
        # Gộp dữ liệu máy → "claude.ai" (giả lập capability db/user) — phiên trùng bỏ qua, gộp xong ghi lên db
        local_json = pg.evaluate("() => LT.store.exportJSON(true)")
        s0 = json.loads(local_json)["docs"]
        s0 = next(sv["sessions"][0] for k, sv in s0.items() if k.startswith("sessions-"))
        month = pg.evaluate("(t) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0'); }", s0["start"])
        remote = {"core": {"v": 1, "_ts": 1}, "sessions-" + month: {"v": 1, "_ts": 1, "month": month, "sessions": [s0,
            {**s0, "id": "remote-1", "start": s0["start"] + 3600000, "tree": "lotus"}, {**s0, "id": "remote-2", "start": s0["start"] + 7200000, "tree": "maple"}]}}
        ctx = b.new_context(viewport={"width": 1366, "height": 900})
        ctx.add_init_script("""window.__db = %s; window.claude = { use: async (cap) => cap === 'desktop' ? { install: { state: async () => 'available', request: async () => 'installed' } } : cap === 'user' ? { id: async () => 'u1' } : cap === 'db' ? { collection: () => ({
          get: async () => ({ docs: Object.entries(window.__db).map(([id, body]) => ({ id, exists: true, data: () => JSON.parse(JSON.stringify(body)) })) }),
          doc: (id) => ({ set: async (body) => { window.__db[id] = JSON.parse(JSON.stringify(body)); } }) }) } : null };""" % json.dumps(remote))
        c = ctx.new_page()
        c.on("pageerror", lambda e: errors.append(f"claude pageerror: {e}"))
        c.goto(base + "#profile"); c.wait_for_timeout(800)
        if c.evaluate("() => LT.store.mode") != "sync": errors.append("giả lập claude.ai không vào chế độ sync")
        if c.evaluate("() => LT.store.state.sessions.length") != 3: errors.append("bản claude.ai giả lập không đọc được 3 phiên từ db")
        if not c.locator("button:has-text('Cài thành ứng dụng')").count(): errors.append("Hồ sơ trên claude.ai thiếu nút Cài thành ứng dụng")
        c.fill(".merge-in", local_json); c.wait_for_timeout(500)
        pv = c.inner_text(".merge-preview")
        if f"+{n - 1} phiên" not in pv or "1 phiên trùng" not in pv: errors.append(f"xem trước gộp sai: {pv}")
        c.click("button:has-text('Gộp và gửi lên claude.ai')"); c.wait_for_timeout(2000)
        remote_n = c.evaluate("() => Object.entries(window.__db).filter(([k]) => k.startsWith('sessions-')).reduce((a, [, v]) => a + v.sessions.length, 0)")
        if remote_n != n + 2: errors.append(f"sau khi gộp, db có {remote_n} phiên, cần {n + 2}")
        if not c.evaluate("() => (window.__db.core.dataLog || []).some((e) => e.action === 'merge')"): errors.append("nhật ký gộp không được gửi lên db")
        c.screenshot(path=str(OUT / "profile_merged.png"), full_page=True); check(c, "profile merged")
        c.fill(".merge-in", local_json); c.wait_for_timeout(500)
        if "+0 phiên" not in c.inner_text(".merge-preview"): errors.append("gộp lần hai vẫn báo có phiên mới")
        c.click(".backup-row button"); c.click(".backup-row button"); c.wait_for_timeout(1500)
        if c.evaluate("() => LT.store.state.sessions.length") != 3: errors.append("khôi phục bản sao lưu không về 3 phiên")
        if c.locator(".data-log tbody tr").count() < 3: errors.append("nhật ký dữ liệu thiếu dòng (xuất, gộp, khôi phục)")
        ctx.close()
        # Mobile
        m = b.new_page(viewport={"width": 390, "height": 844})
        m.on("pageerror", lambda e: errors.append(f"mobile pageerror: {e}"))
        for route in ["forest", "roadmap", "topic-greedy", "schedule", "focus"]:
            m.goto(base + "#" + route); m.wait_for_timeout(600)
            m.screenshot(path=str(OUT / f"mobile_{route}.png"), full_page=True)
        m.click(".nav-more"); m.wait_for_timeout(200)
        m.screenshot(path=str(OUT / "mobile_more.png"))
        m.click(".nav-sheet a[data-route=profile]"); m.wait_for_timeout(300)
        if "#profile" not in m.url: errors.append("menu Thêm không mở Hồ sơ")
        # light theme
        pg.goto(base + "#forest"); pg.click("#theme-toggle"); pg.wait_for_timeout(700)
        pg.screenshot(path=str(OUT / "forest_light.png"))
        pg.goto(base + "#module-algo"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / "module_light.png"))
        b.close()
finally:
    srv.terminate()
print("ERRORS:", json.dumps(errors, ensure_ascii=False, indent=1))
