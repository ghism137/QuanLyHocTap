/* Router + khung ứng dụng */
(function () {
  const LT = window.LT; const { h } = LT;
  // Hash chỉ dùng tên đơn giản (#forest, #topic-greedy, #module-algo) vì claude.ai chỉ truyền #tên giữa URL và trang.
  // Tham số tạm (ví dụ khối/thời lượng cho Focus) đi qua LT.app.go(), không nằm trong hash.
  const ROUTES = ['forest', 'roadmap', 'groups', 'module', 'topic', 'focus', 'schedule', 'stats', 'tests', 'library', 'profile'];
  // Tên cũ vẫn mở được (bookmark, link trong ghi chú)
  const ALIASES = { today: 'forest', home: 'forest', config: 'schedule', settings: 'schedule', lich: 'schedule', hoso: 'profile', nhom: 'groups' };
  const NAV = [
    { sec: 'Học' },
    { r: 'forest', label: 'Rừng', icon: 'forest' },
    { r: 'roadmap', label: 'Roadmap', icon: 'map' },
    { r: 'groups', label: 'Nhóm môn', icon: 'layers', secondary: true },
    { r: 'focus', label: 'Focus', icon: 'timer' },
    { r: 'schedule', label: 'Lịch', icon: 'calendar' },
    { sec: 'Theo dõi' },
    { r: 'stats', label: 'Thống kê', icon: 'chart', secondary: true },
    { r: 'tests', label: 'Kiểm tra', icon: 'check', secondary: true },
    { r: 'library', label: 'Tài liệu', icon: 'book', secondary: true },
    { r: 'profile', label: 'Hồ sơ', icon: 'user', secondary: true, bottom: true },
  ];
  const KEYS = NAV.filter((x) => x.r).map((x) => x.r); // phím 1..9
  let current = null;
  let pending = null;

  function parseHash() {
    let raw = location.hash.replace(/^#\/?/, '') || 'forest';
    // Tương thích dạng cũ #/topic/x
    raw = raw.replace(/^topic\//, 'topic-').split('?')[0];
    let name = ALIASES[raw] || raw, params = {};
    if (raw.startsWith('topic-')) { name = 'topic'; params.id = decodeURIComponent(raw.slice(6)); }
    if (raw.startsWith('module-')) { name = 'module'; params.id = decodeURIComponent(raw.slice(7)); }
    if (!ROUTES.includes(name)) name = 'forest';
    if (pending && pending.name === name) { params = { ...params, ...pending.params }; }
    pending = null;
    return { name, params };
  }

  function go(name, params = {}) {
    pending = { name, params };
    if (location.hash === '#' + name) render(); else location.hash = name;
  }

  function applyTheme() {
    const theme = LT.store.state.settings.theme || 'dark';
    document.documentElement.dataset.theme = theme;
    document.getElementById('theme-toggle')?.replaceChildren(LT.icon(theme === 'dark' ? 'moon' : 'sun'));
  }

  function buildNav() {
    const nav = document.getElementById('sidenav');
    const item = (x, i) => h('a.nav-item' + (x.secondary ? '.secondary' : '') + (x.bottom ? '.nav-bottom' : ''), { href: '#' + x.r, 'data-route': x.r, title: `${x.label} (phím ${i + 1})` },
      LT.icon(x.icon), h('span.lbl', x.label), h('span.key', String(i + 1)));
    const sheet = h('div.nav-sheet', { id: 'nav-sheet', role: 'menu' },
      NAV.filter((x) => x.secondary).map((x) => h('a', { href: '#' + x.r, 'data-route': x.r, role: 'menuitem' }, LT.icon(x.icon), x.label)));
    const more = h('button.nav-item.nav-more', { type: 'button', 'aria-haspopup': 'menu', 'aria-controls': 'nav-sheet', onclick: () => toggleSheet() }, LT.icon('more'), h('span.lbl', 'Thêm'));
    let i = 0;
    nav.replaceChildren(...NAV.map((x) => (x.sec ? h('div.nav-sec', x.sec) : item(x, i++))), more, sheet);
    document.body.append(h('div.sheet-backdrop', { onclick: () => toggleSheet(false) }));
  }
  function toggleSheet(open = !document.body.classList.contains('sheet-open')) {
    document.body.classList.toggle('sheet-open', open);
    document.querySelector('.nav-more')?.setAttribute('aria-expanded', String(open));
  }

  function ticker() {
    const el = document.getElementById('ticker'); if (!el) return;
    const P = LT.progress, A = LT.analytics;
    const tl = P.timeline();
    const wk = A.metrics(A.lastDays(7));
    const today = A.lastDays(1).reduce((a, s) => a + (s.actual || 0), 0);
    const tc = P.topicCounts();
    const active = LT.store.getActive();
    const items = [
      tl.phase?.manual ? ['Giai đoạn', tl.phase.id] : tl.week > 0 ? ['Tuần', String(tl.week).padStart(2, '0') + (tl.phase ? ' · ' + tl.phase.id : '')] : ['Bắt đầu sau', `${-tl.days} ngày`],
      ['Hôm nay', `${LT.fmtMin(today)}/${LT.fmtMin(P.targetMinutes())}`],
      ['7 ngày', `${wk.H.toFixed(1)}h`],
      ['Hiệu dụng', `${wk.Heff.toFixed(1)}h`],
      ['Đang học', `${tc.learning} chủ đề`],
      ['Xong', `${tc.done + tc.skip}/${tc.total}`],
    ];
    el.replaceChildren(...items.map(([k, v]) => h('span.tk', k + ' ', h('b', v))));
    if (active && !active.phase) {
      const left = active.planned * 60 - (Date.now() - active.start) / 1000;
      el.prepend(h('a.tk', { href: '#focus', title: 'Đang có phiên Focus' }, '⏱ ', h('b.green', left > 0 ? LT.fmtClock(left) : 'xong')));
    }
    const brand = document.getElementById('brand-name');
    if (brand) brand.textContent = LT.store.state.settings.name || 'ghism';
  }

  function render() {
    const { name, params } = parseHash();
    const root = document.getElementById('view');
    if (current && LT.views[current]?.destroy) LT.views[current].destroy();
    current = name;
    root.replaceChildren();
    toggleSheet(false);
    const navRoute = name === 'topic' || name === 'module' ? 'roadmap' : name;
    document.querySelectorAll('#sidenav [data-route]').forEach((a) => {
      const on = a.dataset.route === navRoute;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const sec = NAV.find((x) => x.r === navRoute)?.secondary;
    document.querySelector('.nav-more')?.classList.toggle('active', !!sec);
    try { LT.views[name].render(root, params); }
    catch (e) { console.error(e); root.append(h('div.empty', 'Lỗi khi hiển thị trang: ' + (e.message || e))); }
    const title = LT.views[name]?.title;
    document.title = (title ? title + ' · ' : '') + 'QuanLyHocTap';
    ticker();
  }

  function setBadge() {
    const b = document.getElementById('storage-badge');
    const m = LT.store.mode, err = LT.store.lastError;
    const TXT = { sync: 'SYNC', connecting: 'SYNC…', error: 'SYNC !', local: 'LOCAL' };
    b.textContent = TXT[m] || 'LOCAL';
    b.classList.toggle('sync', m === 'sync');
    b.classList.toggle('warn', m === 'connecting' || m === 'error');
    const where = LT.store.backend === 'firebase' ? `Firebase (${LT.cloud?.user?.email || 'Google'})` : 'tài khoản claude.ai';
    b.title = m === 'sync' ? 'Đồng bộ theo ' + where
      : m === 'connecting' ? `Đang kết nối ${where}; thay đổi vẫn được giữ và sẽ gửi khi kết nối xong` + (err ? ` (${err})` : '')
      : m === 'error' ? `Chưa gửi được lên ${where}, sẽ thử lại: ` + err
      : LT.cloud?.configured ? 'Chỉ lưu trên trình duyệt này: vào Hồ sơ → Đồng bộ để đăng nhập Google' : 'Chỉ lưu trên trình duyệt này';
    b.style.cursor = m === 'local' && LT.cloud?.configured ? 'pointer' : '';
    b.onclick = m === 'local' && LT.cloud?.configured ? () => { location.hash = '#profile'; } : null;
  }

  // Dữ liệu đổi từ nơi khác (tab/app khác): vẽ lại, nhưng không cắt ngang khi đang gõ
  let redrawLater = false;
  const typing = () => !!document.activeElement?.closest?.('input[type=text], input[type=url], input[type=number], input[type=time], input[type=date], select, textarea');
  LT.store.onChange((names, info) => {
    if (!info?.remote) return;
    applyTheme();
    if (typing()) redrawLater = true; else render();
  });
  document.addEventListener('focusout', () => { if (redrawLater) { redrawLater = false; setTimeout(() => { if (!typing()) render(); else redrawLater = true; }, 0); } });
  // Trang Hồ sơ hiện trạng thái đồng bộ: vẽ lại khi trạng thái đổi
  LT.store.onStatus(() => { setBadge(); if (/^#profile\b/.test(location.hash) && !typing()) render(); });

  LT.app = { render, applyTheme, go, ticker };

  buildNav();
  const themeBtn = document.getElementById('theme-toggle');
  themeBtn.addEventListener('click', () => {
    LT.store.setSetting('theme', LT.store.state.settings.theme === 'light' ? 'dark' : 'light'); applyTheme();
  });
  window.addEventListener('hashchange', () => { render(); document.getElementById('view').scrollTop = 0; });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleSheet(false);
    if (e.target.closest('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
    const r = KEYS[Number(e.key) - 1];
    if (r) location.hash = r;
  });
  setInterval(ticker, 15000);

  // Khởi động: hiển thị ngay bằng dữ liệu local, rồi hiển thị lại khi đồng bộ xong.
  // (lần đọc db đầu tiên nếu có thay đổi sẽ báo qua onChange ở trên và vẽ lại)
  const ready = LT.store.init(); // đọc localStorage ngay, db ở nền
  applyTheme();
  render();
  setBadge();
  ready.then(() => { setBadge(); applyTheme(); });
})();
