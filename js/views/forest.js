/* Trang chủ "Rừng": khu rừng các phiên học theo ngày / tuần / tháng + việc cần làm hôm nay. */
(function () {
  const LT = window.LT; const { h } = LT;
  LT.views = LT.views || {};

  const WD_FULL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const ui = { period: 'day', anchor: null }; // anchor: dayKey của ngày đang xem
  const fmtD = (d) => `${d.getDate()}/${d.getMonth() + 1}`;
  const hhmm = (ts) => new Date(ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

  function range(period, anchor) {
    const d = LT.parseDay(anchor);
    if (period === 'day') return { from: d, to: LT.addDays(d, 1) };
    if (period === 'week') { const mon = LT.addDays(d, -((d.getDay() + 6) % 7)); return { from: mon, to: LT.addDays(mon, 7) }; }
    return { from: new Date(d.getFullYear(), d.getMonth(), 1), to: new Date(d.getFullYear(), d.getMonth() + 1, 1) };
  }
  function shift(period, anchor, n) {
    const d = LT.parseDay(anchor);
    if (period === 'day') return LT.dayKey(LT.addDays(d, n));
    if (period === 'week') return LT.dayKey(LT.addDays(d, 7 * n));
    return LT.dayKey(new Date(d.getFullYear(), d.getMonth() + n, 1));
  }
  function periodLabel(period, r) {
    const today = LT.parseDay(LT.dayKey());
    if (period === 'day') {
      const rel = LT.daysBetween(r.from, today);
      return `${WD_FULL[r.from.getDay()]}, ${fmtD(r.from)}/${r.from.getFullYear()}${rel === 0 ? ' · hôm nay' : rel === 1 ? ' · hôm qua' : ''}`;
    }
    if (period === 'week') return `Tuần ${fmtD(r.from)} – ${fmtD(LT.addDays(r.to, -1))}/${LT.addDays(r.to, -1).getFullYear()}`;
    return `Tháng ${r.from.getMonth() + 1}/${r.from.getFullYear()}`;
  }
  function eachDay(r, fn) { for (let d = new Date(r.from); d < r.to; d = LT.addDays(d, 1)) fn(new Date(d)); }

  // ---------- việc cần làm hôm nay ----------
  // Khối nào gợi ý nhóm môn nào: đoán theo tên khối (khối sửa được ở Lịch). Khối không khớp nhận các nhóm còn lại.
  const OWN_BLOCK_GROUPS = ['Toán', 'Thuật toán'];
  function groupOfBlock(b) {
    const n = (b.name || '').toLowerCase();
    if (n.includes('thuật toán') || /(^|[^a-z])cp([^a-z]|$)/.test(n)) return 'Thuật toán';
    if (n.includes('toán')) return 'Toán';
    return null;
  }

  function todayPlan(now) {
    const P = LT.progress, A = LT.analytics;
    const list = A.lastDays(1, now);
    const blocks = P.dayBlocks(now);
    const done = {};
    for (const s of list) done[s.block] = (done[s.block] || 0) + (s.actual || 0);
    // Gợi ý theo mọi môn (chủ đề chi tiết lẫn đề cương), không theo ngày: lịch học không đều nên lấy theo việc đang làm.
    const learning = P.learningTopics();
    const fresh = P.freshTopics(3);
    const focusTopic = learning[0] || fresh[0] || null;
    const suggestFor = (b) => {
      if (b.kind === 'review') return { text: 'Ôn bài đến hạn + nhật ký lỗi' };
      const g = groupOfBlock(b);
      const inG = (s) => (g ? s.group === g : !OWN_BLOCK_GROUPS.includes(s.group));
      const t = P.learningTopics(inG)[0] || P.freshTopics(1, inG)[0] || focusTopic;
      return t ? { topic: t } : { text: '—' };
    };
    const next = blocks.find((b) => (done[b.id] || 0) < b.minutes) || null;
    return { list, blocks, done, learning, fresh, focusTopic, suggestFor, next, doneMin: list.reduce((a, s) => a + (s.actual || 0), 0), target: P.targetMinutes(now) };
  }
  function focusParams(plan, b) {
    if (!b) return {};
    const left = Math.max(10, Math.round((b.minutes - (plan.done[b.id] || 0)) / 5) * 5);
    const q = { block: b.id, min: String(left) };
    const sug = plan.suggestFor(b);
    if (sug.topic) q.topic = sug.topic.id;
    return q;
  }

  function nextCard(plan, tl) {
    const head = h('div.row', h('h2', { style: { margin: 0 } }, 'Tiếp theo'), h('span.spacer'),
      tl.phase?.manual ? h('span.tag', `${tl.phase.id} · ${tl.phase.name}`) : tl.week > 0 ? h('span.tag', `Tuần ${tl.week}${tl.phase ? ' · ' + tl.phase.id : ''}`) : h('span.tag', `Bắt đầu sau ${-tl.days} ngày`),
      tl.isLight ? h('span.tag.amber', 'Tuần nhẹ') : null);
    let body;
    if (!plan.blocks.length) {
      body = [h('div.what', 'Hôm nay nghỉ theo lịch'), h('div.dim', 'Muốn học thêm thì cứ trồng một cây — phiên vẫn được ghi.'),
        h('button.btn.cta', { onclick: () => LT.app.go('focus', {}) }, LT.icon('play'), 'Trồng một cây')];
    } else if (!plan.next) {
      body = [h('div.what', 'Đã đủ mục tiêu hôm nay'), h('div.dim', `${LT.fmtMin(plan.doneMin)} / ${LT.fmtMin(plan.target)} · nghỉ ngơi hoặc ôn nhẹ.`),
        h('button.btn.cta', { onclick: () => LT.app.go('focus', {}) }, LT.icon('play'), 'Trồng thêm một cây')];
    } else {
      const b = plan.next; const sug = plan.suggestFor(b); const q = focusParams(plan, b);
      body = [h('div.what', `${b.id} · ${b.name}`),
        h('div.dim', sug.topic ? h('a', { href: `#topic-${sug.topic.id}` }, sug.topic.title) : sug.text, ` · còn ${LT.fmtMin(Number(q.min))}`),
        h('button.btn.cta', { onclick: () => LT.app.go('focus', q) }, LT.icon('play'), `Trồng cây ${q.min}'`)];
    }
    return h('div.panel.next-card', head, h('div.gap-s'), body);
  }

  function todayPanel(plan) {
    const frac = plan.target ? plan.doneMin / plan.target : 0;
    const rows = plan.blocks.map((b) => {
      const d = plan.done[b.id] || 0; const sug = plan.suggestFor(b);
      return h('div.blk' + (d >= b.minutes ? '.done' : ''),
        h('span.id', b.id),
        h('div.nm', b.name, h('span.sub', sug.topic ? sug.topic.title : sug.text), LT.bar(d / b.minutes, 'thin')),
        h('span.mm', `${LT.fmtMin(d)}/${LT.fmtMin(b.minutes)}`),
        h('button.btn.small.icon.primary', { title: `Focus khối ${b.id}`, 'aria-label': `Focus khối ${b.id}`, onclick: () => LT.app.go('focus', focusParams(plan, b)) }, LT.icon('play')));
    });
    return h('div.panel',
      h('div.panel-head', h('h2', 'Hôm nay'), h('a.dim', { href: '#schedule' }, 'sửa lịch')),
      h('div.ring-row', LT.ring(frac, 64),
        h('div', h('div.stat', LT.fmtMin(plan.doneMin), h('small', ` / ${LT.fmtMin(plan.target)}`)), h('div.dim', plan.target ? `${LT.pct(Math.min(1, frac))} mục tiêu ngày` : 'Ngày nghỉ'))),
      rows.length ? h('div', { style: { marginTop: '8px' } }, rows) : null);
  }

  function reviewPanel(now) {
    const S = LT.store;
    const due = LT.progress.dueReviews(now);
    return h('div.panel', h('h2', `Ôn đến hạn (${due.length})`),
      due.length ? due.map((p) => h('div.mini-item',
        h('div.row', LT.safeUrl(p.url) ? h('a', { href: p.url, target: '_blank', rel: 'noopener' }, p.name) : h('b', p.name), h('span.spacer'), h('a.dim', { href: `#topic-${p.topic.id}` }, p.topic.title)),
        h('div.row', { style: { marginTop: '6px' } },
          h('button.btn.small.primary', { onclick: () => { S.reviewResult(p.pid, true); LT.toast('Đã lên mốc ôn tiếp theo'); LT.app.render(); } }, '✓ giải lại được'),
          h('button.btn.small.danger', { onclick: () => { S.reviewResult(p.pid, false); LT.toast('Hẹn ôn lại sau 3 ngày'); LT.app.render(); } }, '✗ chưa'))))
        : h('div.dim', 'Không có bài nào đến hạn.'));
  }

  function learningPanel(plan) {
    const P = LT.progress;
    const items = plan.learning.length ? plan.learning.slice(0, 6) : plan.fresh;
    const code = (t) => LT.data.subjects.find((s) => s.id === P.subjectOfTopic(t.id))?.code || '';
    return h('div.panel', h('div.panel-head', h('h2', plan.learning.length ? `Đang học (${plan.learning.length})` : 'Đề xuất bắt đầu'), h('a.dim', { href: '#roadmap' }, 'roadmap')),
      items.length ? items.map((t) => h('div.mini-item',
        h('div.row', { style: { flexWrap: 'nowrap', alignItems: 'baseline' } },
          h('span', { style: { flex: '1', minWidth: '0' } }, h('span.tag', { style: { marginRight: '6px' } }, code(t)), h('a', { href: `#topic-${t.id}` }, t.title), t.outline ? h('span.faint', ' · đề cương') : null),
          h('span.mono.dim', LT.pct(P.topicProgress(t)))),
        h('div', { style: { marginTop: '5px' } }, LT.bar(P.topicProgress(t), 'thin'))))
        : h('div.dim', 'Không còn chủ đề nào mở khoá.'));
  }

  // ---------- chi tiết theo kỳ ----------
  function dayDetail(list) {
    if (!list.length) return null;
    const P = LT.progress;
    const tl = h('div.timeline', list.map((s) => {
      const d = new Date(s.start); const startMin = d.getHours() * 60 + d.getMinutes();
      return h('span' + (s.completed ? '' : '.dead'), { title: LT.forest.sessionTitle(s), style: { left: `${(startMin / 1440) * 100}%`, width: `${Math.max(0.3, ((s.actual || 0) / 1440) * 100)}%` } });
    }));
    const axis = h('div.timeline-axis', ['00', '06', '12', '18', '24'].map((x) => h('span', x + 'h')));
    const rows = list.map((s) => h('div.sess',
      h('span.time', hhmm(s.start)),
      h('span.sess-tree', { title: s.completed ? LT.forest.groveLabel(LT.forest.groveOf(s.actual)) : 'bỏ ngang' }, LT.forest.miniSession(s, 22)),
      h('span.what', h('b', s.block || '—'), s.topic ? [' · ', h('a', { href: `#topic-${s.topic}` }, P.topicById(s.topic)?.title || s.topic)] : null,
        s.result || s.intent ? h('span.dim', ' · ' + (s.result || s.intent)) : null),
      h('span.mono', { style: { fontSize: '12px' } }, LT.fmtMin(s.actual || 0), ' ',
        s.completed ? h('span.dim', s.manual ? '✎' : s.focus ? `${s.focus}/5` : '') : h('span.red', 'bỏ ngang'))));
    return h('div', h('h2', 'Dòng thời gian'), tl, axis, h('div.gap-m'), h('div.sess-list', rows));
  }

  function weekDetail(r, byDay) {
    const days = []; eachDay(r, (d) => days.push(d));
    const todayK = LT.dayKey();
    const data = days.map((d) => { const k = LT.dayKey(d); return { d, k, m: (byDay[k] || []).reduce((a, s) => a + (s.actual || 0), 0), t: LT.progress.targetMinutes(d), n: (byDay[k] || []).reduce((a, s) => a + LT.forest.treeCount(s), 0) }; });
    const maxV = Math.max(60, ...data.map((x) => Math.max(x.m, x.t)));
    return h('div', h('h2', 'Theo ngày'), h('div.weekbars', data.map((x) => h('button.wb' + (x.k === todayK ? '.today' : ''), {
      type: 'button', title: `${x.k}: ${LT.fmtMin(x.m)} / mục tiêu ${LT.fmtMin(x.t)} · ${x.n} cây`, onclick: () => { ui.period = 'day'; ui.anchor = x.k; LT.app.render(); } },
      h('span.m', x.m ? LT.fmtMin(x.m) : '·'),
      h('div.col', h('i' + (x.t && x.m >= x.t ? '.hit' : ''), { style: { height: `${(x.m / maxV) * 100}%` } }), x.t ? h('b', { style: { bottom: `${(x.t / maxV) * 100}%` } }) : null),
      h('span.d', `${LT.WEEKDAYS[x.d.getDay()]} ${fmtD(x.d)}`)))),
    h('div.legend', { style: { marginTop: '8px' } }, h('span', 'cột xanh = đạt mục tiêu · vạch đứt = mục tiêu ngày · bấm vào một ngày để xem rừng ngày đó')));
  }

  function monthDetail(r, byDay) {
    const todayK = LT.dayKey(); const today = LT.parseDay(todayK);
    const cells = [];
    const lead = (r.from.getDay() + 6) % 7;
    for (let i = 0; i < lead; i++) cells.push(h('div.mday.blank'));
    eachDay(r, (d) => {
      const k = LT.dayKey(d); const list = byDay[k] || [];
      const m = list.reduce((a, s) => a + (s.actual || 0), 0); const t = LT.progress.targetMinutes(d);
      const future = d > today;
      const ratio = t ? Math.min(1, m / t) : m ? 1 : 0;
      cells.push(h('button.mday' + (k === todayK ? '.today' : '') + (future ? '.future' : ''), {
        type: 'button', disabled: future, title: `${k}: ${LT.fmtMin(m)} / ${LT.fmtMin(t)} · ${list.length} phiên`,
        style: { background: m ? `color-mix(in srgb, var(--green) ${Math.round(6 + 26 * ratio)}%, var(--panel))` : null },
        onclick: () => { ui.period = 'day'; ui.anchor = k; LT.app.render(); } },
        h('span.n', String(d.getDate())),
        h('span.minis', list.slice(0, 6).map((s) => LT.forest.miniSession(s, 15, true)), list.length > 6 ? h('span.dim', { style: { fontSize: '10px', lineHeight: '13px' } }, `+${list.length - 6}`) : null),
        h('span.m', m ? LT.fmtMin(m) : '')));
    });
    return h('div', h('h2', 'Lịch tháng'), h('div.month', ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x) => h('div.wd', x)), cells));
  }

  function forestCard() {
    const A = LT.analytics, F = LT.forest, S = LT.store;
    const todayK = LT.dayKey();
    if (!ui.anchor) ui.anchor = todayK;
    const r = range(ui.period, ui.anchor);
    const list = A.sessionsBetween(r.from, r.to);
    const m = A.metrics(list);
    let target = 0; eachDay(r, (d) => { target += LT.progress.targetMinutes(d); });
    const totalMin = list.reduce((a, s) => a + (s.actual || 0), 0);
    const alive = list.filter((s) => s.completed).length;
    const trees = list.reduce((a, s) => a + F.treeCount(s), 0);
    const isCurrent = range(ui.period, todayK).from.getTime() === r.from.getTime();
    const canNext = r.to <= LT.parseDay(todayK);

    const set = (patch) => { Object.assign(ui, patch); LT.app.render(); };
    const seg = h('div.seg', { role: 'tablist', 'aria-label': 'Khung thời gian' },
      [['day', 'Ngày'], ['week', 'Tuần'], ['month', 'Tháng']].map(([k, l]) => h('button' + (ui.period === k ? '.on' : ''), { type: 'button', role: 'tab', 'aria-selected': String(ui.period === k), onclick: () => set({ period: k }) }, l)));
    const toolbar = h('div.forest-toolbar', seg,
      h('button.btn.small.icon', { type: 'button', 'aria-label': 'Kỳ trước', onclick: () => set({ anchor: shift(ui.period, ui.anchor, -1) }) }, LT.icon('left')),
      h('button.btn.small.icon', { type: 'button', 'aria-label': 'Kỳ sau', disabled: !canNext, onclick: () => set({ anchor: shift(ui.period, ui.anchor, 1) }) }, LT.icon('right')),
      h('span.period', periodLabel(ui.period, r)),
      h('span.spacer'),
      !isCurrent ? h('button.btn.small.ghost', { type: 'button', onclick: () => set({ anchor: todayK }) }, 'Về hôm nay') : null);

    const plotEl = F.plot(list, { min: { day: 4, week: 5, month: 6 }[ui.period], label: `Khu rừng ${periodLabel(ui.period, r)}: ${trees} cây sống, ${list.length - alive} cây chết` });
    const empty = list.length ? null : h('div.forest-empty', h('b', ui.period === 'day' ? 'Chưa có cây nào' : 'Khu rừng còn trống'),
      isCurrent ? 'Bắt đầu một phiên Focus để trồng cây đầu tiên.' : 'Không có phiên học nào trong khoảng này.');

    const kpi = (l, v, sub) => h('div.kpi', h('div.label', l), h('div.stat', v, sub ? h('small', ' ' + sub) : null));
    const stats = h('div.forest-stats',
      kpi('Cây', String(trees), list.length - alive ? `· ${list.length - alive} chết` : ''),
      kpi('Thời gian', LT.fmtMin(totalMin), target ? `/ ${LT.fmtMin(target)}` : ''),
      kpi('Hiệu dụng', `${m.Heff.toFixed(1)}h`, m.eff != null ? LT.pct(m.eff) : ''),
      kpi('Hoàn thành', m.completion != null ? LT.pct(m.completion) : '—'),
      kpi('Tập trung', m.avgFocus != null ? m.avgFocus.toFixed(1) : '—', m.avgFocus != null ? '/5' : ''));

    // Chú giải: các loài có trong khoảng đang xem, theo thứ tự bộ sưu tập
    const cnt = {};
    for (const s of list) if (s.completed) cnt[F.treeOf(s)] = (cnt[F.treeOf(s)] || 0) + F.treeCount(s);
    const legend = list.length ? h('div.legend', F.TREES.filter((t) => cnt[t.id]).map((t) => h('span', F.miniTree(t.id, false, 16), `${t.name} ×${cnt[t.id]}`)),
      list.length - alive ? h('span', F.miniTree('round', true, 16), `bỏ ngang ×${list.length - alive}`) : null) : null;

    const byDay = {};
    for (const s of list) (byDay[LT.dayKey(new Date(s.start))] = byDay[LT.dayKey(new Date(s.start))] || []).push(s);
    const detail = ui.period === 'day' ? dayDetail(list) : ui.period === 'week' ? weekDetail(r, byDay) : monthDetail(r, byDay);

    return h('section.panel.forest-card', { 'aria-label': 'Khu rừng' }, toolbar,
      h('div.forest-stage', plotEl, empty), legend, h('div.gap-m'), stats,
      detail ? [h('hr'), detail] : null);
  }

  LT.views.forest = {
    title: 'Rừng',
    render(root) {
      const now = new Date();
      const plan = todayPlan(now);
      const tl = LT.progress.timeline(now);
      root.append(
        h('div.page-head', h('h1', 'Khu rừng'), h('span.dim', 'học càng lâu, cây càng lớn')),
        h('div.home', nextCard(plan, tl), forestCard(),
          h('div.stack.home-rest', todayPanel(plan), reviewPanel(now), learningPanel(plan))));
    },
  };
})();
