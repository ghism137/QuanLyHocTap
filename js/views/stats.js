(function () {
  const LT = window.LT;
  const { h } = LT;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs = {}, ...kids) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v != null) e.setAttribute(k, String(v));
    }
    kids.forEach((k) => { if (k != null) e.append(k); });
    return e;
  };
  let statSubject = null; // môn đang xem ở bảng tiến độ theo môn (kể cả môn đề cương); null = môn có chủ đề đang học gần nhất

  const ui = {
    windowDays: 30, // 7 | 30 | 90 | 0 (tất cả)
    tab: 'overview', // 'overview' | 'quality' | 'log'
    heatPalette: 'thermal', // 'thermal' | 'forest'
    heatScale: 'ratio', // 'ratio' | 'minutes'
    heatFilter: null, // null | 0..5
    heatDay: null, // 'YYYY-MM-DD' | null
    progressSubject: 'algo',
    logStatus: 'all', // 'all' | 'done' | 'aborted' | 'manual'
    logBlock: 'all',
  };

  const HEAT_META = {
    ratio: [
      { lvl: 0, name: 'Nghỉ', range: '0%', desc: 'Chưa có phiên học' },
      { lvl: 1, name: 'Khởi động', range: '1–33%', desc: 'Dưới 1/3 mục tiêu ngày' },
      { lvl: 2, name: 'Ổn định', range: '34–66%', desc: 'Từ 1/3 đến 2/3 mục tiêu' },
      { lvl: 3, name: 'Tập trung', range: '67–99%', desc: 'Gần chạm mục tiêu ngày' },
      { lvl: 4, name: 'Đạt mục tiêu', range: '100–124%', desc: 'Hoàn thành mục tiêu ngày' },
      { lvl: 5, name: 'Bứt phá', range: '≥125%', desc: 'Vượt mục tiêu từ 25% trở lên' },
    ],
    minutes: [
      { lvl: 0, name: 'Nghỉ', range: '0\'', desc: 'Chưa có phiên học' },
      { lvl: 1, name: 'Khởi động', range: '1–45\'', desc: 'Phiên ngắn duy trì nhịp' },
      { lvl: 2, name: 'Ổn định', range: '46–90\'', desc: '1–1.5 giờ học tập' },
      { lvl: 3, name: 'Tập trung', range: '91–150\'', desc: '1.5–2.5 giờ chuyên sâu' },
      { lvl: 4, name: 'Cường độ cao', range: '151–210\'', desc: '2.5–3.5 giờ hiệu quả' },
      { lvl: 5, name: 'Bứt phá', range: '>210\'', desc: 'Trên 3.5 giờ trong ngày' },
    ],
  };

  function heatLevel(mins, target, scaleMode) {
    if (!mins || mins <= 0) return 0;
    if (scaleMode === 'minutes') {
      if (mins <= 45) return 1;
      if (mins <= 90) return 2;
      if (mins <= 150) return 3;
      if (mins <= 210) return 4;
      return 5;
    }
    const base = target > 0 ? target : 180;
    const r = mins / base;
    if (r < 0.34) return 1;
    if (r < 0.67) return 2;
    if (r < 1.0) return 3;
    if (r < 1.25) return 4;
    return 5;
  }

  function fmtDateVi(d) {
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return `${days[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  }

  function deltaBadge(cur, prev, unit = '', isPct = false) {
    if (cur == null || prev == null || (prev === 0 && cur === 0)) return null;
    const diff = cur - prev;
    if (Math.abs(diff) < 0.005) return h('span.st-delta.flat.mono', '0' + unit + ' vs kỳ trước');
    const sign = diff > 0 ? '+' : '';
    const val = isPct ? `${sign}${Math.round(diff * 100)}đ%` : `${sign}${diff.toFixed(1)}${unit}`;
    return h('span.st-delta.mono' + (diff > 0 ? '.up' : '.dn'), `${val} vs kỳ trước`);
  }

  function readySubjects() {
    return LT.data.subjects.filter((s) => {
      const c = LT.data.content[s.id];
      return c && Array.isArray(c.topics) && c.topics.length > 0 && !c.topics.every((t) => t.isOutline);
    });
  }

  /* =========================================================================
   * BIỂU ĐỒ PHÚT HỌC MỖI NGÀY (Interactive SVG)
   * ========================================================================= */
  function buildDailyChartSection(days) {
    const A = LT.analytics, P = LT.progress;
    const byDay = A.minutesByDay();
    const today = LT.parseDay(LT.dayKey());
    const count = days > 0 ? Math.min(days, 90) : 60;
    const rows = [];
    for (let i = count - 1; i >= 0; i--) {
      const d = LT.addDays(today, -i);
      const k = LT.dayKey(d);
      rows.push({ k, d, m: byDay[k] || 0, t: P.targetMinutes(d) });
    }
    const activeRows = rows.filter((r) => r.m > 0);
    const hitDays = rows.filter((r) => r.t > 0 && r.m >= r.t).length;
    const avgMin = rows.length ? Math.round(rows.reduce((a, r) => a + r.m, 0) / rows.length) : 0;

    const readoutSlot = h('div.st-chart-readout.mono');
    const showReadout = (r) => {
      if (!r) {
        readoutSlot.replaceChildren(
          h('span.dim', `${count} ngày gần nhất`),
          h('span.rm-sep', '·'),
          h('span', `TB ${LT.fmtMin(avgMin)}/ngày`),
          h('span.rm-sep', '·'),
          h('span.green', `${hitDays} ngày đạt mục tiêu`),
        );
        return;
      }
      const pct = r.t ? Math.round((r.m / r.t) * 100) : null;
      const statusText = !r.m ? 'Nghỉ' : r.t && r.m >= r.t * 1.25 ? 'Vượt mục tiêu' : r.t && r.m >= r.t ? 'Đạt mục tiêu' : 'Chưa đạt mục tiêu';
      const statusCls = !r.m ? 'dim' : r.t && r.m >= r.t * 1.25 ? 'cyan' : r.t && r.m >= r.t ? 'green' : 'amber';
      readoutSlot.replaceChildren(
        h('b', fmtDateVi(r.d)),
        h('span.rm-sep', '·'),
        h('span', `${LT.fmtMin(r.m)}${r.t ? ` / ${LT.fmtMin(r.t)} (${pct}%)` : ''}`),
        h('span.rm-sep', '·'),
        h('span.' + statusCls, statusText),
      );
    };
    showReadout(null);

    const W = 820, H = 205, L = 38, R = 10, B = 24, T = 12;
    const maxV = Math.max(60, ...rows.map((r) => Math.max(r.m, r.t)));
    const stepGrid = maxV > 360 ? 120 : maxV > 180 ? 60 : 30;
    const bw = (W - L - R) / rows.length;
    const y = (v) => T + (H - T - B) * (1 - v / maxV);

    const s = svg('svg', {
      viewBox: `0 0 ${W} ${H}`,
      width: '100%',
      class: 'st-daily-svg',
      role: 'img',
      'aria-label': 'Biểu đồ số phút học mỗi ngày so với mục tiêu',
    });

    for (let v = 0; v <= maxV; v += stepGrid) {
      s.append(svg('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: 'var(--line)', 'stroke-width': 1 }));
      const tx = svg('text', { x: L - 6, y: y(v) + 3.5, 'text-anchor': 'end', 'font-size': 10, fill: 'var(--faint)', class: 'mono' });
      tx.textContent = v === 0 ? '0' : (v % 60 === 0 ? `${v / 60}h` : `${v}p`);
      s.append(tx);
    }

    // Đường trung bình kỳ
    if (avgMin > 0) {
      s.append(svg('line', {
        x1: L, x2: W - R, y1: y(avgMin), y2: y(avgMin),
        stroke: 'var(--cyan)', 'stroke-width': 1, 'stroke-dasharray': '4 4', opacity: 0.55,
      }));
    }

    const barGap = rows.length > 45 ? 1.5 : 3;
    rows.forEach((r, i) => {
      const x = L + i * bw;
      const barW = Math.max(2, bw - barGap);
      const barX = x + barGap / 2;
      const barH = Math.max(0, y(0) - y(r.m));
      const over = r.t > 0 && r.m >= r.t * 1.25;
      const hit = r.t > 0 && r.m >= r.t;
      const fill = over ? 'var(--cyan)' : hit ? 'var(--green)' : 'var(--amber)';

      const g = svg('g', { class: 'st-bar-col' });
      // Hit-area vô hình giúp hover dễ dàng ngay cả ngày 0 phút
      g.append(svg('rect', { x, y: T, width: bw, height: H - T - B, fill: 'transparent' }));
      if (barH > 0) {
        g.append(svg('rect', {
          x: barX, y: y(r.m), width: barW, height: barH,
          rx: Math.min(2.5, barW / 2), fill, class: 'st-bar-rect',
        }));
      } else {
        g.append(svg('rect', { x: barX, y: y(0) - 2, width: barW, height: 2, rx: 1, fill: 'var(--line2)' }));
      }
      if (r.t > 0) {
        g.append(svg('line', {
          x1: barX, x2: barX + barW, y1: y(r.t), y2: y(r.t),
          stroke: 'var(--text)', 'stroke-width': 1.4, opacity: 0.72,
        }));
      }
      const ti = svg('title');
      ti.textContent = `${r.k}: ${LT.fmtMin(r.m)}${r.t ? ` / mục tiêu ${LT.fmtMin(r.t)}` : ''}`;
      g.append(ti);
      g.addEventListener('mouseenter', () => showReadout(r));
      g.addEventListener('click', () => showReadout(r));
      s.append(g);

      const labelStep = rows.length <= 10 ? 1 : rows.length <= 31 ? 5 : 10;
      const lastIdx = rows.length - 1;
      if ((i % labelStep === 0 && lastIdx - i >= Math.ceil(labelStep / 2)) || i === lastIdx) {
        const tx = svg('text', { x: x + bw / 2, y: H - 6, 'text-anchor': 'middle', 'font-size': 10, fill: 'var(--dim)', class: 'mono' });
        tx.textContent = `${r.d.getDate()}/${r.d.getMonth() + 1}`;
        s.append(tx);
      }
    });
    s.addEventListener('mouseleave', () => showReadout(null));

    const legend = h('div.st-chart-leg',
      h('span.st-leg-item', h('i.st-swatch', { style: { background: 'var(--cyan)' } }), 'Vượt ≥125%'),
      h('span.st-leg-item', h('i.st-swatch', { style: { background: 'var(--green)' } }), 'Đạt mục tiêu'),
      h('span.st-leg-item', h('i.st-swatch', { style: { background: 'var(--amber)' } }), 'Đang tiến tới'),
      h('span.st-leg-item', h('i.st-leg-tick'), 'Vạch mục tiêu ngày'),
      avgMin > 0 ? h('span.st-leg-item', h('i.st-leg-dash'), `Trung bình ${LT.fmtMin(avgMin)}`) : null);

    return h('section.panel.st-section',
      h('div.st-sec-head',
        h('div',
          h('h2', 'Nhịp học hằng ngày'),
          readoutSlot),
        legend),
      activeRows.length === 0
        ? h('div.st-chart-empty',
          h('div.st-chart-wrap.faded', s),
          h('div.st-empty-bar',
            h('span.dim', 'Chưa có phiên học nào trong khoảng thời gian này.'),
            h('button.btn.primary.small', { type: 'button', onclick: () => LT.app.go('focus') }, 'Bắt đầu phiên Focus đầu tiên →')))
        : h('div.st-chart-wrap', s));
  }

  /* =========================================================================
   * BẢN ĐỒ NHIỆT + BẢNG MÀU NHIỆT TƯƠNG QUAN (24 TUẦN)
   * ========================================================================= */
  function buildHeatmapSection(weeks = 24) {
    const A = LT.analytics, P = LT.progress, S = LT.store;
    const byDay = A.minutesByDay();
    const sessionsByDay = {};
    for (const s of S.state.sessions) {
      const k = LT.dayKey(new Date(s.start));
      (sessionsByDay[k] = sessionsByDay[k] || []).push(s);
    }

    const today = LT.parseDay(LT.dayKey());
    const todayKey = LT.dayKey(today);
    const monday = LT.addDays(today, -((today.getDay() + 6) % 7));
    const start = LT.addDays(monday, -(weeks - 1) * 7);

    const cells = [];
    const levelCounts = [0, 0, 0, 0, 0, 0];
    let totalDays = 0;
    let windowMins = 0;
    let activeDaysInWindow = 0;

    for (let w = 0; w < weeks; w++) {
      for (let d = 0; d < 7; d++) {
        const day = LT.addDays(start, w * 7 + d);
        if (day > today) continue;
        const k = LT.dayKey(day);
        const mins = byDay[k] || 0;
        const target = P.targetMinutes(day);
        const lvl = heatLevel(mins, target, ui.heatScale);
        levelCounts[lvl] += 1;
        totalDays += 1;
        windowMins += mins;
        if (mins > 0) activeDaysInWindow += 1;
        cells.push({ w, d, day, k, mins, target, lvl, sessions: sessionsByDay[k] || [] });
      }
    }

    const stInfo = A.streaks(byDay);
    const metaLevels = HEAT_META[ui.heatScale];

    // Ô mặc định hiển thị ở thanh chi tiết ngày
    const defaultDay = ui.heatDay && cells.some((c) => c.k === ui.heatDay)
      ? ui.heatDay
      : (cells.slice().reverse().find((c) => c.mins > 0)?.k || todayKey);

    const cellRects = [];
    const detailSlot = h('div.st-heat-detail');
    let hoveredFilter = null;

    function paintDetail(dayKey) {
      const cell = cells.find((c) => c.k === dayKey) || cells[cells.length - 1];
      if (!cell) return;
      const lm = metaLevels[cell.lvl];
      const pct = cell.target > 0 ? Math.round((cell.mins / cell.target) * 100) : null;
      const rated = cell.sessions.filter((s) => s.completed && s.focus);
      const avgF = rated.length ? (rated.reduce((a, s) => a + s.focus, 0) / rated.length).toFixed(1) : null;

      const items = [
        h('span.st-hd-swatch', { style: { background: `var(--heat-${cell.lvl})` } }),
        h('div.st-hd-main',
          h('div.st-hd-top',
            h('b', fmtDateVi(cell.day)),
            cell.k === todayKey ? h('span.amber.mono', 'Hôm nay') : null,
            h('span.rm-sep', '·'),
            h('span.st-hd-lvl.mono', `Cấp ${cell.lvl}: ${lm.name}`)),
          h('div.st-hd-meta.mono',
            cell.mins > 0
              ? `${LT.fmtMin(cell.mins)}${cell.target ? ` / mục tiêu ${LT.fmtMin(cell.target)} (${pct}%)` : ''} · ${cell.sessions.length} phiên${avgF ? ` · Tập trung ${avgF}/5` : ''}`
              : `Chưa học${cell.target ? ` · Mục tiêu ngày: ${LT.fmtMin(cell.target)}` : ' · Ngày nghỉ theo lịch'}`)),
        h('span.spacer'),
        h('button.btn.small', {
          type: 'button',
          onclick: () => LT.app.go(cell.k === todayKey ? 'focus' : 'schedule'),
        }, cell.k === todayKey ? 'Học ngay (Focus) →' : 'Xem trong Lịch →'),
      ].filter(Boolean);
      detailSlot.replaceChildren(...items);
    }

    function syncHighlight() {
      const activeLvl = hoveredFilter != null ? hoveredFilter : ui.heatFilter;
      for (const { el, cell } of cellRects) {
        const isSel = cell.k === (ui.heatDay || defaultDay);
        const isMatch = activeLvl == null || cell.lvl === activeLvl;
        el.classList.toggle('sel', isSel);
        el.classList.toggle('dimmed', !isMatch);
        el.classList.toggle('boost', activeLvl != null && cell.lvl === activeLvl);
      }
    }

    // Dựng SVG bản đồ nhiệt 24 tuần với trục tháng & trục thứ
    const cSize = 15, gap = 3.5, L = 28, T = 18;
    const svgW = L + weeks * (cSize + gap) + 4;
    const svgH = T + 7 * (cSize + gap) + 2;
    const heatSvg = svg('svg', {
      viewBox: `0 0 ${svgW} ${svgH}`,
      width: '100%',
      class: 'st-heat-svg',
      role: 'img',
      'aria-label': `Bản đồ nhiệt hoạt động học tập ${weeks} tuần gần nhất`,
    });

    // Nhãn tháng ở đỉnh cột
    let lastMonth = -1;
    for (let w = 0; w < weeks; w++) {
      const colStart = LT.addDays(start, w * 7);
      const m = colStart.getMonth();
      if (m !== lastMonth && (w === 0 || w < weeks - 1)) {
        const tx = svg('text', {
          x: L + w * (cSize + gap),
          y: 11,
          'font-size': 10,
          fill: 'var(--dim)',
          class: 'mono',
        });
        tx.textContent = `Th${m + 1}`;
        heatSvg.append(tx);
        lastMonth = m;
      }
    }

    // Nhãn thứ bên trái
    ['T2', '', 'T4', '', 'T6', '', 'CN'].forEach((lbl, i) => {
      if (!lbl) return;
      const tx = svg('text', {
        x: 0,
        y: T + i * (cSize + gap) + 11,
        'font-size': 10,
        fill: 'var(--faint)',
        class: 'mono',
      });
      tx.textContent = lbl;
      heatSvg.append(tx);
    });

    // Các ô ngày
    for (const cell of cells) {
      const x = L + cell.w * (cSize + gap);
      const yPos = T + cell.d * (cSize + gap);
      const r = svg('rect', {
        x, y: yPos, width: cSize, height: cSize, rx: 3,
        class: `st-hcell lvl-${cell.lvl}`,
        tabindex: '0',
        role: 'button',
        'aria-label': `${cell.k}: ${LT.fmtMin(cell.mins)} (${metaLevels[cell.lvl].name})`,
      });
      const ti = svg('title');
      ti.textContent = `${fmtDateVi(cell.day)} · ${LT.fmtMin(cell.mins)}${cell.target ? ` / ${LT.fmtMin(cell.target)}` : ''} · Cấp ${cell.lvl} (${metaLevels[cell.lvl].name})`;
      r.append(ti);
      r.addEventListener('mouseenter', () => paintDetail(cell.k));
      r.addEventListener('focus', () => paintDetail(cell.k));
      r.addEventListener('click', () => {
        ui.heatDay = cell.k;
        paintDetail(cell.k);
        syncHighlight();
      });
      r.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          ui.heatDay = cell.k;
          paintDetail(cell.k);
          syncHighlight();
        }
      });
      heatSvg.append(r);
      cellRects.push({ el: r, cell });
    }
    heatSvg.addEventListener('mouseleave', () => paintDetail(ui.heatDay || defaultDay));

    // Bảng màu nhiệt tương quan (Thermal Color Scale Bar + Interactive Tier Breakdown)
    const scaleCards = metaLevels.map((lm) => {
      const cnt = levelCounts[lm.lvl];
      const share = totalDays ? Math.round((cnt / totalDays) * 100) : 0;
      const active = ui.heatFilter === lm.lvl;
      const btn = h('button.st-scale-item' + (active ? '.on' : ''), {
        type: 'button',
        'aria-pressed': String(active),
        title: `${lm.name} (${lm.range}): ${lm.desc} — Bấm để lọc nổi bật trên bản đồ nhiệt`,
        onmouseenter: () => { hoveredFilter = lm.lvl; syncHighlight(); },
        onmouseleave: () => { hoveredFilter = null; syncHighlight(); },
        onclick: () => {
          ui.heatFilter = ui.heatFilter === lm.lvl ? null : lm.lvl;
          LT.app.render();
        },
      },
        h('div.st-sc-top',
          h('span.st-sc-swatch', { style: { background: `var(--heat-${lm.lvl})` } }),
          h('span.st-sc-name', lm.name),
          h('span.spacer'),
          h('span.st-sc-cnt.mono', `${cnt}d`)),
        h('div.st-sc-range.mono', lm.range),
        h('div.st-sc-bar', h('span', { style: { width: `${share}%`, background: `var(--heat-${lm.lvl})` } })));
      return btn;
    });

    const thermalScale = h('div.st-scale-box',
      h('div.st-scale-head',
        h('div.st-scale-title',
          h('span.label', { style: { margin: 0 } }, 'Bảng màu nhiệt & tương quan mức độ'),
          h('span.dim', { style: { fontSize: '12px' } },
            ui.heatFilter != null
              ? `Đang lọc nổi bật: Cấp ${ui.heatFilter} (${metaLevels[ui.heatFilter].name}) — bấm lại để xem toàn bộ`
              : 'Di chuột hoặc bấm từng mức nhiệt để đối chiếu các ngày tương ứng trên bản đồ')),
        ui.heatFilter != null
          ? h('button.btn.small.ghost', { type: 'button', onclick: () => { ui.heatFilter = null; LT.app.render(); } }, 'Bỏ lọc mức nhiệt')
          : null),
      h('div.st-ramp-wrap',
        h('div.st-ramp-bar'),
        h('div.st-ramp-ticks.mono',
          h('span', ui.heatScale === 'ratio' ? 'Lạnh · 0%' : 'Lạnh · 0\''),
          h('span', ui.heatScale === 'ratio' ? 'Ổn định · 50%' : 'Ổn định · 90\''),
          h('span', ui.heatScale === 'ratio' ? 'Đạt chuẩn · 100%' : 'Cường độ cao · 180\''),
          h('span', ui.heatScale === 'ratio' ? 'Đỉnh nhiệt · ≥125%' : 'Đỉnh nhiệt · >210\''))),
      h('div.st-scale-grid', ...scaleCards));

    // Các chỉ số tóm tắt nhịp độ đi kèm heatmap
    const avgActive = activeDaysInWindow ? Math.round(windowMins / activeDaysInWindow) : 0;
    const summaryStrip = h('div.st-heat-stats',
      h('div.st-hs-item', h('span.label', 'Chuỗi hiện tại'), h('b.mono' + (stInfo.current > 0 ? '.green' : ''), `${stInfo.current} ngày`)),
      h('div.st-hs-item', h('span.label', 'Chuỗi dài nhất'), h('b.mono', `${stInfo.best} ngày`)),
      h('div.st-hs-item', h('span.label', `Ngày có học (${weeks}T)`), h('b.mono', `${activeDaysInWindow} / ${totalDays}`)),
      h('div.st-hs-item', h('span.label', 'TB mỗi ngày có học'), h('b.mono', avgActive ? LT.fmtMin(avgActive) : '—')));

    // Điều khiển chế độ bảng màu & thang đo
    const paletteSeg = h('div.seg', { role: 'group', 'aria-label': 'Bảng màu bản đồ nhiệt' },
      [['thermal', 'Màu nhiệt'], ['forest', 'Xanh rừng']].map(([k, lbl]) =>
        h('button' + (ui.heatPalette === k ? '.on' : ''), {
          type: 'button',
          onclick: () => { ui.heatPalette = k; LT.app.render(); },
        }, lbl)));

    const scaleSeg = h('div.seg', { role: 'group', 'aria-label': 'Thang đo cường độ' },
      [['ratio', '% Mục tiêu'], ['minutes', 'Số phút']].map(([k, lbl]) =>
        h('button' + (ui.heatScale === k ? '.on' : ''), {
          type: 'button',
          onclick: () => { ui.heatScale = k; ui.heatFilter = null; LT.app.render(); },
        }, lbl)));

    paintDetail(defaultDay);
    syncHighlight();

    return h('section.panel.st-section.st-heat-wrap', { 'data-palette': ui.heatPalette },
      h('div.st-sec-head',
        h('div',
          h('h2', `Bản đồ nhiệt ${weeks} tuần`),
          h('div.dim', { style: { fontSize: '12.5px' } },
            ui.heatScale === 'ratio'
              ? 'Màu thể hiện tỉ lệ hoàn thành mục tiêu học của từng ngày (từ lạnh → nóng).'
              : 'Màu thể hiện tổng thời lượng học tuyệt đối trong ngày (từ lạnh → nóng).')),
        h('div.row', { style: { gap: '8px' } }, scaleSeg, paletteSeg)),
      summaryStrip,
      h('div.st-heat-scroll', heatSvg),
      thermalScale,
      detailSlot);
  }

  /* =========================================================================
   * TAB 2: CHẤT LƯỢNG TẬP TRUNG & GỢI Ý ĐIỀU CHỈNH
   * ========================================================================= */
  function focusBreakdownCard(title, subtitle, groups, order, labelMap = {}) {
    const keys = (order || Object.keys(groups)).filter((k) => groups[k]);
    const bestKey = keys.length ? keys.reduce((best, k) => (groups[k].avg > groups[best].avg ? k : best), keys[0]) : null;
    return h('div.st-fb-col',
      h('div.st-fb-head',
        h('h3', title),
        h('span.dim', { style: { fontSize: '12px' } }, subtitle)),
      keys.length
        ? h('div.st-fb-list', keys.map((k) => {
          const g = groups[k];
          const frac = LT.clamp(g.avg / 5, 0, 1);
          const isBest = keys.length > 1 && k === bestKey;
          const barCls = g.avg >= 4 ? 'green' : g.avg >= 3 ? 'amber' : 'red';
          return h('div.st-fb-row',
            h('div.st-fb-top',
              h('span.st-fb-name', labelMap[k] || k),
              isBest ? h('span.green.mono', { style: { fontSize: '11px' } }, 'Cao nhất') : null,
              h('span.spacer'),
              h('b.mono', `${g.avg.toFixed(1)}/5`),
              h('span.dim.mono', { style: { fontSize: '11.5px' } }, `(${g.n} phiên)`)),
            h('div.bar.thin.' + barCls, h('span', { style: { width: `${Math.round(frac * 100)}%` } })));
        }))
        : h('div.st-fb-empty.dim', 'Chưa có phiên hoàn thành có chấm điểm tập trung.'));
  }

  function subjectProgressPanel() {
    const P = LT.progress;
    const subs = LT.data.subjects.filter((x) => P.studyTopics(x.id).length);
    const recent = P.learningTopics()[0];
    const sid = subs.some((x) => x.id === statSubject) ? statSubject : (recent ? P.subjectOfTopic(recent.id) : 'algo');
    const subject = subs.find((x) => x.id === sid) || subs[0];
    const content = LT.data.content[subject.id];
    const sel = h('select', { 'aria-label': 'Môn', onchange: (e) => { statSubject = e.target.value; LT.app.render(); } },
      subs.map((x) => h('option', { value: x.id, selected: x.id === subject.id }, `${x.code} · ${x.name}`)));
    const c = P.topicCounts(subject.id);
    const detailed = P.allTopics(subject.id).length > 0;
    const act = P.minutesBySubject()[subject.id] || { min: 0 };
    const rows = content.tiers.map((t) => {
      const topics = P.studyTopics(subject.id).filter((x) => x.tier === t.key);
      if (!topics.length) return null;
      const tp = P.tierProgress(subject.id, t.key);
      const done = topics.filter((x) => ['done', 'skip'].includes(LT.store.topic(x.id).status)).length;
      return h('tr', h('td', h('span.rank.' + t.color, t.rank)), h('td', t.name, t.locked ? h('span.faint', ' · đề cương') : null), h('td.num.dim', `${done}/${topics.length}`),
        h('td', { style: { width: '36%' } }, LT.bar(tp)), h('td.num', LT.pct(tp)));
    });
    return h('div.panel', h('div.panel-head', h('h2', 'Tiến độ theo môn'), sel),
      h('p.dim', { style: { marginTop: 0 } }, detailed ? `P = ${LT.pct(P.subjectProgress(subject.id))} (chủ đề chi tiết) · ` : '', `xong ${c.done + c.skip}/${c.total} chủ đề · đang học ${c.learning} · đã học ${(act.min / 60).toFixed(1)}h`),
      h('div.table-wrap', h('table', h('thead', h('tr', h('th', 'Bậc'), h('th', 'Tên'), h('th.num', 'Xong'), h('th', 'Tiến độ'), h('th.num', 'p'))), h('tbody', rows))),
      h('p.faint', { style: { fontSize: '12px' } }, 'Tiến độ bậc đề cương tính theo checkpoint Làm/Hiểu đã tick (hoặc trạng thái Xong/Miễn).'));
  }

  function subjectTimePanel(list, days) {
    const P = LT.progress;
    const by = P.minutesBySubject(list);
    const untagged = list.filter((x) => !x.topic || !P.subjectOfTopic(x.topic)).reduce((a, x) => a + (x.actual || 0), 0);
    const rows = LT.data.subjects.filter((x) => by[x.id]).sort((a, b) => by[b.id].min - by[a.id].min);
    const max = Math.max(1, ...rows.map((x) => by[x.id].min), untagged);
    return h('div.panel', h('div.panel-head', h('h2', 'Giờ học theo môn'), h('span.dim', `${days > 0 ? days + ' ngày' : 'toàn bộ'} · theo chủ đề gắn ở phiên Focus`)),
      rows.length || untagged ? h('table', h('tbody',
        rows.map((x) => h('tr', h('td', h('b', x.code)), h('td', x.name), h('td', { style: { width: '36%' } }, LT.bar(by[x.id].min / max, 'thin')), h('td.num', LT.fmtMin(by[x.id].min)), h('td.num.dim', `gần nhất ${by[x.id].last.slice(5).split('-').reverse().join('/')}`))),
        untagged ? h('tr', h('td', '—'), h('td.dim', 'Không gắn chủ đề'), h('td', LT.bar(untagged / max, 'thin')), h('td.num', LT.fmtMin(untagged)), h('td')) : null))
        : h('div.dim', 'Chưa có phiên nào trong khoảng này.'));
  }

  function buildQualityTab(list) {
    const A = LT.analytics, S = LT.store;
    const blocks = S.state.settings.blocks || [];
    const blockMap = Object.fromEntries(blocks.map((b) => [b.id, `${b.id} · ${b.name}`]));

    // Phân bổ thời gian theo khối học
    const minByBlock = {};
    let totalMin = 0;
    for (const s of list) {
      const k = s.block || 'Khác';
      const mins = s.actual || 0;
      minByBlock[k] = (minByBlock[k] || 0) + mins;
      totalMin += mins;
    }
    const kindColor = { deep: 'var(--violet)', practice: 'var(--cyan)', review: 'var(--amber)' };
    const blockDist = Object.entries(minByBlock)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([id, mins]) => {
        const b = blocks.find((x) => x.id === id);
        return {
          id,
          label: b ? `${b.id} · ${b.name}` : id,
          mins,
          share: totalMin ? mins / totalMin : 0,
          color: b ? (kindColor[b.kind] || 'var(--green)') : 'var(--dim)',
        };
      });

    const sigLabels = { good: ['Tốt', 'green'], bad: ['Cần điều chỉnh', 'red'], info: ['Gợi ý', 'amber'] };
    const suggestions = A.suggestions();

    return h('div.stack',
      h('section.panel',
        h('div.st-sec-head',
          h('div',
            h('h2', 'Tín hiệu & Gợi ý điều chỉnh'),
            h('div.dim', { style: { fontSize: '12.5px' } }, 'Phân tích tự động từ 14 ngày học gần nhất.')),
          h('span.dim.mono', { style: { fontSize: '12px' } }, `${suggestions.length} nhận định`)),
        h('div.st-sig-list', suggestions.map((s) => {
          const [lbl, cls] = sigLabels[s.kind] || ['Gợi ý', 'amber'];
          return h('div.st-sig-item.' + s.kind,
            h('span.st-sig-lbl.mono.' + cls, lbl),
            h('p.st-sig-text', s.text));
        }))),

      h('section.panel',
        h('div.st-sec-head',
          h('div',
            h('h2', 'Tương quan mức độ tập trung'),
            h('div.dim', { style: { fontSize: '12.5px' } }, 'Điểm tập trung trung bình (thang 1–5) theo khung giờ, độ dài phiên và khối học.'))),
        h('div.st-fb-grid',
          focusBreakdownCard('Theo khung giờ', 'Sáng / Chiều / Tối / Đêm', A.groupFocus(list, (s) => A.bucketOf(s.start)), ['sáng', 'chiều', 'tối', 'đêm'], { sáng: 'Buổi sáng (5h–11h)', chiều: 'Buổi chiều (11h–17h)', tối: 'Buổi tối (17h–22h)', đêm: 'Đêm muộn (22h–5h)' }),
          focusBreakdownCard('Theo độ dài phiên', 'Thời lượng đặt trên timer', A.groupFocus(list, A.durationBucket), ['≤30\'', '31–55\'', '>55\''], { '≤30\'': 'Ngắn (≤30 phút)', '31–55\'': 'Vừa (31–55 phút)', '>55\'': 'Dài (>55 phút)' }),
          focusBreakdownCard('Theo khối học', 'So sánh chất lượng từng khối', A.groupFocus(list, (s) => s.block || '—'), null, blockMap))),

      h('section.panel',
        h('div.st-sec-head',
          h('div',
            h('h2', 'Phân bổ thời gian theo khối học'),
            h('div.dim', { style: { fontSize: '12.5px' } }, `Tổng ${LT.fmtMin(totalMin)} trong kỳ đang xem.`))),
        blockDist.length
          ? h('div',
            h('div.st-dist-bar', blockDist.map((d) =>
              h('span', { style: { flex: String(d.mins), background: d.color }, title: `${d.label}: ${LT.fmtMin(d.mins)} (${Math.round(d.share * 100)}%)` }))),
            h('div.st-dist-list', blockDist.map((d) =>
              h('div.st-dist-row',
                h('span.st-swatch', { style: { background: d.color } }),
                h('span.st-dist-name', d.label),
                h('span.spacer'),
                h('span.mono', LT.fmtMin(d.mins)),
                h('span.dim.mono', { style: { width: '44px', textAlign: 'right' } }, `${Math.round(d.share * 100)}%`)))))
          : h('div.empty', 'Chưa có phiên học nào để phân bổ theo khối.')));
  }

  /* =========================================================================
   * TAB 3: TIẾN ĐỘ HỌC PHẦN & NHẬT KÝ PHIÊN
   * ========================================================================= */
  function buildProgressAndLogTab(list) {
    const P = LT.progress, S = LT.store;
    const subjects = readySubjects();
    if (!subjects.some((s) => s.id === ui.progressSubject) && subjects.length) {
      ui.progressSubject = subjects[0].id;
    }
    const curSub = subjects.find((s) => s.id === ui.progressSubject) || subjects[0];
    const content = curSub ? LT.data.content[curSub.id] : null;
    const pace = curSub ? P.pace(curSub.id) : { P: 0, E: 0, rho: null };

    const subTabs = h('div.st-sub-strip', subjects.map((s) => {
      const pVal = P.subjectProgress(s.id);
      const on = curSub && s.id === curSub.id;
      return h('button.st-sub-btn' + (on ? '.on' : ''), {
        type: 'button',
        onclick: () => { ui.progressSubject = s.id; LT.app.render(); },
      },
        h('span.mono.st-sub-code', s.code),
        h('span.st-sub-name', s.name),
        h('span.mono.dim', LT.pct(pVal)));
    }));

    const progressPanel = h('section.panel',
      h('div.st-sec-head',
        h('div',
          h('h2', `Tiến độ học phần · ${curSub ? curSub.name : ''}`),
          h('div.dim.mono', { style: { fontSize: '12px' } },
            `Tiến độ P = ${LT.pct(pace.P)} · Kỳ vọng E = ${LT.pct(pace.E)} · Nhịp ρ = ${pace.rho == null ? '—' : pace.rho.toFixed(2)}`)),
        curSub ? h('a.btn.small', { href: `#module-${curSub.id}` }, `Mở ${curSub.code} →`) : null),
      subTabs,
      content
        ? h('div.table-wrap',
          h('table',
            h('thead', h('tr', h('th', 'Tầng'), h('th', 'Nội dung'), h('th', 'Tiến độ'), h('th.num', '%'))),
            h('tbody', content.tiers.filter((t) => !t.locked).map((t) => {
              const tp = P.tierProgress(curSub.id, t.key);
              return h('tr',
                h('td', h('span.rank.' + t.color, t.rank)),
                h('td', t.name),
                h('td', { style: { width: '42%' } }, LT.bar(tp)),
                h('td.num', LT.pct(tp)));
            }))))
        : h('div.empty', 'Chưa có học phần nào có nội dung chi tiết.'));

    // Nhật ký phiên học có bộ lọc
    const allSessions = [...S.state.sessions].reverse();
    const blockIds = Array.from(new Set(allSessions.map((s) => s.block).filter(Boolean)));
    const filtered = allSessions.filter((s) => {
      if (ui.logStatus === 'done' && (!s.completed || s.manual)) return false;
      if (ui.logStatus === 'aborted' && s.completed) return false;
      if (ui.logStatus === 'manual' && !s.manual) return false;
      if (ui.logBlock !== 'all' && (s.block || '') !== ui.logBlock) return false;
      return true;
    }).slice(0, 50);

    const statusSeg = h('div.seg', { role: 'group', 'aria-label': 'Lọc kết quả phiên' },
      [['all', 'Tất cả'], ['done', 'Hoàn thành'], ['aborted', 'Bỏ ngang'], ['manual', 'Ghi tay']].map(([k, lbl]) =>
        h('button' + (ui.logStatus === k ? '.on' : ''), {
          type: 'button',
          onclick: () => { ui.logStatus = k; LT.app.render(); },
        }, lbl)));

    const blkSelect = blockIds.length
      ? h('select', {
        'aria-label': 'Lọc theo khối học',
        onchange: (e) => { ui.logBlock = e.target.value; LT.app.render(); },
      },
        h('option', { value: 'all', selected: ui.logBlock === 'all' }, 'Mọi khối'),
        ...blockIds.map((b) => h('option', { value: b, selected: ui.logBlock === b }, `Khối ${b}`)))
      : null;

    const logPanel = h('section.panel',
      h('div.st-sec-head',
        h('div',
          h('h2', 'Nhật ký phiên học'),
          h('div.dim.mono', { style: { fontSize: '12px' } }, `Hiển thị ${filtered.length} / ${allSessions.length} phiên gần nhất`)),
        h('div.row', { style: { gap: '8px' } }, statusSeg, blkSelect)),
      filtered.length
        ? h('div.table-wrap',
          h('table',
            h('thead',
              h('tr',
                h('th', 'Thời điểm'),
                h('th', 'Khối'),
                h('th', 'Chủ đề'),
                h('th.num', 'Phút'),
                h('th', 'Trạng thái'),
                h('th.num', 'Tập trung'),
                h('th.num', 'Phân tâm'),
                h('th', 'Ghi chú'),
                h('th', ''))),
            h('tbody', filtered.map((s) => {
              const statusNode = !s.completed
                ? h('span.red', '✗ Bỏ ngang')
                : s.manual
                  ? h('span.cyan', '✎ Ghi tay')
                  : h('span.green', '✓ Hoàn thành');
              return h('tr',
                h('td.mono', { style: { whiteSpace: 'nowrap', fontSize: '12px' } },
                  new Date(s.start).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })),
                h('td.mono', s.block || '—'),
                h('td', s.topic ? (P.topicById(s.topic)?.title || s.topic) : h('span.dim', '—')),
                h('td.num', `${s.actual || 0}'`),
                h('td', { style: { whiteSpace: 'nowrap' } }, statusNode),
                h('td.num', s.focus ? `${s.focus}/5` : '—'),
                h('td.num', s.distractions ?? '—'),
                h('td.dim', s.result || s.intent || ''),
                h('td', LT.confirmButton('×', 'Xoá?', () => { S.deleteSession(s.id); LT.app.render(); }, 'btn.small.ghost')));
            }))))
        : h('div.empty',
          allSessions.length
            ? 'Không có phiên nào khớp bộ lọc hiện tại.'
            : h('div',
              h('div', { style: { marginBottom: '10px' } }, 'Chưa có phiên học nào được ghi lại.'),
              h('button.btn.primary.small', { type: 'button', onclick: () => LT.app.go('focus') }, 'Bắt đầu phiên Focus →'))));

    return h('div.stack', subjectProgressPanel(), subjectTimePanel(list, ui.windowDays), progressPanel, logPanel);
  }

  /* =========================================================================
   * RENDER CHÍNH (#stats)
   * ========================================================================= */
  LT.views.stats = {
    title: 'Thống kê',
    render(root) {
      const A = LT.analytics, S = LT.store;
      const list = ui.windowDays > 0 ? A.lastDays(ui.windowDays) : S.state.sessions;
      const prevList = ui.windowDays > 0 ? A.previousDays(ui.windowDays) : null;
      const m = A.metrics(list);
      const pm = prevList ? A.metrics(prevList) : null;
      const stInfo = A.streaks();

      const rangeSeg = h('div.seg', { role: 'group', 'aria-label': 'Khoảng thời gian thống kê' },
        [[7, '7 ngày'], [30, '30 ngày'], [90, '90 ngày'], [0, 'Tất cả']].map(([d, lbl]) =>
          h('button' + (ui.windowDays === d ? '.on' : ''), {
            type: 'button',
            onclick: () => { ui.windowDays = d; LT.app.render(); },
          }, lbl)));

      const tabSeg = h('div.seg', { role: 'tablist', 'aria-label': 'Nhóm thống kê' },
        [['overview', 'Tổng quan & Heatmap'], ['quality', 'Chất lượng & Gợi ý'], ['log', 'Tiến độ & Nhật ký']].map(([k, lbl]) =>
          h('button' + (ui.tab === k ? '.on' : ''), {
            type: 'button',
            role: 'tab',
            'aria-selected': String(ui.tab === k),
            onclick: () => { ui.tab = k; LT.app.render(); },
          }, lbl)));

      const kpiCard = (label, value, sub, barFrac, barCls, delta) => h('div.panel.st-kpi',
        h('div.st-kpi-top',
          h('span.label', { style: { margin: 0 } }, label),
          delta || null),
        h('div.stat', value),
        sub ? h('div.st-kpi-sub.mono', sub) : null,
        barFrac != null ? h('div.bar.thin' + (barCls ? '.' + barCls : ''), h('span', { style: { width: `${Math.round(LT.clamp(barFrac, 0, 1) * 100)}%` } })) : null);

      const avgDailyH = ui.windowDays > 0 ? m.H / ui.windowDays : (stInfo.activeDays ? m.H / stInfo.activeDays : 0);
      const kpiStrip = h('div.grid.g4.st-kpis',
        kpiCard(
          'Tổng giờ học (H)',
          `${m.H.toFixed(1)}h`,
          `${m.count} phiên · TB ${avgDailyH.toFixed(1)}h/ngày`,
          null,
          null,
          pm ? deltaBadge(m.H, pm.H, 'h') : null,
        ),
        kpiCard(
          'Giờ hiệu dụng',
          `${m.Heff.toFixed(1)}h`,
          m.eff != null ? `Hiệu suất ${LT.pct(m.eff)}` : 'Chưa có phiên hoàn thành',
          m.eff != null ? m.eff : 0,
          m.eff != null && m.eff < 0.6 ? 'amber' : '',
          pm && m.eff != null && pm.eff != null ? deltaBadge(m.eff, pm.eff, '', true) : null,
        ),
        kpiCard(
          'Tỉ lệ hoàn thành',
          m.completion != null ? LT.pct(m.completion) : '—',
          m.completion != null ? 'Trên tổng số phiên timer' : 'Chưa có phiên timer',
          m.completion != null ? m.completion : 0,
          m.completion != null && m.completion < 0.7 ? 'amber' : '',
          pm && m.completion != null && pm.completion != null ? deltaBadge(m.completion, pm.completion, '', true) : null,
        ),
        kpiCard(
          'Tập trung TB',
          m.avgFocus != null ? `${m.avgFocus.toFixed(1)}/5` : '—',
          m.avgDistr != null ? `${m.avgDistr.toFixed(1)} phân tâm/phiên · Chuỗi ${stInfo.current}d` : `Chuỗi hiện tại ${stInfo.current} ngày`,
          m.avgFocus != null ? m.avgFocus / 5 : 0,
          m.avgFocus != null && m.avgFocus < 3 ? 'amber' : '',
          pm && m.avgFocus != null && pm.avgFocus != null ? deltaBadge(m.avgFocus, pm.avgFocus, '') : null,
        ));

      let body;
      if (ui.tab === 'overview') {
        body = h('div.stack',
          kpiStrip,
          buildHeatmapSection(24),
          buildDailyChartSection(ui.windowDays));
      } else if (ui.tab === 'quality') {
        body = buildQualityTab(list);
      } else {
        body = buildProgressAndLogTab(list);
      }

      root.append(
        h('div.page-head.st-page-head',
          h('div',
            h('h1', 'Thống kê học tập'),
            h('div.st-head-meta.mono',
              h('span', ui.windowDays > 0 ? `Kỳ ${ui.windowDays} ngày` : 'Toàn bộ lịch sử'),
              h('span.rm-sep', '·'),
              h('span', `${m.count} phiên`),
              h('span.rm-sep', '·'),
              h('span', `Chuỗi ${stInfo.current} ngày`))),
          h('span.spacer'),
          rangeSeg),
        h('div.st-topbar',
          tabSeg,
          h('a.btn.small', { href: '#focus' }, '+ Phiên Focus')),
        body);
    },
  };
})();
