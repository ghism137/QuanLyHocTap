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
        h('button.storage-badge' + (S.mode === 'sync' ? '.sync' : ''), { type: 'button', title: 'Bấm để đồng bộ', onclick: () => LT.app.openSync() }, S.mode === 'sync' ? 'SYNC' : S.mode === 'local' ? 'LOCAL' : 'SYNC…')));

      const kpi = (l, v, sub) => h('div.panel.kpi', h('div.label', l), h('div.stat', v, sub ? h('small', ' ' + sub) : null));
      const kpis = h('div.grid.g3',
        kpi('Tổng giờ học', `${m.H.toFixed(1)}h`, `${m.count} phiên`),
        kpi('Giờ hiệu dụng', `${m.Heff.toFixed(1)}h`, m.eff != null ? `hiệu suất ${LT.pct(m.eff)}` : ''),
        kpi('Cây đã trồng', String(all.reduce((a, s) => a + LT.forest.treeCount(s), 0)), all.length - alive ? `· ${all.length - alive} chết` : ''),
        kpi('Chuỗi ngày học', `${sk.cur}`, `ngày · dài nhất ${sk.best}`),
        kpi('Chủ đề xong', String(topicsDone), `/ ${topics.length}`),
        kpi('Bài đã AC', String(ac), `· ${S.state.tests.length} lần kiểm tra`));

      // ---------- hướng nghề ----------
      const roleCards = h('div.role-cards', { role: 'radiogroup', 'aria-label': 'Hướng nghề' }, ROLES.map((r) => h('label.role' + (st.career === r.id ? '.on' : ''),
        h('input', { type: 'radio', name: 'career', value: r.id, checked: st.career === r.id, onchange: () => { S.setSetting('career', r.id); LT.toast(`Hướng nghề: ${r.name}`); LT.app.render(); } }),
        h('b', r.name), h('span', r.desc))));

      // ---------- bộ sưu tập cây ----------
      const F = LT.forest;
      const planted = {};
      for (const s of all) if (s.completed) planted[F.treeOf(s)] = (planted[F.treeOf(s)] || 0) + F.treeCount(s);
      const kinds = F.TREES.filter((t) => planted[t.id]).length;
      const collection = h('div.panel',
        h('div.panel-head', h('h2', 'Bộ sưu tập cây'), h('span.mono.dim', `${kinds}/${F.TREES.length} loài`)),
        h('p.dim', { style: { marginTop: 0, fontSize: '13px' } }, '7 màu × 3 loài. Chọn loài khi bắt đầu Focus; cây mặc định của từng khối đặt ở Lịch.'),
        h('div.collection', F.COLORS.map((c) => h('div.tp-row', h('span.tp-color', h('i.tp-dot.tc-' + c.id), c.name),
          F.TREES.filter((t) => t.color === c.id).map((t) => h('div.col-item' + (planted[t.id] ? '' : '.none'), { title: `${t.name} · ${c.name} · ${t.kind === 'flower' ? 'hoa' : 'cây'}` },
            F.miniTree(t.id, false, 36), h('div', h('div.nm', t.name), h('div.cnt', planted[t.id] ? `×${planted[t.id]}` : 'chưa trồng'))))))));

      // ---------- tuỳ chọn ----------
      const themeSeg = h('div.seg', [['dark', 'Tối'], ['light', 'Sáng']].map(([v, l]) => h('button' + ((st.theme || 'dark') === v ? '.on' : ''), { type: 'button', onclick: () => { S.setSetting('theme', v); LT.app.applyTheme(); LT.app.render(); } }, l)));
      const prefs = h('div.panel', h('h2', 'Tuỳ chọn'),
        h('div.row', { style: { alignItems: 'flex-end', gap: '24px' } },
          h('div.field', h('span.label', 'Giao diện'), themeSeg),
          h('label.field', h('span.label', 'Trọng số alpha (checkpoint / bài tập)'),
            h('input', { type: 'number', min: 0, max: 1, step: 0.05, value: st.alpha ?? 0.6, style: { width: '90px' }, onchange: (e) => S.setSetting('alpha', LT.clamp(Number(e.target.value), 0, 1)) }))),
        h('p.faint', { style: { fontSize: '12px', marginBottom: 0 } }, 'Tiến độ chủ đề p = α × (checkpoint đạt) + (1 − α) × (điểm bài cốt lõi).'));

      // ---------- đồng bộ: claude.ai hoặc Firebase ----------
      const C = LT.cloud;
      const syncPanel = h('div.panel', h('div.panel-head', h('h2', 'Đồng bộ'), h('span.mono.dim', S.backend === 'claude' ? 'claude.ai' : S.backend === 'firebase' ? 'Firebase' : 'chỉ trên máy')),
        S.backend === 'claude'
          ? h('p.dim', 'Đang chạy trên claude.ai: dữ liệu tự đồng bộ theo tài khoản claude.ai.')
          : !C || !C.configured
            ? h('div', h('p.dim', 'Bản này chỉ lưu trong trình duyệt. Để đồng bộ khi chạy ngoài claude.ai (localhost, AI Studio, trang web riêng), điền cấu hình Firebase vào js/firebase-config.js (xem docs/firebase.md).'))
            : C.user
              ? h('div.row', { style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center' } },
                  h('span', 'Đăng nhập: ', h('b', C.user.email || C.user.uid)),
                  h('span.mono.' + (S.mode === 'sync' ? 'st-done' : 'dim'), S.mode === 'sync' ? 'đã đồng bộ' : S.mode === 'connecting' ? 'đang kết nối…' : S.mode === 'error' ? 'lỗi: ' + S.lastError : S.mode),
                  h('span.spacer'),
                  LT.confirmButton('Đăng xuất', 'Bấm lần nữa để đăng xuất', async () => { await C.signOut(); LT.toast('Đã đăng xuất: dữ liệu trên máy vẫn giữ'); LT.app.render(); }, 'btn.small.ghost'))
              : h('div',
                  h('p.dim', 'Đăng nhập Google để lưu dữ liệu lên Firebase và dùng chung trên mọi máy. Dữ liệu đang có trên máy này sẽ được gộp lên.'),
                  C.lastError ? h('p.red', { style: { fontSize: '12px' } }, 'Lần trước lỗi: ' + C.lastError) : null,
                  h('button.btn.cta', { type: 'button', onclick: async (e) => {
                    e.target.disabled = true;
                    try { await C.signIn(); LT.toast('Đã đăng nhập, đang đồng bộ…'); LT.app.render(); }
                    catch (err) { LT.toast('Không đăng nhập được: ' + (err.code || err.message)); e.target.disabled = false; }
                  } }, 'Đăng nhập Google')));

      // ---------- dữ liệu: xuất, gộp, sao lưu ----------
      const sync = S.mode === 'sync';
      const where = S.backend === 'firebase' ? 'Firebase' : 'claude.ai';
      // Tải file bị chặn trong khung artifact của claude.ai → luôn có thêm nút sao chép và ô hiển thị JSON.
      const exportBox = h('textarea', { readonly: true, style: { display: 'none', minHeight: '100px', marginTop: '8px' } });
      const exportBtn = h('button.btn', { type: 'button', onclick: () => {
        try {
          const blob = new Blob([S.exportJSON(true)], { type: 'application/json' });
          const a = h('a', { href: URL.createObjectURL(blob), download: `quanlyhoctap-${LT.dayKey()}.json` });
          document.body.append(a); a.click(); a.remove();
        } catch { /* bị chặn: dùng nút sao chép */ }
      } }, '⇩ Tải JSON');
      const copyBtn = h('button.btn', { type: 'button', onclick: async () => {
        const text = S.exportJSON(true);
        exportBox.value = text; exportBox.style.display = 'block';
        try { await navigator.clipboard.writeText(text); LT.toast('Đã sao chép JSON — dán vào ô Gộp ở bản kia, hoặc lưu thành file .json'); }
        catch { exportBox.select(); LT.toast('Không sao chép tự động được: chọn nội dung trong ô và sao chép tay'); }
      } }, '⧉ Sao chép JSON');

      // Gộp: dán JSON (hoặc chọn file) → xem trước → gộp. Trên claude.ai, gộp xong là tự gửi lên tài khoản.
      const mergeIn = h('textarea.merge-in', { placeholder: 'Dán JSON đã sao chép từ bản kia (hoặc chọn file .json)…', 'aria-label': 'JSON cần gộp', style: { minHeight: '90px' } });
      const preview = h('div.merge-preview.dim', 'Dán JSON để xem trước những gì sẽ được thêm.');
      const mergeBtn = h('button.btn.cta', { type: 'button', disabled: true, onclick: () => {
        try {
          const r = S.mergeJSON(mergeIn.value);
          LT.app.applyTheme(); LT.app.render();
          LT.toast(`Đã gộp: ${r.summary}` + (sync ? ` — đang gửi lên ${where}…` : ''));
          if (sync) waitSynced();
        } catch (err) { LT.toast('Không gộp được: ' + err.message); }
      } }, sync ? `Gộp và gửi lên ${where}` : 'Gộp vào dữ liệu trên máy');
      const overwriteBtn = LT.confirmButton('Ghi đè toàn bộ bằng JSON này', 'Bấm lần nữa: thay hết dữ liệu hiện tại', () => {
        try { S.importJSON(mergeIn.value); LT.toast('Đã ghi đè dữ liệu (có bản sao lưu để khôi phục)'); LT.app.applyTheme(); LT.app.render(); if (sync) waitSynced(); }
        catch (err) { LT.toast('Không nhập được: ' + err.message); }
      }, 'btn.small.ghost');
      overwriteBtn.disabled = true;
      const doPreview = () => {
        const text = mergeIn.value.trim();
        mergeBtn.disabled = overwriteBtn.disabled = true;
        if (!text) { preview.className = 'merge-preview dim'; preview.textContent = 'Dán JSON để xem trước những gì sẽ được thêm.'; return; }
        try {
          const p = S.previewMerge(text);
          preview.className = 'merge-preview';
          preview.replaceChildren(h('b', 'Sẽ gộp: '), p.summary,
            p.exportedAt ? h('div.faint', `Bản xuất ${p.from ? 'từ ' + p.from + ' ' : ''}lúc ${new Date(p.exportedAt).toLocaleString('vi-VN')}`) : null);
          mergeBtn.disabled = overwriteBtn.disabled = false;
        } catch (err) { preview.className = 'merge-preview red'; preview.textContent = 'JSON không hợp lệ: ' + err.message; }
      };
      mergeIn.addEventListener('input', LT.debounce(doPreview, 250));
      const fileIn = h('input', { type: 'file', accept: 'application/json,.json', style: { display: 'none' }, onchange: async (e) => {
        const f = e.target.files[0]; if (!f) return;
        mergeIn.value = await f.text(); doPreview(); e.target.value = '';
      } });
      function waitSynced(t0 = Date.now()) {
        if (!S.syncPending) return LT.toast(`Đã gửi lên ${where} ✓`);
        if (Date.now() - t0 > 20000) return LT.toast(`Chưa gửi xong lên ${where} — dữ liệu vẫn ở trên máy, sẽ thử lại khi có thay đổi tiếp`);
        setTimeout(() => waitSynced(t0), 500);
      }

      const bk = S.backupInfo();
      const backupRow = bk ? h('div.row.backup-row', h('span.dim', `Bản sao lưu ${bk.reason} (${new Date(bk.at).toLocaleString('vi-VN')}), chỉ trên thiết bị này.`),
        LT.confirmButton('Khôi phục', 'Bấm lần nữa để khôi phục', () => {
          try { S.restoreBackup(); LT.toast('Đã khôi phục bản sao lưu'); LT.app.applyTheme(); LT.app.render(); if (sync) waitSynced(); }
          catch (err) { LT.toast('Không khôi phục được: ' + err.message); }
        }, 'btn.small')) : null;

      const data = h('div.panel', h('h2', 'Dữ liệu'),
        h('p', { style: { marginTop: 0 } }, 'Đang lưu: ', sync ? h('b.green', S.backend === 'firebase' ? `đồng bộ qua Firebase (${LT.cloud?.user?.email || 'Google'})` : 'đồng bộ theo tài khoản claude.ai') : h('b.amber', 'chỉ trong trình duyệt này (localStorage)')),
        h('div.label', 'Xuất'),
        h('div.row', exportBtn, copyBtn), exportBox,
        h('div.gap-m'),
        h('div.label', 'Gộp dữ liệu từ nơi khác'),
        h('p.dim', { style: { fontSize: '13px', margin: '0 0 8px' } }, sync
          ? 'Ở bản chạy trên máy: Hồ sơ → Sao chép JSON, rồi dán vào đây. Phiên học trùng được bỏ qua nên gộp nhiều lần vẫn an toàn.'
          : 'Ở bản trên claude.ai: Hồ sơ → Sao chép JSON, rồi dán vào đây. Muốn đưa dữ liệu máy này lên claude.ai thì làm chiều ngược lại: Sao chép JSON ở đây, dán vào ô Gộp trên claude.ai.'),
        mergeIn, preview,
        h('div.row', { style: { marginTop: '8px' } }, h('button.btn', { type: 'button', onclick: () => fileIn.click() }, '⇧ Chọn file…'), fileIn, h('span.spacer'), overwriteBtn, mergeBtn),
        backupRow ? [h('hr'), backupRow] : null);

      // ---------- nhật ký dữ liệu ----------
      const ACT = { export: 'Xuất', merge: 'Gộp', import: 'Ghi đè', restore: 'Khôi phục', reset: 'Xoá' };
      const log = [...(S.state.dataLog || [])].reverse();
      const logPanel = h('div.panel',
        h('div.panel-head', h('h2', 'Nhật ký dữ liệu'), h('span.mono.dim', `${log.length} dòng`)),
        log.length ? h('div.table-wrap', h('table.data-log', h('thead', h('tr', h('th', 'Lúc'), h('th', 'Ở đâu'), h('th', 'Thao tác'), h('th', 'Chi tiết'))),
          h('tbody', log.slice(0, 30).map((e) => h('tr',
            h('td.mono', { style: { whiteSpace: 'nowrap' } }, new Date(e.at).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' })),
            h('td', e.where || ''), h('td', h('span.tag' + ({ merge: '.green', import: '.amber', restore: '.amber', reset: '.red' }[e.action] || ''), ACT[e.action] || e.action)),
            h('td.dim', e.note || '')))))) : h('div.dim', 'Chưa có thao tác nào. Mỗi lần xuất, gộp, ghi đè hay khôi phục sẽ được ghi ở đây (đồng bộ cùng dữ liệu).'),
        log.length > 30 ? h('p.faint', { style: { fontSize: '12px', marginBottom: 0 } }, `Hiện 30 dòng mới nhất / ${log.length}.`) : null);

      // ---------- ứng dụng máy tính (bản claude.ai cài thành app, dùng chung dữ liệu) ----------
      const appBody = h('div.app-body.dim', 'Đang kiểm tra…');
      const appPanel = h('div.panel', h('h2', 'Ứng dụng máy tính'), appBody);
      const D = LT.desktop;
      const paintApp = (state) => {
        const p = (...k) => h('p', { style: { margin: '0 0 8px', fontSize: '13px' } }, ...k);
        appBody.className = 'app-body';
        if (state === 'app') return appBody.replaceChildren(p(h('b.green', 'Đang chạy như ứng dụng trên máy tính.'), ' Dữ liệu dùng chung với bản trên claude.ai.'));
        if (state === 'none') return appBody.replaceChildren(
          p('Bản này đang chạy ', S.backend === 'claude' ? 'trên claude.ai nhưng chưa được cấp quyền cài app.' : S.backend === 'firebase' ? 'ngoài claude.ai (đồng bộ qua Firebase). Nút cài app chỉ có ở bản claude.ai; ở trình duyệt có thể dùng "Cài đặt trang" của Chrome.' : 'trên máy (localStorage), không cài thành app được.'),
          p(h('span.dim', 'Mở bản trên claude.ai trong ứng dụng Claude trên máy tính rồi bấm "Cài thành ứng dụng" ở đây: '), h('a', { href: D.ARTIFACT_URL, target: '_blank', rel: 'noopener' }, 'mở bản claude.ai')));
        if (state === 'available') return appBody.replaceChildren(
          p('Cài trang này thành app riêng (cửa sổ và biểu tượng riêng). App dùng chung dữ liệu với bản trên claude.ai nên không cần gộp JSON.'),
          h('button.btn.cta', { type: 'button', onclick: async () => {
            try { const r = await D.install(); if (r === 'installed') LT.toast('Đang cài ứng dụng — Claude sẽ báo khi xong'); else if (r !== 'cancelled') LT.toast('Không cài được: ' + r); D.status().then(paintApp); }
            catch (err) { LT.toast('Không cài được: ' + (err.message || err)); }
          } }, 'Cài thành ứng dụng'));
        if (state === 'installed') return D.canOpen().then((can) => appBody.replaceChildren(
          p(h('b.green', 'Đã cài trên máy này.'), ' Mở từ danh sách ứng dụng (Start) hoặc bấm nút dưới.'),
          can ? h('button.btn', { type: 'button', onclick: () => D.open().catch((err) => LT.toast('Không mở được: ' + (err.message || err))) }, 'Mở ứng dụng') : null));
        appBody.replaceChildren(p('Trình duyệt và điện thoại không cài được. Mở trang này trong ', h('b', 'ứng dụng Claude trên máy tính'), ' (Windows/Mac) để cài.'));
      };
      D.status().then(paintApp);

      const danger = h('div.panel.danger-zone', h('h2', 'Vùng nguy hiểm'),
        h('p.dim', { style: { marginTop: 0, fontSize: '13px' } }, 'Xoá mọi tiến độ, ghi chú, phiên học và cài đặt (nhật ký dữ liệu được giữ). Có một bản sao lưu trên thiết bị này để khôi phục, nhưng vẫn nên xuất JSON trước.'),
        LT.confirmButton('Xoá toàn bộ dữ liệu', 'Bấm lần nữa để xoá', () => { S.importJSON(JSON.stringify({ app: 'QuanLyHocTap', docs: { core: {}, notes: {} } }), { action: 'reset', note: 'xoá toàn bộ dữ liệu' }); LT.toast('Đã xoá dữ liệu'); LT.app.applyTheme(); LT.app.render(); }, 'btn.danger'));

      root.append(h('div.page-head', h('h1', 'Hồ sơ')),
        hero, h('div.gap-m'), kpis, h('div.gap-m'),
        h('div.panel', h('div.panel-head', h('h2', 'Hướng nghề'), h('a.dim', { href: '#tests' }, 'xem độ ưu tiên')),
          h('p.dim', { style: { marginTop: 0, fontSize: '13px' } }, 'Ảnh hưởng tới trọng số w_m khi tính độ ưu tiên học tiếp ở màn Kiểm tra.'), roleCards),
        h('div.gap-m'), collection,
        h('div.gap-m'), syncPanel,
        h('div.gap-m'),
        h('div.grid.g2', { style: { alignItems: 'start' } }, h('div.stack', prefs, appPanel, danger), data),
        h('div.gap-m'), logPanel);
    },
  };
})();
