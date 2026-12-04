/* Hồ sơ: tên, thống kê tích luỹ, hướng nghề (role), giao diện, dữ liệu (xuất/nhập/xoá). */
(function () {
  const LT = window.LT; const { h } = LT;

  const ROLES = [
    { id: 'ai', name: 'AI Engineer', desc: 'Ưu tiên ML/AI và toán cho ML. Giảm trọng số Data system design (×0.5) và SQL (×0.7).' },
    { id: 'de', name: 'Data Engineer', desc: 'Ưu tiên hệ thống dữ liệu và SQL. Giảm trọng số Deep learning, LLM, ML system design, Thuật toán cho AI (×0.5) và Tối ưu (×0.6).' },
    { id: 'both', name: 'Chưa chọn', desc: 'Mọi module có trọng số như nhau.' },
  ];

  function streaks() {
    const byDay = LT.analytics.minutesByDay();
    const days = Object.keys(byDay).filter((k) => byDay[k] > 0).sort();
    let best = 0, run = 0, prev = null;
    for (const k of days) { run = prev && LT.daysBetween(LT.parseDay(prev), LT.parseDay(k)) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = k; }
    let cur = 0; let d = LT.parseDay(LT.dayKey());
    if (!byDay[LT.dayKey(d)]) d = LT.addDays(d, -1);
    while (byDay[LT.dayKey(d)] > 0) { cur++; d = LT.addDays(d, -1); }
    return { cur, best };
  }

  LT.views.profile = {
    title: 'Hồ sơ',
    render(root) {
      const S = LT.store, P = LT.progress, A = LT.analytics;
      const st = S.state.settings;
      const all = S.state.sessions;
      const m = A.metrics(all);
      const alive = all.filter((s) => s.completed).length;
      const sk = streaks();
      const topics = LT.data.subjects.flatMap((s) => P.allTopics(s.id));
      const topicsDone = topics.filter((t) => ['done', 'skip'].includes(S.topic(t.id).status)).length;
      const ac = Object.values(S.state.problems).filter((p) => p.status === 'ac' || p.status === 'hint').length;
      const tl = P.timeline();
      const start = LT.parseDay(st.startDate);
      const name = st.name || 'ghism';

      // ---------- hero ----------
      const avatar = h('div.avatar', { 'aria-hidden': 'true' }, name.slice(0, 2).toUpperCase());
      const nameInput = h('input', { type: 'text', value: name, maxlength: 32, 'aria-label': 'Tên hiển thị', style: { fontSize: '18px', fontWeight: 650, width: '100%', maxWidth: '280px' },
        onchange: (e) => { const v = e.target.value.trim() || 'ghism'; S.setSetting('name', v); avatar.textContent = v.slice(0, 2).toUpperCase(); LT.app.ticker(); LT.toast('Đã đổi tên'); } });
      const role = ROLES.find((r) => r.id === st.career) || ROLES[2];
      const hero = h('div.panel', h('div.profile-hero', avatar,
        h('div', { style: { flex: 1, minWidth: '220px' } }, nameInput,
          h('div.dim', { style: { marginTop: '4px' } }, `Bắt đầu lộ trình ${start.toLocaleDateString('vi-VN')}`, tl.week > 0 ? ` · tuần ${tl.week}` : ` · còn ${-tl.days} ngày`, ` · hướng ${role.name}`)),
        h('span.storage-badge' + (S.mode === 'sync' ? '.sync' : ''), S.mode === 'sync' ? 'SYNC' : 'LOCAL')));

      const kpi = (l, v, sub) => h('div.panel.kpi', h('div.label', l), h('div.stat', v, sub ? h('small', ' ' + sub) : null));
      const kpis = h('div.grid.g3',
        kpi('Tổng giờ học', `${m.H.toFixed(1)}h`, `${m.count} phiên`),
        kpi('Giờ hiệu dụng', `${m.Heff.toFixed(1)}h`, m.eff != null ? `hiệu suất ${LT.pct(m.eff)}` : ''),
        kpi('Cây đã trồng', String(alive), all.length - alive ? `· ${all.length - alive} chết` : ''),
        kpi('Chuỗi ngày học', `${sk.cur}`, `ngày · dài nhất ${sk.best}`),
        kpi('Chủ đề xong', String(topicsDone), `/ ${topics.length}`),
        kpi('Bài đã AC', String(ac), `· ${S.state.tests.length} lần kiểm tra`));

      // ---------- hướng nghề ----------
      const roleCards = h('div.role-cards', { role: 'radiogroup', 'aria-label': 'Hướng nghề' }, ROLES.map((r) => h('label.role' + (st.career === r.id ? '.on' : ''),
        h('input', { type: 'radio', name: 'career', value: r.id, checked: st.career === r.id, onchange: () => { S.setSetting('career', r.id); LT.toast(`Hướng nghề: ${r.name}`); LT.app.render(); } }),
        h('b', r.name), h('span', r.desc))));

      // ---------- tuỳ chọn ----------
      const themeSeg = h('div.seg', [['dark', 'Tối'], ['light', 'Sáng']].map(([v, l]) => h('button' + ((st.theme || 'dark') === v ? '.on' : ''), { type: 'button', onclick: () => { S.setSetting('theme', v); LT.app.applyTheme(); LT.app.render(); } }, l)));
      const prefs = h('div.panel', h('h2', 'Tuỳ chọn'),
        h('div.row', { style: { alignItems: 'flex-end', gap: '24px' } },
          h('div.field', h('span.label', 'Giao diện'), themeSeg),
          h('label.field', h('span.label', 'Trọng số alpha (checkpoint / bài tập)'),
            h('input', { type: 'number', min: 0, max: 1, step: 0.05, value: st.alpha ?? 0.6, style: { width: '90px' }, onchange: (e) => S.setSetting('alpha', LT.clamp(Number(e.target.value), 0, 1)) }))),
        h('p.faint', { style: { fontSize: '12px', marginBottom: 0 } }, 'Tiến độ chủ đề p = α × (checkpoint đạt) + (1 − α) × (điểm bài cốt lõi).'));

      // ---------- dữ liệu ----------
      const fileIn = h('input', { type: 'file', accept: 'application/json', style: { display: 'none' }, onchange: async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try { S.importJSON(await f.text()); LT.toast('Đã nhập dữ liệu'); LT.app.applyTheme(); LT.app.render(); }
        catch (err) { LT.toast('Không nhập được: ' + err.message); }
      } });
      // Tải file bị chặn trong khung artifact của claude.ai → luôn có thêm nút sao chép và ô hiển thị JSON.
      const exportBox = h('textarea', { readonly: true, style: { display: 'none', minHeight: '120px', marginTop: '8px' } });
      const exportBtn = h('button.btn', { type: 'button', onclick: () => {
        try {
          const blob = new Blob([S.exportJSON()], { type: 'application/json' });
          const a = h('a', { href: URL.createObjectURL(blob), download: `quanlyhoctap-${LT.dayKey()}.json` });
          document.body.append(a); a.click(); a.remove();
        } catch { /* bị chặn: dùng nút sao chép */ }
      } }, '⇩ Tải JSON');
      const copyBtn = h('button.btn', { type: 'button', onclick: async () => {
        const text = S.exportJSON();
        exportBox.value = text; exportBox.style.display = 'block';
        try { await navigator.clipboard.writeText(text); LT.toast('Đã sao chép JSON — dán vào một file .json để lưu'); }
        catch { exportBox.select(); LT.toast('Không sao chép tự động được: chọn nội dung trong ô và sao chép tay'); }
      } }, '⧉ Sao chép JSON');
      const data = h('div.panel', h('h2', 'Dữ liệu'),
        h('p', { style: { marginTop: 0 } }, 'Đang lưu: ', S.mode === 'sync' ? h('b.green', 'đồng bộ theo tài khoản claude.ai') : h('b.amber', 'chỉ trong trình duyệt này (localStorage)')),
        h('p.dim', { style: { fontSize: '13px' } }, 'Nên xuất JSON định kỳ để sao lưu. Nhập JSON sẽ ghi đè toàn bộ dữ liệu hiện tại.'),
        h('div.row', exportBtn, copyBtn, h('button.btn', { type: 'button', onclick: () => fileIn.click() }, '⇧ Nhập JSON'), fileIn), exportBox);
      const danger = h('div.panel.danger-zone', h('h2', 'Vùng nguy hiểm'),
        h('p.dim', { style: { marginTop: 0, fontSize: '13px' } }, 'Xoá mọi tiến độ, ghi chú, phiên học và cài đặt. Không hoàn tác được — hãy xuất JSON trước.'),
        LT.confirmButton('Xoá toàn bộ dữ liệu', 'Bấm lần nữa để xoá vĩnh viễn', () => { S.importJSON(JSON.stringify({ app: 'QuanLyHocTap', docs: { core: {}, notes: {} } })); LT.toast('Đã xoá dữ liệu'); LT.app.applyTheme(); LT.app.render(); }, 'btn.danger'));

      root.append(h('div.page-head', h('h1', 'Hồ sơ')),
        hero, h('div.gap-m'), kpis, h('div.gap-m'),
        h('div.panel', h('div.panel-head', h('h2', 'Hướng nghề'), h('a.dim', { href: '#tests' }, 'xem độ ưu tiên')),
          h('p.dim', { style: { marginTop: 0, fontSize: '13px' } }, 'Ảnh hưởng tới trọng số w_m khi tính độ ưu tiên học tiếp ở màn Kiểm tra.'), roleCards),
        h('div.gap-m'),
        h('div.grid.g2', { style: { alignItems: 'start' } }, h('div.stack', prefs, danger), data));
    },
  };
})();
