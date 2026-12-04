/* Router + khung ứng dụng */
(function () {
  const LT = window.LT; const { h } = LT;
  // Hash chỉ dùng tên đơn giản (#today, #topic-greedy) vì claude.ai chỉ truyền #tên giữa URL và trang.
  // Tham số tạm (ví dụ khối/thời lượng cho Focus) đi qua LT.app.go(), không nằm trong hash.
  const ROUTES = ['today', 'roadmap', 'focus', 'stats', 'tests', 'library', 'config', 'topic'];
  let current = null;
  let pending = null;

  function parseHash() {
    let raw = location.hash.replace(/^#\/?/, '') || 'today';
    // Tương thích dạng cũ #/topic/x và #/settings
    raw = raw.replace(/^topic\//, 'topic-').replace(/^settings$/, 'config').split('?')[0];
    let name = raw, params = {};
    if (raw.startsWith('topic-')) { name = 'topic'; params.id = decodeURIComponent(raw.slice(6)); }
    if (!ROUTES.includes(name)) name = 'today';
    if (pending && pending.name === name) { params = { ...params, ...pending.params }; }
    pending = null;
    return { name, params };
  }

  function go(name, params = {}) {
    pending = { name, params };
    if (location.hash === '#' + name) render(); else location.hash = name;
  }

  function applyTheme() {
    document.documentElement.dataset.theme = LT.store.state.settings.theme || 'dark';
  }

  function ticker() {
    const el = document.getElementById('ticker'); if (!el) return;
    const P = LT.progress, A = LT.analytics;
    const tl = P.timeline();
    const wk = A.metrics(A.lastDays(7));
    const today = A.lastDays(1).reduce((a, s) => a + (s.actual || 0), 0);
    const pace = P.pace('algo');
    const active = LT.store.getActive();
    const items = [
      ['WK', tl.week > 0 ? String(tl.week).padStart(2, '0') : '—'],
      ['PHASE', tl.phase ? tl.phase.id : '—'],
      ['TODAY', `${LT.fmtMin(today)}/${LT.fmtMin(P.targetMinutes())}`],
      ['H7', `${wk.H.toFixed(1)}h`],
      ['HEFF7', `${wk.Heff.toFixed(1)}h`],
      ['ALGO.P', LT.pct(pace.P)],
      ['ρ', pace.rho == null ? '—' : pace.rho.toFixed(2)],
    ];
    el.replaceChildren(...items.map(([k, v]) => h('span.tk', k + ' ', h('b', v))));
    if (active && !active.phase) {
      const left = active.planned * 60 - (Date.now() - active.start) / 1000;
      el.prepend(h('a.tk', { href: '#focus' }, '⏱ ', h('b.green', left > 0 ? LT.fmtClock(left) : 'xong')));
    }
  }

  function render() {
    const { name, params } = parseHash();
    const root = document.getElementById('view');
    if (current && LT.views[current]?.destroy) LT.views[current].destroy();
    current = name;
    root.replaceChildren();
    document.querySelectorAll('#sidenav a').forEach((a) => a.classList.toggle('active', a.dataset.route === name || (name === 'topic' && a.dataset.route === 'roadmap')));
    try { LT.views[name].render(root, params); }
    catch (e) { console.error(e); root.append(h('div.empty', 'Lỗi khi hiển thị trang: ' + (e.message || e))); }
    ticker();
  }

  function setBadge() {
    const b = document.getElementById('storage-badge');
    const sync = LT.store.mode === 'sync';
    b.textContent = sync ? 'SYNC' : 'LOCAL';
    b.classList.toggle('sync', sync);
    b.title = sync ? 'Đồng bộ theo tài khoản claude.ai' : 'Lưu trong trình duyệt này';
  }

  LT.app = { render, applyTheme, go };

  window.addEventListener('hashchange', () => { render(); document.getElementById('view').scrollTop = 0; });
  document.getElementById('theme-toggle').addEventListener('click', () => {
    LT.store.setSetting('theme', LT.store.state.settings.theme === 'light' ? 'dark' : 'light'); applyTheme();
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
    const map = { 1: 'today', 2: 'roadmap', 3: 'focus', 4: 'stats', 5: 'tests', 6: 'library', 7: 'config' };
    if (map[e.key]) location.hash = map[e.key];
  });
  setInterval(ticker, 15000);

  // Khởi động: hiển thị ngay bằng dữ liệu local, rồi hiển thị lại khi đồng bộ xong.
  LT.store.init().then((synced) => { setBadge(); applyTheme(); if (synced) render(); });
  applyTheme();
  render();
})();
