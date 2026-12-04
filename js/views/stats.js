(function () {
  const LT = window.LT; const { h } = LT;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); kids.forEach((k) => e.append(k)); return e; };
  let windowDays = 30;

  function dailyChart(days) {
    const A = LT.analytics, P = LT.progress;
    const byDay = A.minutesByDay();
    const today = LT.parseDay(LT.dayKey());
    const rows = [];
    for (let i = days - 1; i >= 0; i--) { const d = LT.addDays(today, -i); const k = LT.dayKey(d); rows.push({ k, d, m: byDay[k] || 0, t: P.targetMinutes(d) }); }
    const W = 760, H = 190, L = 34, B = 22, T = 10;
    const maxV = Math.max(60, ...rows.map((r) => Math.max(r.m, r.t)));
    const bw = (W - L - 8) / rows.length;
    const y = (v) => T + (H - T - B) * (1 - v / maxV);
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': 'Số phút học mỗi ngày so với mục tiêu' });
    for (let v = 0; v <= maxV; v += maxV > 300 ? 120 : 60) {
      s.append(svg('line', { x1: L, x2: W - 4, y1: y(v), y2: y(v), stroke: 'var(--line)' }));
      const tx = svg('text', { x: L - 4, y: y(v) + 4, 'text-anchor': 'end', 'font-size': 10, fill: 'var(--dim)' }); tx.textContent = `${v / 60}h`; s.append(tx);
    }
    rows.forEach((r, i) => {
      const x = L + i * bw;
      const hit = r.t && r.m >= r.t;
      const rect = svg('rect', { x: x + 1, y: y(r.m), width: Math.max(1, bw - 2), height: Math.max(0, y(0) - y(r.m)), fill: hit ? 'var(--green)' : 'var(--amber)', opacity: 0.85 });
      const ti = svg('title'); ti.textContent = `${r.k}: ${LT.fmtMin(r.m)} / ${LT.fmtMin(r.t)}`; rect.append(ti); s.append(rect);
      if (r.t) s.append(svg('line', { x1: x + 1, x2: x + bw - 1, y1: y(r.t), y2: y(r.t), stroke: 'var(--text)', 'stroke-width': 1.2, 'stroke-dasharray': '2 2' }));
      const step = rows.length > 14 ? 7 : 1; const lastIdx = rows.length - 1;
      if (rows.length <= 31 && ((i % step === 0 && lastIdx - i >= Math.ceil(step / 2)) || i === lastIdx)) {
        const tx = svg('text', { x: x + bw / 2, y: H - 6, 'text-anchor': 'middle', 'font-size': 10, fill: 'var(--dim)' }); tx.textContent = `${r.d.getDate()}/${r.d.getMonth() + 1}`; s.append(tx);
      }
    });
    return s;
  }

  function heatmap(weeks = 20) {
    const byDay = LT.analytics.minutesByDay();
    const today = LT.parseDay(LT.dayKey());
    const monday = LT.addDays(today, -((today.getDay() + 6) % 7));
    const start = LT.addDays(monday, -(weeks - 1) * 7);
    const c = 13, g = 3, L = 26, T = 4;
    const s = svg('svg', { viewBox: `0 0 ${L + weeks * (c + g)} ${T + 7 * (c + g)}`, width: '100%', class: 'heat', style: 'max-width:560px', role: 'img', 'aria-label': 'Heatmap số phút học mỗi ngày' });
    ['T2', '', 'T4', '', 'T6', '', 'CN'].forEach((lbl, i) => { const tx = svg('text', { x: 0, y: T + i * (c + g) + 10, 'font-size': 9, fill: 'var(--dim)' }); tx.textContent = lbl; s.append(tx); });
    for (let w = 0; w < weeks; w++) for (let d = 0; d < 7; d++) {
      const day = LT.addDays(start, w * 7 + d); if (day > today) continue;
      const k = LT.dayKey(day); const m = byDay[k] || 0; const t = LT.progress.targetMinutes(day) || 240;
      const lvl = m === 0 ? 0 : m < t * 0.33 ? 1 : m < t * 0.66 ? 2 : m < t ? 3 : 4;
      const r = svg('rect', { x: L + w * (c + g), y: T + d * (c + g), width: c, height: c, rx: 1, fill: lvl ? 'var(--green)' : 'var(--panel2)', 'fill-opacity': lvl ? [0, 0.25, 0.5, 0.75, 1][lvl] : 1, stroke: 'var(--line)' });
      const ti = svg('title'); ti.textContent = `${k}: ${LT.fmtMin(m)}`; r.append(ti); s.append(r);
    }
    return s;
  }

  function focusTable(title, groups, order) {
    const keys = order || Object.keys(groups);
    return h('div', h('h4', title), h('table', h('tbody', keys.filter((k) => groups[k]).map((k) => h('tr', h('td', k), h('td', h('span.asciibar', LT.asciiBar(groups[k].avg / 5, 10))), h('td.num', groups[k].avg.toFixed(1)), h('td.num.dim', `n=${groups[k].n}`))))),
      !keys.some((k) => groups[k]) ? h('div.dim', 'Chưa có dữ liệu.') : null);
  }

  LT.views.stats = {
    title: 'Thống kê',
    render(root) {
      const A = LT.analytics, P = LT.progress, S = LT.store;
      const list = A.lastDays(windowDays);
      const m = A.metrics(list);
      const sel = h('select', { onchange: (e) => { windowDays = Number(e.target.value); LT.app.render(); } }, [7, 30, 90].map((d) => h('option', { value: d, selected: d === windowDays }, `${d} ngày`)));
      const kpi = (l, v, sub) => h('div.panel', h('div.label', l), h('div.stat', v, sub ? h('small', ' ' + sub) : null));
      root.append(h('div.row', h('h1', 'Thống kê thời lượng & chất lượng'), h('span.spacer'), sel),
        h('div.grid.g4',
          kpi('Giờ học H', `${m.H.toFixed(1)}h`, `${m.count} phiên`),
          kpi('Giờ hiệu dụng', `${m.Heff.toFixed(1)}h`, m.eff != null ? `hiệu suất ${LT.pct(m.eff)}` : ''),
          kpi('Tỉ lệ hoàn thành', m.completion != null ? LT.pct(m.completion) : '—', 'phiên timer'),
          kpi('Tập trung TB', m.avgFocus != null ? m.avgFocus.toFixed(1) : '—', m.avgDistr != null ? `· ${m.avgDistr.toFixed(1)} lần phân tâm/phiên` : '')),
        h('div', { style: { height: '12px' } }),
        h('div.panel', h('div.panel-head', h('h2', 'Phút học mỗi ngày'), h('span.dim', 'cột xanh = đạt mục tiêu · vạch đứt = mục tiêu')), dailyChart(Math.min(windowDays, 90))),
        h('div', { style: { height: '12px' } }),
        h('div.panel', h('h2', 'Heatmap 20 tuần'), heatmap(20)),
        h('div', { style: { height: '12px' } }),
        h('div.grid.g2',
          h('div.panel', h('h2', 'Gợi ý điều chỉnh'), A.suggestions().map((s) => h('div.suggest.' + s.kind, s.text))),
          h('div.panel', h('h2', 'Tập trung theo…'),
            h('div.grid.g2', focusTable('Khung giờ', A.groupFocus(list, (s) => A.bucketOf(s.start)), ['sáng', 'chiều', 'tối', 'đêm']),
              focusTable('Độ dài phiên', A.groupFocus(list, A.durationBucket), ['≤30\'', '31–55\'', '>55\''])),
            focusTable('Khối', A.groupFocus(list, (s) => s.block || '—')))),
        h('div', { style: { height: '12px' } }));

      // Tiến độ nội dung
      const content = LT.data.content.algo;
      const pace = P.pace('algo');
      root.append(h('div.panel', h('div.panel-head', h('h2', 'Tiến độ Thuật toán'),
        h('span.dim', `P = ${LT.pct(pace.P)} · kỳ vọng E = ${LT.pct(pace.E)} · ρ = ${pace.rho == null ? '—' : pace.rho.toFixed(2)}`)),
        h('table', h('tbody', content.tiers.filter((t) => !t.locked).map((t) => {
          const tp = P.tierProgress('algo', t.key);
          return h('tr', h('td', h('span.rank.' + t.color, t.rank)), h('td', t.name), h('td', { style: { width: '40%' } }, LT.bar(tp)), h('td.num', LT.pct(tp)));
        })))));

      // Nhật ký phiên
      const recent = [...S.state.sessions].reverse().slice(0, 40);
      root.append(h('div', { style: { height: '12px' } }), h('div.panel', h('h2', 'Nhật ký phiên gần đây'),
        recent.length ? h('table', h('thead', h('tr', h('th', 'Thời điểm'), h('th', 'Khối'), h('th', 'Chủ đề'), h('th.num', 'Phút'), h('th', 'Kết quả'), h('th.num', 'Tập trung'), h('th.num', 'Phân tâm'), h('th', 'Ghi chú'), h('th', ''))),
          h('tbody', recent.map((s) => h('tr',
            h('td', new Date(s.start).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })),
            h('td', s.block || ''), h('td', s.topic ? (P.topicById(s.topic)?.title || s.topic) : ''), h('td.num', s.actual || 0),
            h('td', s.completed ? h('span.green', s.manual ? '✎ ghi tay' : '🌳') : h('span.red', '🥀')), h('td.num', s.focus || '—'), h('td.num', s.distractions ?? '—'),
            h('td.dim', s.result || s.intent || ''),
            h('td', h('button.btn.small', { title: 'Xoá phiên', onclick: () => { if (confirm('Xoá phiên này?')) { S.deleteSession(s.id); LT.app.render(); } } }, '×'))))))
          : h('div.empty', 'Chưa có phiên học nào. Dùng màn Focus để bắt đầu.')));
    },
  };
})();
