/* Focus timer kiểu Forest: cây lớn dần theo thời gian tập trung; bỏ ngang thì cây chết.
 * Rời tab được đếm là một lần phân tâm; ở chế độ nghiêm, rời tab quá 15 giây làm cây chết.
 * Loài cây: chọn trong bộ sưu tập 7 màu × 3 loài, mặc định theo khối học (xem js/forest.js). */
(function () {
  const LT = window.LT; const { h } = LT;
  const STRICT_SECONDS = 15;
  const BASE_TITLE = 'Focus · QuanLyHocTap';

  let tick = null;
  let visHandler = null;

  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25, 0.5].forEach((t) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.15);
      });
    } catch { /* không có âm thanh cũng không sao */ }
  }

  function cleanup() {
    if (tick) clearInterval(tick); tick = null;
    if (visHandler) document.removeEventListener('visibilitychange', visHandler); visHandler = null;
    document.title = BASE_TITLE;
  }

  function topicOptions(selected) {
    // Mọi môn, nhóm theo môn (optgroup); chủ đề đề cương ghi "(đề cương)"
    const P = LT.progress;
    const groups = LT.data.subjects.filter((s) => P.studyTopics(s.id).length).map((s) =>
      h('optgroup', { label: `${s.code} · ${s.name}` },
        P.studyTopics(s.id).map((t) => h('option', { value: t.id, selected: t.id === selected }, t.outline ? `${t.title} (đề cương)` : t.title))));
    return [h('option', { value: '' }, '— không gắn chủ đề —'), ...groups];
  }

  function ratingInput(label, initial) {
    let val = initial;
    const wrap = h('div.rating', { role: 'group', 'aria-label': label });
    const btns = [1, 2, 3, 4, 5].map((n) => h('button', { type: 'button', 'aria-label': `${n}/5`, onclick: () => { val = n; btns.forEach((b, i) => b.classList.toggle('on', i < n)); } }, String(n)));
    btns.forEach((b, i) => b.classList.toggle('on', initial && i < initial));
    wrap.append(...btns);
    return { el: h('div.field', h('div.label', label), wrap), get: () => val };
  }

  const treeName = (id) => LT.forest.SPECIES_NAME[id] || 'cây';
  const activeTree = (a) => (LT.forest.SPECIES_NAME[a.tree] ? a.tree : LT.forest.blockTree(a.block));

  function setupView(root, params) {
    const S = LT.store; const st = S.state.settings;
    let minutes = Number(params.min) || st.focusPresets[1] || 50;
    const presetBtns = st.focusPresets.map((p) => h('button.btn', { type: 'button', onclick: () => setMin(p) }, `${p}'`));
    const minInput = h('input', { type: 'number', min: 5, max: 180, value: minutes, style: { width: '84px' }, 'aria-label': 'Số phút', oninput: (e) => setMin(Number(e.target.value) || minutes, true) });
    function setMin(v, fromInput) {
      minutes = v; if (!fromInput) minInput.value = v;
      presetBtns.forEach((b, i) => b.classList.toggle('on', st.focusPresets[i] === v));
    }
    setMin(minutes);
    let tree = LT.forest.blockTree(params.block || 'K2');
    let picked = false; // đã tự chọn loài thì đổi khối không ghi đè
    const blockSel = h('select', { onchange: () => { if (!picked) { tree = LT.forest.blockTree(blockSel.value); pickStrip.select(tree); } paintTree(); } }, st.blocks.map((b) => h('option', { value: b.id, selected: b.id === (params.block || 'K2') }, `${b.id} · ${b.name}`)));
    const topicSel = h('select', topicOptions(params.topic || ''));
    const intent = h('input', { type: 'text', placeholder: 'Phiên này sẽ làm gì? (ví dụ: AC Movie Festival bằng C++)' });
    const strict = h('input', { type: 'checkbox', checked: st.strictFocus ?? false, onchange: (e) => S.setSetting('strictFocus', e.target.checked) });
    const treeBox = h('div', { title: 'Chọn loài bên dưới', style: { cursor: 'pointer' }, onclick: () => pickStrip.scrollIntoView({ behavior: 'smooth', block: 'center' }) });
    const caption = h('div.dim', { style: { fontSize: '13px' } });
    const pickName = h('b');
    const pickKind = h('span.dim', { style: { fontSize: '12px' } });
    const pickStrip = LT.forest.strip(tree, (id) => { tree = id; picked = true; paintTree(); });
    // Bảng đầy đủ (có tên từng loài) mở khi cần
    const pickFull = h('details.tree-pick-box',
      h('summary', h('span.link-like', 'xem tên từng loài')),
      LT.forest.picker(tree, (id) => { tree = id; picked = true; pickStrip.select(id); paintTree(); }));
    const pickBox = h('div.field',
      h('div.row', { style: { gap: '8px', alignItems: 'baseline' } }, h('span.label', { style: { margin: 0 } }, 'Cây sẽ trồng'), pickName, pickKind),
      pickStrip, pickFull);
    function paintTree() {
      treeBox.replaceChildren(LT.forest.treeSvg({ species: tree, growth: 1 }, 200));
      pickName.textContent = treeName(tree);
      const info = LT.forest.TREES.find((x) => x.id === tree);
      const col = LT.forest.COLORS.find((c) => c.id === info?.color);
      pickKind.textContent = info ? `· ${info.kind === 'flower' ? 'hoa' : 'cây'} ${col ? col.name.toLowerCase() : ''}${picked ? '' : ' · mặc định của khối'}` : '';
      caption.textContent = `Giữ tập trung đến hết giờ để trồng ${treeName(tree)}. Bỏ ngang thì cây chết.`;
    }
    paintTree();

    const start = () => {
      const a = { start: Date.now(), planned: minutes, block: blockSel.value, tree, topic: topicSel.value || null, intent: intent.value.trim(), strict: strict.checked, leaves: 0, hiddenAt: null };
      S.setActive(a);
      LT.app.render();
    };

    root.append(h('div.page-head', h('h1', 'Focus'), h('span.dim', 'bấm giờ tập trung kiểu Forest')),
      h('div.focus-wrap',
        h('div.stack',
          h('div.panel.focus-main',
            treeBox, caption,
            h('div.focus-form',
              h('div.field', h('div.label', 'Thời lượng'), h('div.presets', presetBtns, minInput, h('span.dim', 'phút'))),
              h('div.grid.g2', h('label.field', h('span.label', 'Khối'), blockSel), h('label.field', h('span.label', 'Chủ đề'), topicSel)),
              pickBox,
              h('label.field', h('span.label', 'Ý định cho phiên'), intent),
              h('label.row', strict, h('span', `Chế độ nghiêm: rời tab quá ${STRICT_SECONDS} giây thì cây chết`)),
              h('button.btn.cta.big', { type: 'button', onclick: start }, LT.icon('play'), 'Bắt đầu'))),
          manualLog()),
        sidePanel()));
  }

  function sidePanel() {
    const A = LT.analytics;
    const today = A.lastDays(1);
    const wk = A.metrics(A.lastDays(7));
    return h('div.panel',
      h('div.panel-head', h('h2', 'Khu rừng hôm nay'), h('a.dim', { href: '#forest' }, 'xem cả rừng')),
      LT.forest.plot(today, { min: 3, label: `Khu rừng hôm nay: ${today.length} cây` }),
      today.length ? null : h('div.dim', { style: { textAlign: 'center', marginTop: '-6px' } }, 'Chưa có cây nào hôm nay.'),
      h('hr'),
      h('div.kv', h('span.k', '7 ngày'), h('span.mono', `${wk.H.toFixed(1)}h · ${wk.count} phiên`),
        h('span.k', 'Hiệu dụng'), h('span.mono', `${wk.Heff.toFixed(1)}h`),
        h('span.k', 'Hoàn thành'), h('span.mono', wk.completion != null ? LT.pct(wk.completion) : '—'),
        h('span.k', 'Tập trung TB'), h('span.mono', wk.avgFocus != null ? `${wk.avgFocus.toFixed(1)}/5` : '—')),
      h('p.faint', { style: { fontSize: '12px', marginBottom: 0 } }, 'Giờ hiệu dụng = phút × (tập trung/5), chỉ tính phiên hoàn thành.'));
  }

  function manualLog() {
    const S = LT.store; const st = S.state.settings;
    const date = h('input', { type: 'date', value: LT.dayKey() });
    const time = h('input', { type: 'text', value: '20:00', style: { width: '72px' }, 'aria-label': 'Giờ bắt đầu' });
    const mins = h('input', { type: 'number', value: 50, min: 1, style: { width: '72px' }, 'aria-label': 'Số phút' });
    const block = h('select', { 'aria-label': 'Khối' }, st.blocks.map((b) => h('option', { value: b.id }, b.id)));
    const topic = h('select', { 'aria-label': 'Chủ đề' }, topicOptions(''));
    const focus = ratingInput('Tập trung', 3);
    const add = () => {
      const [hh, mm] = (time.value || '0:0').split(':').map(Number);
      const d = LT.parseDay(date.value || LT.dayKey()); d.setHours(hh || 0, mm || 0, 0, 0);
      const m = Number(mins.value) || 0;
      if (m <= 0) return LT.toast('Số phút phải > 0');
      S.addSession({ start: +d, end: +d + m * 60000, planned: m, actual: m, block: block.value, tree: LT.forest.blockTree(block.value), topic: topic.value || null, completed: true, focus: focus.get(), distractions: 0, leaves: 0, manual: true });
      LT.toast('Đã ghi phiên học — thêm một cây vào rừng'); LT.app.render();
    };
    return h('details.panel',
      h('summary', { style: { cursor: 'pointer' } }, h('b', 'Ghi tay một phiên'), h('span.dim', ' — học ngoài máy, trên xe bus…')),
      h('div.row', { style: { marginTop: '12px' } }, h('span.dim', 'Ngày'), date, h('span.dim', 'Giờ'), time, h('span.dim', 'Phút'), mins, block, topic),
      h('div.row', { style: { marginTop: '10px', alignItems: 'flex-end' } }, focus.el, h('span.spacer'), h('button.btn', { type: 'button', onclick: add }, LT.icon('plus'), 'Ghi phiên')));
  }

  function runningView(root, a) {
    const S = LT.store;
    const plannedSec = a.planned * 60;
    const clock = h('div.timer', { role: 'timer', 'aria-live': 'off' });
    const treeBox = h('div');
    const state = h('div.focus-state');
    const progress = h('div', { style: { width: '100%', maxWidth: '360px', margin: '0 auto 16px' } });
    const topic = a.topic ? LT.progress.topicById(a.topic) : null;
    const species = activeTree(a);
    let lastGrowth = -1;

    const finish = (completed) => {
      const now = Date.now();
      const cur = S.getActive() || a;
      S.setActive({ ...cur, endedAt: now, completed, phase: 'rate' });
      cleanup(); if (completed) beep();
      LT.app.render();
    };
    const update = () => {
      const cur = S.getActive(); if (!cur) return;
      const el = (Date.now() - cur.start) / 1000;
      const left = plannedSec - el;
      const g = LT.clamp(el / plannedSec, 0, 1);
      clock.textContent = LT.fmtClock(left);
      const step = Math.round(g * 100);
      if (step !== lastGrowth) { lastGrowth = step; treeBox.replaceChildren(LT.forest.treeSvg({ species, growth: g }, 260)); progress.replaceChildren(LT.bar(g)); }
      document.title = `${LT.fmtClock(left)} · Focus`;
      state.textContent = `${cur.block}${topic ? ' · ' + topic.title : ''}${cur.intent ? ' · ' + cur.intent : ''} · rời tab ${cur.leaves} lần`;
      if (left <= 0) finish(true);
    };
    visHandler = () => {
      const cur = S.getActive(); if (!cur) return;
      if (document.hidden) { S.setActive({ ...cur, hiddenAt: Date.now() }); return; }
      const away = cur.hiddenAt ? (Date.now() - cur.hiddenAt) / 1000 : 0;
      const next = { ...cur, hiddenAt: null, leaves: cur.leaves + (cur.hiddenAt ? 1 : 0) };
      S.setActive(next);
      if (cur.strict && away > STRICT_SECONDS) { LT.toast(`Rời tab ${Math.round(away)} giây — cây đã chết.`); finish(false); }
    };
    document.addEventListener('visibilitychange', visHandler);

    root.append(h('div.page-head', h('h1', 'Đang tập trung'), h('span.tag.green', `${LT.fmtMin(a.planned)} · ${treeName(species)}`), a.strict ? h('span.tag.amber', 'chế độ nghiêm') : null),
      h('div.focus-wrap',
        h('div.panel.focus-main', treeBox, clock, state, progress,
          h('div.row', { style: { justifyContent: 'center' } },
            LT.confirmButton('Bỏ cuộc', 'Bấm lần nữa: cây sẽ chết', () => finish(false), 'btn.danger'))),
        sidePanel()));
    update();
    tick = setInterval(update, 1000);
  }

  function rateView(root, a) {
    const S = LT.store;
    const actual = Math.max(1, Math.round(((a.endedAt || Date.now()) - a.start) / 60000));
    const completed = !!a.completed;
    const focus = ratingInput('Mức tập trung (1 = rất phân tâm, 5 = hoàn toàn tập trung)', completed ? 4 : 2);
    const energy = ratingInput('Năng lượng lúc kết thúc', 3);
    const distr = h('input', { type: 'number', min: 0, value: a.leaves || 0, style: { width: '72px' } });
    const result = h('input', { type: 'text', placeholder: completed ? 'Đã làm được gì? (ví dụ: AC 2 bài, hiểu chứng minh exchange)' : 'Vì sao bỏ ngang?', style: { width: '100%' } });
    const save = () => {
      S.addSession({ start: a.start, end: a.endedAt || Date.now(), planned: a.planned, actual: Math.min(actual, a.planned), block: a.block, tree: activeTree(a), topic: a.topic, intent: a.intent,
        completed, focus: focus.get(), energy: energy.get(), distractions: Number(distr.value) || 0, leaves: a.leaves || 0, result: result.value.trim() });
      S.setActive(null);
      LT.toast(completed ? 'Đã trồng thêm một cây' : 'Đã ghi phiên bỏ ngang');
      LT.app.render();
    };
    root.append(h('div.page-head', h('h1', completed ? 'Xong! Đánh giá phiên' : 'Cây đã chết')),
      h('div.focus-wrap',
        h('div.panel.focus-main',
          LT.forest.treeSvg({ species: activeTree(a), growth: 1, dead: !completed }, 220),
          h('p.focus-state', `${LT.fmtMin(Math.min(actual, a.planned))} / ${LT.fmtMin(a.planned)} · ${a.block}${a.intent ? ' · ' + a.intent : ''}`),
          h('div.focus-form',
            h('div.grid.g2', focus.el, energy.el),
            h('label.row', h('span.dim', 'Số lần phân tâm (tự đếm, đã điền sẵn số lần rời tab)'), distr),
            h('label.field', h('span.label', completed ? 'Kết quả' : 'Lý do'), result),
            h('div.row', h('button.btn.cta', { type: 'button', onclick: save }, 'Lưu phiên'),
              h('button.btn.ghost', { type: 'button', onclick: () => { S.setActive(null); LT.app.render(); } }, 'Huỷ, không ghi')))),
        sidePanel()));
  }

  LT.views.focus = {
    title: 'Focus',
    render(root, params) {
      cleanup();
      const a = LT.store.getActive();
      if (!a) return setupView(root, params);
      if (a.phase === 'rate') return rateView(root, a);
      if (Date.now() - a.start >= a.planned * 60000) { // hết giờ khi đang ở trang khác / tải lại
        LT.store.setActive({ ...a, endedAt: a.start + a.planned * 60000, completed: true, phase: 'rate' });
        return rateView(root, LT.store.getActive());
      }
      return runningView(root, a);
    },
    destroy: cleanup,
  };
})();
