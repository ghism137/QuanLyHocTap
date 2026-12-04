"""Smoke test: mở từng màn, bắt lỗi console, thao tác cơ bản, chụp ảnh."""
import subprocess, sys, time, json
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO = Path(sys.argv[1])
OUT = Path(sys.argv[2]); OUT.mkdir(exist_ok=True)
srv = subprocess.Popen([sys.executable, "-m", "http.server", "8765"], cwd=REPO, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
errors = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1366, "height": 900})
        pg.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type in ("error",) else None)
        pg.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        base = "http://localhost:8765/index.html"
        pg.goto(base + "#today"); pg.wait_for_timeout(600)
        # Seed vài phiên học + trạng thái để các biểu đồ có dữ liệu
        pg.evaluate("""() => {
          const S = LT.store; const now = Date.now();
          const mk = (dAgo, hr, min, focus, done, block) => { const d = new Date(); d.setDate(d.getDate()-dAgo); d.setHours(hr,0,0,0);
            S.addSession({start:+d, end:+d+min*60000, planned:min, actual: done?min:Math.round(min/2), block, topic:'greedy', completed:done, focus, distractions: done?1:4, leaves:0}); };
          for (let i=0;i<20;i++) mk(i, i%3===0?8:20, [25,50,80][i%3], 1+(i%5), i%4!==0, ['K1','K2','K3'][i%3]);
          S.setTopicStatus('env','done'); S.setTopicStatus('complexity','done'); S.setTopicStatus('greedy','learning');
          S.setProblem('cses-1629',{status:'ac'}); S.setProblem('cses-1630',{status:'hint'});
          S.setCheckpoint('greedy','CP1',{done:true, evidence:'ghi chú'});
          S.addTest({subject:'t0', date:'2026-12-10', c:1.5}); S.addTest({subject:'algo', date:'2026-12-10', c:2});
        }""")
        for route in ["today", "roadmap", "topic-greedy", "focus", "stats", "tests", "library", "config"]:
            pg.goto(base + "#" + route); pg.evaluate("LT.app.render()"); pg.wait_for_timeout(500)
            pg.screenshot(path=str(OUT / f"{route.replace('/', '_')}.png"), full_page=True)
            txt = pg.inner_text("#view")
            if "Lỗi khi hiển thị" in txt: errors.append(f"render error on {route}: {txt[:200]}")
        # Tabs của chủ đề
        pg.goto(base + "#topic-greedy"); pg.wait_for_timeout(400)
        for tab in ["Dạng bài", "Bài tập", "Checkpoint", "C++ / Python", "Ghi chú", "Hỏi Claude"]:
            pg.click(f"text={tab}"); pg.wait_for_timeout(250)
            pg.screenshot(path=str(OUT / f"topic_tab_{tab.replace(' ', '').replace('/', '')}.png"), full_page=True)
        # Focus: bắt đầu timer 5 phút rồi giả lập hết giờ
        pg.goto(base + "#focus"); pg.wait_for_timeout(300)
        pg.fill("input[type=number]", "5")
        pg.click("text=▶ Bắt đầu"); pg.wait_for_timeout(1200)
        pg.screenshot(path=str(OUT / "focus_running.png"))
        pg.evaluate("() => { const a = LT.store.getActive(); a.start -= 6*60000; LT.store.setActive(a); LT.app.render(); }")
        pg.wait_for_timeout(500)
        pg.screenshot(path=str(OUT / "focus_rate.png"), full_page=True)
        pg.click("text=Lưu phiên"); pg.wait_for_timeout(300)
        # Nút Focus trên trang Hôm nay chuyển sang Focus kèm khối
        pg.goto(base + "#today"); pg.evaluate("LT.app.render()"); pg.wait_for_timeout(300)
        pg.locator("button:has-text('▶ Focus')").nth(1).click(); pg.wait_for_timeout(300)
        if "#focus" not in pg.url: errors.append("nút Focus không chuyển trang: " + pg.url)
        n = pg.evaluate("() => LT.store.state.sessions.length")
        print("sessions after save:", n)
        # Reload: dữ liệu còn trong localStorage
        pg.reload(); pg.wait_for_timeout(600)
        n2 = pg.evaluate("() => LT.store.state.sessions.length")
        print("sessions after reload:", n2)
        # Mobile
        m = b.new_page(viewport={"width": 390, "height": 844})
        m.on("pageerror", lambda e: errors.append(f"mobile pageerror: {e}"))
        m.goto(base + "#today"); m.wait_for_timeout(600)
        m.screenshot(path=str(OUT / "mobile_today.png"), full_page=True)
        m.goto(base + "#topic-greedy"); m.wait_for_timeout(400)
        m.screenshot(path=str(OUT / "mobile_topic.png"), full_page=True)
        # light theme
        pg.goto(base + "#roadmap"); pg.click("#theme-toggle"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / "roadmap_light.png"))
        b.close()
finally:
    srv.terminate()
print("ERRORS:", json.dumps(errors, ensure_ascii=False, indent=1))
