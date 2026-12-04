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
        pg.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type in ("error",) else None)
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
        # Lịch: chọn Thứ Hai, tắt K1, đặt lịch riêng cho một ngày
        pg.goto(base + "#schedule"); pg.wait_for_timeout(300)
        pg.locator(".pday").nth(0).click(); pg.wait_for_timeout(200)
        pg.locator(".ed-row[data-key=K1] input[type=checkbox]").uncheck(); pg.wait_for_timeout(200)
        plan = pg.evaluate("() => LT.store.state.settings.dayPlans['1']")
        if not plan or "K1" in plan: errors.append(f"tắt khối K1 cho Thứ Hai không lưu: {plan}")
        pg.click(".seg button:has-text('Chỉ ngày')"); pg.wait_for_timeout(200)
        pg.click(".panel .row .btn.small:has-text('1h')"); pg.wait_for_timeout(200)
        ov = pg.evaluate("() => Object.values(LT.store.state.settings.dayOverrides)")
        if not ov or ov[0].get("minutes") != 60: errors.append(f"lịch riêng theo ngày không lưu: {ov}")
        pg.screenshot(path=str(OUT / "schedule_edit.png"), full_page=True); check(pg, "schedule edit")
        # Focus: bắt đầu timer 5 phút rồi giả lập hết giờ
        pg.goto(base + "#focus"); pg.wait_for_timeout(300)
        pg.fill(".focus-form input[type=number]", "5")
        pg.click("button:has-text('Bắt đầu')"); pg.wait_for_timeout(1200)
        pg.evaluate("() => { const a = LT.store.getActive(); a.start -= 2*60000; LT.store.setActive(a); }"); pg.wait_for_timeout(1200)
        pg.screenshot(path=str(OUT / "focus_running.png"))
        pg.evaluate("() => { const a = LT.store.getActive(); a.start -= 6*60000; LT.store.setActive(a); LT.app.render(); }")
        pg.wait_for_timeout(500)
        pg.screenshot(path=str(OUT / "focus_rate.png"), full_page=True)
        pg.click("button:has-text('Lưu phiên')"); pg.wait_for_timeout(300)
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
