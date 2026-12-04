/* Focus timer kiểu Forest: cây lớn dần theo thời gian tập trung; bỏ ngang thì cây chết.
 * Rời tab được đếm là một lần phân tâm; ở chế độ nghiêm, rời tab quá 15 giây làm cây chết. */
(function () {
  const LT = window.LT; const { h } = LT;

  const TREE = [
    ['', '', '', '', '', '·', '▁▁▁▁▁'],
    ['', '', '', '', '\\|/', '|', '▁▁▁▁▁'],
    ['', '', '', '\\ /', '--*--', '|', '▁▁▁▁▁'],
    ['', '', '.:*:.', ':*:*:*:', '\':|:\'', '|', '▁▁▁|▁▁▁'],
    ['', '.:*:*:.', ':*:*:*:*:', ':*:*:*:*:*:', '\':*|*:\'', '|', '▁▁▁|▁▁▁'],
    ['.:*:*:.', '.:*:*:*:*:.', ':*:*:*:*:*:*:', ':*:*:*:*:*:*:*:', '\':*:*:*:*:*:\'', '\\|/', '▁▁▁▁|▁▁▁▁'],
  ];
  const DEAD = ['', '', '', '', '\\ /', '--x--', '▁▁|▁▁'];
  const STRICT_SECONDS = 15;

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
    document.title = 'QuanLyHocTap — learning terminal';
  }

  function topicOptions(selected) {
    return [h('option', { value: '' }, '— không gắn chủ đề —'),
      ...LT.progress.allTopics('algo').map((t) => h('option', { value: t.id, selected: t.id === selected }, `${t.title}`))];
  }

  function ratingInput(label, initial) {
    let val = initial;
    const wrap = h('div.rating');
    const btns = [1, 2, 3, 4, 5].map((n) => h('button', { type: 'button', onclick: () => { val = n; btns.forEach((b, i) => b.classList.toggle('on', i < n)); } }, String(n)));
    btns.forEach((b, i) => b.classList.toggle('on', initial && i < initial));
    wrap.append(...btns);
    return { el: h('div', h('div.label', label), wrap), get: () => val };
  }

  function setupView(root, params) {
    const S = LT.store; const st = S.state.settings;
    let minutes = Number(params.min) || st.focusPresets[1] || 50;
    const minInput = h('input', { type: 'number', min: 5, max: 180, value: minutes, style: { width: '80px' }, oninput: (e) => { minutes = Number(e.target.value) || minutes; } });
    const presets = h('div.row', st.focusPresets.map((p) => h('button.btn', { onclick: () => { minutes = p; minInput.value = p; } }, `${p}'`)), minInput, h('span.dim', 'phút'));
    const blockSel = h('select', st.blocks.map((b) => h('option', { value: b.id, selected: b.id === (params.block || 'K2') }, `${b.id} · ${b.name}`)));
    const topicSel = h('select', topicOptions(params.topic || ''));
    const intent = h('input', { type: 'text', placeholder: 'Phiên này sẽ làm gì? (ví dụ: AC Movie Festival bằng C++)', style: { width: '100%' } });
    const strict = h('input', { type: 'checkbox', checked: st.strictFocus ?? false, onchange: (e) => S.setSetting('strictFocus', e.target.checked) });

    const start = () => {
      const a = { start: Date.now(), planned: minutes, block: blockSel.value, topic: topicSel.value || null, intent: intent.value.trim(), strict: strict.checked, leaves: 0, hiddenAt: null };
      S.setActive(a);
      LT.app.render();
    };

    root.append(h('div.focus-wrap',
      h('div.panel',
        h('h2', 'Trồng một cây'),
        h('div.tree', TREE[0].join('\n')),
        h('p.dim', 'Chọn thời lượng và bắt đầu. Cây lớn dần khi bạn tập trung; bỏ ngang thì cây chết. Rời tab trình duyệt được đếm là một lần phân tâm.'),
        h('div.label', 'Thời lượng'), presets, h('div', { style: { height: '10px' } }),
        h('div.grid.g2', h('div', h('div.label', 'Khối'), blockSel), h('div', h('div.label', 'Chủ đề'), topicSel)),
        h('div', { style: { height: '10px' } }), h('div.label', 'Ý định cho phiên'), intent,
        h('label.row', { style: { margin: '10px 0' } }, strict, h('span', `Chế độ nghiêm: rời tab quá ${STRICT_SECONDS} giây thì cây chết`)),
        h('button.btn.primary', { onclick: start, style: { fontSize: '15px', padding: '8px 22px' } }, '▶ Bắt đầu')),
      sidePanel()));
    root.append(h('div', { style: { height: '12px' } }), manualLog());
  }

  function sidePanel() {
    const A = LT.analytics;
    const today = A.lastDays(1);
    const wk = A.metrics(A.lastDays(7));
    return h('div.panel',
      h('h2', 'Khu rừng hôm nay'),
      today.length ? h('div', { style: { fontSize: '22px', lineHeight: '1.6' } }, today.map((s) => h('span', { title: `${s.block || ''} ${LT.fmtMin(s.actual || 0)}${s.focus ? ' · tập trung ' + s.focus + '/5' : ''}` }, s.completed ? '🌳' : '🥀')))
        : h('div.dim', 'Chưa có cây nào hôm nay.'),
      h('hr'),
      h('div.kv', h('span.k', '7 ngày'), h('span', `${wk.H.toFixed(1)}h · ${wk.count} phiên`),
        h('span.k', 'Hiệu dụng'), h('span', `${wk.Heff.toFixed(1)}h`),
        h('span.k', 'Hoàn thành'), h('span', wk.completion != null ? LT.pct(wk.completion) : '—'),
        h('span.k', 'Tập trung TB'), h('span', wk.avgFocus != null ? `${wk.avgFocus.toFixed(1)}/5` : '—')),
      h('p.faint', 'Giờ hiệu dụng = phút × (tập trung/5), chỉ tính phiên hoàn thành.'));
  }

  function manualLog() {
    const S = LT.store; const st = S.state.settings;
    const date = h('input', { type: 'date', value: LT.dayKey() });
    const time = h('input', { type: 'text', value: '20:00', style: { width: '70px' } });
    const mins = h('input', { type: 'number', value: 50, min: 1, style: { width: '70px' } });
    const block = h('select', st.blocks.map((b) => h('option', { value: b.id }, b.id)));
    const topic = h('select', topicOptions(''));
    const focus = ratingInput('Tập trung', 3);
    const add = () => {
      const [hh, mm] = (time.value || '0:0').split(':').map(Number);
      const d = LT.parseDay(date.value || LT.dayKey()); d.setHours(hh || 0, mm || 0, 0, 0);
      const m = Number(mins.value) || 0;
      if (m <= 0) return LT.toast('Số phút phải > 0');
      S.addSession({ start: +d, end: +d + m * 60000, planned: m, actual: m, block: block.value, topic: topic.value || null, completed: true, focus: focus.get(), distractions: 0, leaves: 0, manual: true });
      LT.toast('Đã ghi phiên học'); LT.app.render();
    };
    return h('div.panel', h('h2', 'Ghi tay một phiên (học ngoài máy, trên xe bus…)'),
      h('div.row', h('span.dim', 'Ngày'), date, h('span.dim', 'Giờ'), time, h('span.dim', 'Phút'), mins, block, topic),
      h('div.row', { style: { marginTop: '8px' } }, focus.el, h('span.spacer'), h('button.btn', { onclick: add }, '+ Ghi phiên')));
  }

  function runningView(root, a) {
    const S = LT.store;
    const plannedSec = a.planned * 60;
    const clock = h('div.timer');
    const tree = h('div.tree');
    const state = h('div.focus-state');
    const topic = a.topic ? LT.progress.topicById(a.topic) : null;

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
      clock.textContent = LT.fmtClock(left);
      const stage = Math.min(TREE.length - 1, Math.floor((el / plannedSec) * TREE.length));
      tree.textContent = TREE[stage].join('\n');
      document.title = `${LT.fmtClock(left)} · focus`;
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

    root.append(h('div.focus-wrap',
      h('div.panel', h('h2', 'Đang tập trung'), tree, clock, state,
        h('div.row', { style: { justifyContent: 'center' } },
          h('button.btn.danger', { onclick: () => { if (confirm('Bỏ cuộc? Cây sẽ chết và phiên được ghi là bỏ ngang.')) finish(false); } }, 'Bỏ cuộc'))),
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
    const distr = h('input', { type: 'number', min: 0, value: a.leaves || 0, style: { width: '70px' } });
    const result = h('input', { type: 'text', placeholder: completed ? 'Đã làm được gì? (ví dụ: AC 2 bài, hiểu chứng minh exchange)' : 'Vì sao bỏ ngang?', style: { width: '100%' } });
    const save = () => {
      S.addSession({ start: a.start, end: a.endedAt || Date.now(), planned: a.planned, actual: Math.min(actual, a.planned), block: a.block, topic: a.topic, intent: a.intent,
        completed, focus: focus.get(), energy: energy.get(), distractions: Number(distr.value) || 0, leaves: a.leaves || 0, result: result.value.trim() });
      S.setActive(null);
      LT.toast(completed ? '🌳 Đã trồng thêm một cây' : 'Đã ghi phiên bỏ ngang');
      LT.app.render();
    };
    root.append(h('div.focus-wrap',
      h('div.panel', h('h2', completed ? 'Xong! Đánh giá phiên' : 'Cây đã chết'),
        h('div.tree' + (completed ? '' : '.dead'), (completed ? TREE[TREE.length - 1] : DEAD).join('\n')),
        h('p.focus-state', `${LT.fmtMin(Math.min(actual, a.planned))} / ${LT.fmtMin(a.planned)} · ${a.block}${a.intent ? ' · ' + a.intent : ''}`),
        focus.el, h('div', { style: { height: '8px' } }), energy.el,
        h('div.row', { style: { margin: '10px 0' } }, h('span.dim', 'Số lần phân tâm (tự đếm, đã điền sẵn số lần rời tab)'), distr),
        result, h('div.row', { style: { marginTop: '12px' } }, h('button.btn.primary', { onclick: save }, 'Lưu phiên'),
          h('button.btn', { onclick: () => { S.setActive(null); LT.app.render(); } }, 'Huỷ, không ghi'))),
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
