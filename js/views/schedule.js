/* Lịch: xem tuần, sắp xếp khối học theo từng thứ (hoặc riêng một ngày), sửa khối, lộ trình và timer.
 * Dữ liệu: settings.dailyMinutes, settings.blocks, settings.dayPlans (mẫu theo thứ), settings.dayOverrides (ngoại lệ theo ngày). */
(function () {
  const LT = window.LT; const { h } = LT;

  const WD_FULL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const KIND = { deep: 'Tư duy sâu', practice: 'Luyện tay', review: 'Ôn tập' };
  const ui = { week: null, sel: null, scope: 'weekday' };
  const fmtD = (d) => `${d.getDate()}/${d.getMonth() + 1}`;
  const mondayOf = (d) => LT.addDays(LT.parseDay(LT.dayKey(d)), -((d.getDay() + 6) % 7));

  const st = () => LT.store.state.settings;
  const allIds = () => st().blocks.map((b) => b.id);
  const keep = (ids) => ids.filter((id) => allIds().includes(id));
  function weekdayIds(dow) { const p = st().dayPlans?.[dow]; return p ? keep(p) : allIds(); }
  function scopeIds(scope, date) {
    const ov = st().dayOverrides?.[LT.dayKey(date)];
    if (scope === 'date' && ov?.plan) return keep(ov.plan);
    return weekdayIds(String(date.getDay()));
  }
  function scopeMinutes(scope, date) {
    const ov = st().dayOverrides?.[LT.dayKey(date)];
    if (scope === 'date') return ov?.minutes != null ? Number(ov.minutes) : LT.progress.targetMinutes(date);
    return Number(st().dailyMinutes[String(date.getDay())] || 0);
  }
  function saveIds(scope, date, ids, msg) {
    const S = LT.store; const k = LT.dayKey(date);
    if (scope === 'weekday') S.setSetting('dayPlans', { ...(st().dayPlans || {}), [String(date.getDay())]: ids });
    else { const ov = st().dayOverrides?.[k] || {}; S.setSetting('dayOverrides', { ...(st().dayOverrides || {}), [k]: { ...ov, plan: ids } }); }
    if (msg) LT.toast(msg);
    LT.app.render();
  }
  function saveMinutes(scope, date, v) {
    const S = LT.store; const k = LT.dayKey(date);
    v = LT.clamp(Math.round(Number(v) || 0), 0, 720);
    if (scope === 'weekday') { st().dailyMinutes[String(date.getDay())] = v; S.touch('core'); }
    else { const ov = st().dayOverrides?.[k] || {}; S.setSetting('dayOverrides', { ...(st().dayOverrides || {}), [k]: { ...ov, minutes: v } }); }
    LT.app.render();
  }
  /** Phút của từng khối khi chia `total` theo tỉ lệ phút ngày đầy đủ (giống progress.dayBlocks) */
  function split(ids, total) {
    const blocks = ids.map((id) => st().blocks.find((b) => b.id === id)).filter(Boolean);
    const full = blocks.reduce((a, b) => a + Number(b.minutes || 0), 0) || 1;
    return Object.fromEntries(blocks.map((b) => [b.id, total ? Math.max(10, Math.round((b.minutes * total) / full / 5) * 5) : 0]));
  }

  // ---------- planner tuần ----------
  function planner(mon) {
    const P = LT.progress, A = LT.analytics;
    const todayK = LT.dayKey();
    const wrap = h('div.planner');
    for (let i = 0; i < 7; i++) {
      const d = LT.addDays(mon, i); const k = LT.dayKey(d);
      const target = P.targetMinutes(d); const blocks = P.dayBlocks(d); const ov = P.dayOverride(d);
      const done = {};
      for (const s of A.sessionsBetween(d, LT.addDays(d, 1))) done[s.block] = (done[s.block] || 0) + (s.actual || 0);
      const tl = P.timeline(d);
      const list = h('div.pblocks', { style: { display: 'flex', flexDirection: 'column', gap: '5px', flex: '1' } }, blocks.map((b) => h('div.pblk.' + (b.kind || 'deep'), {
        'data-key': b.id, draggable: 'true', title: `${b.id} · ${b.name} · ${LT.fmtMin(b.minutes)}${done[b.id] ? ` · đã học ${LT.fmtMin(done[b.id])}` : ''} — kéo để đổi thứ tự`,
        style: { flexGrow: String(Math.max(1, b.minutes / 30)) } },
        done[b.id] ? h('i.fill', { style: { width: `${Math.min(100, (done[b.id] / b.minutes) * 100)}%` } }) : null,
        h('b', `${b.id} · ${LT.fmtMin(b.minutes)}`), h('span', b.name))));
      if (blocks.length) LT.sortable(list, (ids) => saveIds(ov?.plan ? 'date' : 'weekday', d, ids, ov?.plan ? `Đã đổi thứ tự riêng ngày ${fmtD(d)}` : `Đã đổi thứ tự cho mọi ${WD_FULL[d.getDay()]}`));
      wrap.append(h('div.pday' + (k === todayK ? '.today' : '') + (k === ui.sel ? '.sel' : '') + (target ? '' : '.off'), {
        role: 'button', tabindex: '0', 'aria-pressed': String(k === ui.sel), 'aria-label': `${WD_FULL[d.getDay()]} ${fmtD(d)}: ${LT.fmtMin(target)}`,
        onclick: () => { ui.sel = k; LT.app.render(); },
        onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ui.sel = k; LT.app.render(); } } },
        h('div.pd-head', h('span.pd-name', LT.WEEKDAYS[d.getDay()]), h('span.pd-date', fmtD(d))),
        h('div.pd-head', h('span.pd-total', target ? LT.fmtMin(target) : 'Nghỉ'),
          ov ? h('span.pd-flag', { title: 'Ngày này có lịch riêng' }, 'riêng') : tl.isLight ? h('span.pd-flag', { title: 'Tuần nhẹ: 50%' }, 'nhẹ') : null),
        blocks.length ? list : h('div.faint', { style: { fontSize: '12px', margin: 'auto 0', textAlign: 'center' } }, '— nghỉ —')));
    }
    return wrap;
  }

  // ---------- sửa một ngày ----------
  function editor(date) {
    const P = LT.progress;
    const k = LT.dayKey(date); const dow = String(date.getDay());
    const ov = P.dayOverride(date);
    const scope = ui.scope;
    const ids = scopeIds(scope, date);
    // Khối đang tắt hiện ở vị trí mặc định của nó, để bật/tắt không làm các hàng nhảy chỗ
    const order = [...ids];
    allIds().forEach((id, idx) => { if (!ids.includes(id)) order.splice(Math.min(idx, order.length), 0, id); });
    const on = new Set(ids);
    const total = scopeMinutes(scope, date);
    const mins = split(ids, total);
    const commit = (newOrder, msg) => saveIds(scope, date, newOrder.filter((id) => on.has(id)), msg);

    const seg = h('div.seg', [['weekday', `Mọi ${WD_FULL[date.getDay()]}`], ['date', `Chỉ ngày ${fmtD(date)}`]].map(([v, l]) =>
      h('button' + (scope === v ? '.on' : ''), { type: 'button', onclick: () => { ui.scope = v; LT.app.render(); } }, l)));

    const minInput = h('input', { type: 'number', min: 0, max: 720, step: 15, value: total, style: { width: '90px' }, 'aria-label': 'Số phút mục tiêu', onchange: (e) => saveMinutes(scope, date, e.target.value) });
    const quick = [0, 60, 120, 180, 240, 360].map((v) => h('button.btn.small' + (v === total ? '.primary' : ''), { type: 'button', onclick: () => saveMinutes(scope, date, v) }, v ? LT.fmtMin(v) : 'Nghỉ'));

    const list = h('div', { role: 'list' }, order.map((id, i) => {
      const b = st().blocks.find((x) => x.id === id);
      const move = (dir) => { const o = [...order]; const j = i + dir; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; commit(o); };
      return h('div.ed-row' + (on.has(id) ? '' : '.off'), { 'data-key': id, draggable: 'true', role: 'listitem' },
        h('span.grip', { title: 'Kéo để đổi thứ tự', 'aria-hidden': 'true' }, '⋮⋮'),
        h('input', { type: 'checkbox', checked: on.has(id), 'aria-label': `Học khối ${id} ngày này`, onchange: (e) => { if (e.target.checked) on.add(id); else on.delete(id); commit(order); } }),
        h('span.id', id),
        h('span', b.name, h('span.faint', { style: { fontSize: '12px' } }, ' · ' + (KIND[b.kind] || b.kind || ''))),
        h('span.mm', on.has(id) && total ? LT.fmtMin(mins[id]) : '—'),
        h('span.row', { style: { gap: '2px', flexWrap: 'nowrap' } },
          h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Đưa ${id} lên`, disabled: i === 0, onclick: () => move(-1) }, LT.icon('up')),
          h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Đưa ${id} xuống`, disabled: i === order.length - 1, onclick: () => move(1) }, LT.icon('down'))));
    }));
    LT.sortable(list, (keys) => commit(keys));

    const S = LT.store;
    const actions = scope === 'weekday'
      ? [h('button.btn.small', { type: 'button', onclick: () => { const plans = {}; for (let d = 0; d < 7; d++) plans[String(d)] = [...ids]; S.setSetting('dayPlans', plans); LT.toast('Đã áp dụng thứ tự này cho cả tuần'); LT.app.render(); } }, 'Áp dụng cho mọi thứ'),
        st().dayPlans?.[dow] ? h('button.btn.small.ghost', { type: 'button', onclick: () => { const p = { ...st().dayPlans }; delete p[dow]; S.setSetting('dayPlans', p); LT.app.render(); } }, 'Về thứ tự mặc định') : null]
      : [ov ? h('button.btn.small.danger', { type: 'button', onclick: () => { const o = { ...st().dayOverrides }; delete o[k]; S.setSetting('dayOverrides', o); LT.toast('Đã xoá lịch riêng của ngày này'); LT.app.render(); } }, 'Xoá lịch riêng ngày này') : null];

    return h('div.panel',
      h('div.panel-head', h('h2', `Sửa ${WD_FULL[date.getDay()]} ${fmtD(date)}`), seg),
      h('p.dim', { style: { marginTop: 0, fontSize: '13px' } }, scope === 'weekday'
        ? `Thay đổi áp dụng cho mọi ${WD_FULL[date.getDay()]} (trừ ngày có lịch riêng). Tuần nhẹ tự giảm 50%.`
        : `Chỉ áp dụng cho ngày ${fmtD(date)}/${date.getFullYear()} — dùng cho ngày bận, ngày lễ, ngày muốn học bù.`),
      h('div.field', h('div.label', 'Số phút mục tiêu'), h('div.row', minInput, quick)),
      h('div.gap-m'),
      h('div.label', 'Khối học — tick để học, kéo ⋮⋮ hoặc dùng ↑↓ để sắp xếp'), list,
      h('div.row', { style: { marginTop: '10px' } }, actions));
  }

  function weekdayPanel() {
    const S = LT.store;
    const order = [1, 2, 3, 4, 5, 6, 0];
    const total = order.reduce((a, d) => a + Number(st().dailyMinutes[String(d)] || 0), 0);
    return h('div.panel',
      h('div.panel-head', h('h2', 'Mục tiêu theo thứ'), h('span.mono.dim', `tổng ${LT.fmtMin(total)}/tuần`)),
      h('div.grid', { style: { gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '6px' } }, order.map((d) => h('label.field', h('span.label', LT.WEEKDAYS[d]),
        h('input', { type: 'number', min: 0, max: 720, step: 15, value: st().dailyMinutes[String(d)] || 0, style: { width: '100%' },
          onchange: (e) => { st().dailyMinutes[String(d)] = LT.clamp(Number(e.target.value) || 0, 0, 720); S.touch('core'); LT.app.render(); } })))),
      h('p.faint', { style: { fontSize: '12px', marginBottom: 0 } }, 'Phút cho một ngày bình thường; 0 = nghỉ. Học suốt đời, không gò vào một ngày kiểm tra cố định: chỉnh theo sức của từng giai đoạn.'));
  }

  function blocksPanel() {
    const S = LT.store;
    const blocks = st().blocks;
    const rows = blocks.map((b, i) => h('tr',
      h('td', h('span.row', { style: { gap: '6px', flexWrap: 'nowrap' } }, LT.forest.miniTree(LT.forest.blockTree(b.id), false, 22), h('b.mono', b.id))),
      h('td', h('select', { 'aria-label': `Cây mặc định của khối ${b.id}`, onchange: (e) => { blocks[i].tree = e.target.value; S.touch('core'); LT.app.render(); } },
        LT.forest.COLORS.map((c) => h('optgroup', { label: c.name }, LT.forest.TREES.filter((t) => t.color === c.id).map((t) => h('option', { value: t.id, selected: LT.forest.blockTree(b.id) === t.id }, t.name)))))),
      h('td', h('input', { type: 'text', value: b.name, style: { width: '100%' }, 'aria-label': `Tên khối ${b.id}`, onchange: (e) => { blocks[i].name = e.target.value.trim() || b.name; S.touch('core'); } })),
      h('td', h('input', { type: 'number', min: 5, max: 240, step: 5, value: b.minutes, style: { width: '76px' }, 'aria-label': `Phút khối ${b.id}`, onchange: (e) => { blocks[i].minutes = LT.clamp(Number(e.target.value) || b.minutes, 5, 240); S.touch('core'); LT.app.render(); } })),
      h('td', h('select', { 'aria-label': `Loại khối ${b.id}`, onchange: (e) => { blocks[i].kind = e.target.value; S.touch('core'); LT.app.render(); } },
        Object.entries(KIND).map(([v, l]) => h('option', { value: v, selected: (b.kind || 'deep') === v }, l)))),
      h('td.num', blocks.length > 1 ? LT.confirmButton('Xoá', 'Xoá thật?', () => { blocks.splice(i, 1); S.touch('core'); LT.toast(`Đã xoá khối ${b.id} (các phiên cũ vẫn giữ nhãn)`); LT.app.render(); }, 'btn.small.ghost') : null)));
    const add = () => {
      const n = Math.max(0, ...blocks.map((b) => Number(/\d+/.exec(b.id)?.[0] || 0))) + 1;
      const id = 'K' + n;
      blocks.push({ id, name: 'Khối mới', minutes: 30, kind: 'practice' });
      const plans = { ...(st().dayPlans || {}) };
      for (const d of Object.keys(plans)) plans[d] = [...plans[d], id];
      S.setSetting('dayPlans', plans);
      LT.toast(`Đã thêm khối ${id}`); LT.app.render();
    };
    return h('div.panel',
      h('div.panel-head', h('h2', 'Khối học'), h('button.btn.small', { type: 'button', onclick: add }, LT.icon('plus'), 'Thêm khối')),
      h('div.table-wrap', h('table', h('thead', h('tr', h('th', 'Khối'), h('th', 'Cây'), h('th', 'Tên'), h('th', 'Phút (ngày đầy đủ)'), h('th', 'Loại'), h('th', ''))), h('tbody', rows))),
      h('p.faint', { style: { fontSize: '12px', marginBottom: 0 } }, 'Mỗi ngày, các khối được co giãn theo tỉ lệ phút này cho khớp số phút mục tiêu. Cây = loài trồng mặc định khi bắt đầu Focus với khối này (vẫn đổi được ở màn Focus).'));
  }

  function roadmapPanel() {
    const S = LT.store; const P = LT.progress;
    const tl = P.timeline();
    const phases = LT.data.schedule.phases;
    const totalW = phases.reduce((a, p) => a + p.weeks, 0);
    const every = st().lightWeekEvery || 0;
    let acc = 0;
    const segs = phases.map((p) => {
      const from = LT.addDays(tl.start, acc * 7), to = LT.addDays(tl.start, (acc + p.weeks) * 7 - 1);
      const cur = tl.phase?.id === p.id; acc += p.weeks;
      return h('div.ph' + (cur ? '.cur' : ''), { style: { flex: String(p.weeks) }, title: `${p.id} · ${p.name} · ${p.weeks} tuần · ${fmtD(from)}/${from.getFullYear()} – ${fmtD(to)}/${to.getFullYear()}` }, p.id);
    });
    const nowPct = tl.week > 0 ? LT.clamp(((tl.week - 1) + ((tl.days % 7) + 1) / 7) / totalW, 0, 1) * 100 : null;
    const weeks = [];
    for (let w = 1; w <= totalW; w++) weeks.push(h('i' + (every && w % every === 0 ? '.light' : '') + (w < tl.week ? '.past' : '') + (w === tl.week ? '.cur' : ''), { title: `Tuần ${w}${every && w % every === 0 ? ' · tuần nhẹ' : ''}` }));
    return h('div.panel',
      h('div.panel-head', h('h2', 'Lộ trình'), h('span.dim', tl.week > 0 ? `tuần ${tl.week}/${totalW}${tl.phase ? ' · ' + tl.phase.name : ''}` : `bắt đầu sau ${-tl.days} ngày`)),
      h('div.phase-bar', segs, nowPct != null ? h('div.now', { style: { left: `${nowPct}%` } }) : null),
      h('div.weeks', weeks),
      h('div.legend', { style: { marginTop: '6px' } }, h('span', '■ đã qua'), h('span.amber', '■ tuần nhẹ (50%)'), h('span', '□ khung = tuần này')),
      h('hr'),
      h('div.row', { style: { alignItems: 'flex-end' } },
        h('label.field', h('span.label', 'Ngày bắt đầu'), h('input', { type: 'date', value: st().startDate, onchange: (e) => { if (e.target.value) { S.setSetting('startDate', e.target.value); LT.app.render(); } } })),
        h('label.field', h('span.label', 'Tuần nhẹ mỗi … tuần'), h('input', { type: 'number', min: 0, max: 12, value: st().lightWeekEvery, style: { width: '80px' }, onchange: (e) => { S.setSetting('lightWeekEvery', LT.clamp(Number(e.target.value) || 0, 0, 12)); LT.app.render(); } })),
        h('label.field', h('span.label', 'Số tuần dự kiến cho Thuật toán'), h('input', { type: 'number', min: 4, max: 200, value: st().plannedWeeks?.algo || 40, style: { width: '80px' }, onchange: (e) => S.setSetting('plannedWeeks', { ...st().plannedWeeks, algo: Number(e.target.value) || 40 }) }))));
  }

  function timerPanel() {
    const S = LT.store;
    return h('div.panel', h('h2', 'Timer Focus'),
      h('label.field', h('span.label', 'Thời lượng gợi ý (phút, cách nhau bởi dấu phẩy)'),
        h('input', { type: 'text', value: st().focusPresets.join(', '), onchange: (e) => {
          const v = e.target.value.split(',').map((x) => Number(x.trim())).filter((x) => x >= 5 && x <= 180);
          if (v.length) { S.setSetting('focusPresets', v); LT.toast('Đã lưu'); } else LT.toast('Danh sách không hợp lệ');
        } })),
      h('label.row', { style: { marginTop: '10px' } }, h('input', { type: 'checkbox', checked: st().strictFocus ?? false, onchange: (e) => S.setSetting('strictFocus', e.target.checked) }), 'Mặc định bật chế độ nghiêm (rời tab quá 15 giây thì cây chết)'));
  }

  LT.views.schedule = {
    title: 'Lịch',
    render(root) {
      const P = LT.progress;
      const today = new Date();
      if (!ui.week) ui.week = LT.dayKey(mondayOf(today));
      const mon = LT.parseDay(ui.week);
      const inWeek = (k) => k && LT.daysBetween(mon, LT.parseDay(k)) >= 0 && LT.daysBetween(mon, LT.parseDay(k)) < 7;
      if (!inWeek(ui.sel)) ui.sel = inWeek(LT.dayKey(today)) ? LT.dayKey(today) : ui.week;
      const sel = LT.parseDay(ui.sel);
      let weekTotal = 0; for (let i = 0; i < 7; i++) weekTotal += P.targetMinutes(LT.addDays(mon, i));
      const tl = P.timeline(LT.addDays(mon, 3));
      const isThis = ui.week === LT.dayKey(mondayOf(today));
      const nav = (n) => { ui.week = LT.dayKey(LT.addDays(mon, 7 * n)); ui.sel = null; LT.app.render(); };

      root.append(
        h('div.page-head', h('h1', 'Lịch học'),
          tl.week > 0 ? h('span.tag', `Tuần ${tl.week}${tl.phase ? ' · ' + tl.phase.id : ''}`) : null, tl.isLight ? h('span.tag.amber', 'Tuần nhẹ · 50%') : null,
          h('span.spacer'),
          h('button.btn.small.icon', { type: 'button', 'aria-label': 'Tuần trước', onclick: () => nav(-1) }, LT.icon('left')),
          h('span.mono', { style: { fontSize: '13px' } }, `${fmtD(mon)} – ${fmtD(LT.addDays(mon, 6))}`),
          h('button.btn.small.icon', { type: 'button', 'aria-label': 'Tuần sau', onclick: () => nav(1) }, LT.icon('right')),
          isThis ? null : h('button.btn.small.ghost', { type: 'button', onclick: () => { ui.week = null; ui.sel = null; LT.app.render(); } }, 'Tuần này')),
        h('div.row', { style: { marginBottom: '10px', fontSize: '13px' } }, h('span.dim', `Mục tiêu tuần: `), h('b.mono', LT.fmtMin(weekTotal)),
          h('span.spacer'), h('span.dim', 'Bấm một ngày để sửa · kéo khối để đổi thứ tự')),
        planner(mon),
        h('div.gap-m'),
        h('div.grid.g2', { style: { alignItems: 'start' } }, editor(sel), h('div.stack', weekdayPanel(), timerPanel())),
        h('div.gap-m'),
        blocksPanel(),
        h('div.gap-m'),
        roadmapPanel());
    },
  };
})();
