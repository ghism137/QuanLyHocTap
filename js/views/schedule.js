/* Lịch: xem tuần; sửa từng thứ (hoặc riêng một ngày): thêm/bỏ/sắp xếp khối, phút từng khối, giờ bắt đầu; khối học, lộ trình, timer.
 * Dữ liệu: settings.dailyMinutes, settings.blocks, settings.dayPlans + dayMins + dayStart (mẫu theo thứ),
 * settings.dayOverrides (ngoại lệ theo ngày: plan, mins, minutes, start), settings.phases (giai đoạn đã sửa). */
(function () {
  const LT = window.LT; const { h } = LT;

  const WD_FULL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const KIND = { deep: 'Tư duy sâu', practice: 'Luyện tay', review: 'Ôn tập' };
  const ui = { week: null, sel: null, scope: 'weekday' };
  const fmtD = (d) => `${d.getDate()}/${d.getMonth() + 1}`;
  const mondayOf = (d) => LT.addDays(LT.parseDay(LT.dayKey(d)), -((d.getDay() + 6) % 7));

  const st = () => LT.store.state.settings;
  const blockOf = (id) => st().blocks.find((b) => b.id === id);
  const allIds = () => st().blocks.map((b) => b.id);
  const keep = (ids) => ids.filter((id) => allIds().includes(id));
  function weekdayIds(dow) { const p = st().dayPlans?.[dow]; return p ? keep(p) : allIds(); }
  const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const fmtHM = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  /** Lịch của một phạm vi đang hiện trong ô sửa: {ids, mins:{id: phút}, total, start}.
   *  scope 'weekday' = mẫu cho mọi thứ đó (số phút ngày đầy đủ); 'date' = riêng ngày đó (đã tính tuần nhẹ). */
  function current(scope, date) {
    const dow = String(date.getDay());
    const ov = st().dayOverrides?.[LT.dayKey(date)];
    let ids, total, own;
    if (scope === 'date' && ov?.plan) { ids = keep(ov.plan); total = ov.minutes != null ? Number(ov.minutes) : LT.progress.targetMinutes(date); own = ov.mins || st().dayMins?.[dow]; }
    else { ids = weekdayIds(dow); total = scope === 'date' ? LT.progress.targetMinutes(date) : Number(st().dailyMinutes[dow] || 0); own = st().dayMins?.[dow]; }
    own = own || {};
    const ws = ids.map((id) => Number(own[id] ?? blockOf(id)?.minutes) || 0);
    const split = total ? LT.progress.distribute(ws, total) : ws;
    const start = scope === 'date' && ov && ov.start != null ? ov.start : (st().dayStart?.[dow] || '');
    return { ids, mins: Object.fromEntries(ids.map((id, i) => [id, split[i]])), total, start };
  }
  /** Ghi lịch của một phạm vi (một lần touch) */
  function write(scope, date, v, msg) {
    const dow = String(date.getDay()); const set = st();
    const mins = Object.fromEntries(v.ids.map((id) => [id, Math.max(0, Math.round(Number(v.mins[id]) || 0))]));
    const total = LT.clamp(Math.round(Number(v.total) || 0), 0, 1440);
    if (scope === 'weekday') {
      set.dayPlans = { ...(set.dayPlans || {}), [dow]: [...v.ids] };
      set.dayMins = { ...(set.dayMins || {}), [dow]: mins };
      set.dailyMinutes = { ...set.dailyMinutes, [dow]: total };
      const ds = { ...(set.dayStart || {}) }; if (v.start) ds[dow] = v.start; else delete ds[dow]; set.dayStart = ds;
    } else {
      const k = LT.dayKey(date);
      set.dayOverrides = { ...(set.dayOverrides || {}), [k]: { ...(set.dayOverrides?.[k] || {}), plan: [...v.ids], mins, minutes: total, start: v.start || '' } };
    }
    LT.store.touch('core');
    if (msg) LT.toast(msg);
    LT.app.render();
  }
  const sumOf = (v) => v.ids.reduce((a, id) => a + (Number(v.mins[id]) || 0), 0);
  /** Đổi tổng phút: chia lại theo tỉ lệ hiện tại (về 0 = nghỉ, vẫn giữ phút từng khối để bật lại) */
  function withTotal(v, total) {
    total = LT.clamp(Math.round(Number(total) || 0), 0, 1440);
    if (!total) return { ...v, total: 0 };
    const out = LT.progress.distribute(v.ids.map((id) => Number(v.mins[id]) || 0), total);
    return { ...v, total, mins: Object.fromEntries(v.ids.map((id, i) => [id, out[i]])) };
  }
  // Chỉ đổi thứ tự (kéo khối trên planner tuần)
  function saveIds(scope, date, ids, msg) {
    const v = current(scope, date);
    write(scope, date, { ...v, ids: keep(ids) }, msg);
  }
  /** Mẫu theo thứ chưa có danh sách riêng (= mọi khối) thì chốt danh sách hiện tại, để khối mới không tự chen vào */
  function pinWeekdayPlans() {
    const plans = { ...(st().dayPlans || {}) };
    for (let d = 0; d < 7; d++) if (!plans[String(d)]) plans[String(d)] = allIds();
    st().dayPlans = plans;
  }
  function newBlockId() {
    const n = Math.max(0, ...st().blocks.map((b) => Number(/\d+/.exec(b.id)?.[0] || 0))) + 1;
    return 'K' + n;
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
      let clock = toMin(P.dayStart(d));
      const list = h('div.pblocks', { style: { display: 'flex', flexDirection: 'column', gap: '5px', flex: '1' } }, blocks.map((b) => { const at = clock; if (clock != null) clock += b.minutes; return h('div.pblk.' + (b.kind || 'deep'), {
        'data-key': b.id, draggable: 'true', title: `${b.id} · ${b.name} · ${LT.fmtMin(b.minutes)}${done[b.id] ? ` · đã học ${LT.fmtMin(done[b.id])}` : ''} — kéo để đổi thứ tự`,
        style: { flexGrow: String(Math.max(1, b.minutes / 30)) } },
        done[b.id] ? h('i.fill', { style: { width: `${Math.min(100, (done[b.id] / b.minutes) * 100)}%` } }) : null,
        h('b', `${b.id} · ${LT.fmtMin(b.minutes)}`), h('span', at != null ? `${fmtHM(at)} · ${b.name}` : b.name)); }));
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
    const S = LT.store;
    const k = LT.dayKey(date); const dow = String(date.getDay());
    const ov = LT.progress.dayOverride(date);
    const scope = ui.scope;
    const v = current(scope, date);
    const save = (nv, msg) => write(scope, date, nv, msg);
    const isLight = scope === 'weekday' ? false : LT.progress.timeline(date).isLight && !ov;

    const seg = h('div.seg', [['weekday', `Mọi ${WD_FULL[date.getDay()]}`], ['date', `Chỉ ngày ${fmtD(date)}`]].map(([val, l]) =>
      h('button' + (scope === val ? '.on' : ''), { type: 'button', onclick: () => { ui.scope = val; LT.app.render(); } }, l)));

    // Tổng phút + giờ bắt đầu
    const minInput = h('input', { type: 'number', min: 0, max: 1440, step: 15, value: v.total, style: { width: '90px' }, 'aria-label': 'Tổng số phút', onchange: (e) => save(withTotal(v, e.target.value)) });
    const quick = [0, 60, 120, 180, 240, 360].map((m) => h('button.btn.small' + (m === v.total ? '.primary' : ''), { type: 'button', onclick: () => save(withTotal(v, m)) }, m ? LT.fmtMin(m) : 'Nghỉ'));
    const startInput = h('input', { type: 'time', value: v.start, step: 300, 'aria-label': 'Giờ bắt đầu', onchange: (e) => save({ ...v, start: e.target.value }) });
    const startClear = v.start ? h('button.btn.small.ghost', { type: 'button', onclick: () => save({ ...v, start: '' }) }, 'Bỏ giờ') : null;

    // Danh sách khối của ngày: phút từng khối, khung giờ, sắp xếp, bỏ
    let clock = toMin(v.start);
    const list = h('div', { role: 'list' }, v.ids.map((id, i) => {
      const b = blockOf(id); const m = v.mins[id] || 0;
      const range = clock != null && v.total ? `${fmtHM(clock)}–${fmtHM(clock + m)}` : '';
      if (clock != null) clock += m;
      const move = (dir) => { const o = [...v.ids]; const j = i + dir; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; save({ ...v, ids: o }); };
      const setMin = (val) => {
        const mins = { ...v.mins, [id]: LT.clamp(Math.round(Number(val) || 0), 0, 600) };
        const nv = { ...v, mins }; save({ ...nv, total: sumOf(nv) });
      };
      const remove = () => {
        const ids = v.ids.filter((x) => x !== id); const mins = { ...v.mins }; delete mins[id];
        const nv = { ...v, ids, mins }; save({ ...nv, total: v.total ? sumOf(nv) : 0 }, `Đã bỏ ${id} khỏi ${scope === 'weekday' ? 'mọi ' + WD_FULL[date.getDay()] : 'ngày ' + fmtD(date)}`);
      };
      return h('div.ed-row', { 'data-key': id, draggable: 'true', role: 'listitem' },
        h('span.grip', { title: 'Kéo để đổi thứ tự', 'aria-hidden': 'true' }, '⋮⋮'),
        h('span.id', id),
        h('span.ed-name', b.name, h('span.faint', { style: { fontSize: '12px' } }, ' · ' + (KIND[b.kind] || b.kind || '')),
          range ? h('span.ed-range', range) : null),
        h('span.ed-min', h('input', { type: 'number', min: 0, max: 600, step: 5, value: v.total ? m : '', placeholder: '—', disabled: !v.total, 'aria-label': `Số phút khối ${id}`, onchange: (e) => setMin(e.target.value) }), h('span.faint', "'")),
        h('span.row', { style: { gap: '2px', flexWrap: 'nowrap' } },
          h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Đưa ${id} lên`, disabled: i === 0, onclick: () => move(-1) }, LT.icon('up')),
          h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Đưa ${id} xuống`, disabled: i === v.ids.length - 1, onclick: () => move(1) }, LT.icon('down')),
          h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Bỏ ${id} khỏi ngày này`, title: 'Bỏ khỏi ngày này (khối vẫn còn trong danh sách Khối học)', onclick: remove }, LT.icon('trash'))));
    }));
    LT.sortable(list, (keys) => save({ ...v, ids: keys }));

    // Thêm khối: khối có sẵn chưa có trong ngày, hoặc tạo khối mới
    const avail = st().blocks.filter((b) => !v.ids.includes(b.id));
    const NEW = '__new';
    const nameIn = h('input', { type: 'text', placeholder: 'Tên khối mới', 'aria-label': 'Tên khối mới', style: { flex: '1 1 140px' } });
    const addMin = h('input', { type: 'number', min: 5, max: 600, step: 5, value: avail[0]?.minutes || 30, style: { width: '72px' }, 'aria-label': 'Số phút của khối thêm vào' });
    const pick = h('select', { 'aria-label': 'Chọn khối để thêm', onchange: () => {
      nameIn.style.display = pick.value === NEW ? '' : 'none';
      addMin.value = blockOf(pick.value)?.minutes || 30;
    } }, avail.map((b) => h('option', { value: b.id }, `${b.id} · ${b.name}`)), h('option', { value: NEW }, '＋ Khối mới…'));
    nameIn.style.display = avail.length ? 'none' : '';
    const add = () => {
      let id = pick.value;
      const m = LT.clamp(Math.round(Number(addMin.value) || 30), 5, 600);
      if (id === NEW) {
        id = newBlockId();
        pinWeekdayPlans(); // khối mới chỉ vào ngày đang sửa
        st().blocks.push({ id, name: nameIn.value.trim() || 'Khối mới', minutes: m, kind: 'practice' });
      }
      const nv = { ...v, ids: [...v.ids, id], mins: { ...v.mins, [id]: m } };
      save({ ...nv, total: sumOf(nv) }, `Đã thêm ${id} vào ${scope === 'weekday' ? 'mọi ' + WD_FULL[date.getDay()] : 'ngày ' + fmtD(date)}`);
    };
    const addRow = h('div.row.ed-add', pick, nameIn, addMin, h('span.faint', 'phút'), h('button.btn.small', { type: 'button', onclick: add }, LT.icon('plus'), 'Thêm khối'));

    const actions = scope === 'weekday'
      ? [h('button.btn.small', { type: 'button', onclick: () => {
          for (let d = 0; d < 7; d++) {
            const dd = String(d);
            if (dd === dow || !Number(st().dailyMinutes[dd] || 0)) continue; // ngày nghỉ giữ nguyên
            st().dayPlans = { ...(st().dayPlans || {}), [dd]: [...v.ids] };
            st().dayMins = { ...(st().dayMins || {}), [dd]: { ...v.mins } };
            st().dailyMinutes = { ...st().dailyMinutes, [dd]: v.total };
            const ds = { ...(st().dayStart || {}) }; if (v.start) ds[dd] = v.start; else delete ds[dd]; st().dayStart = ds;
          }
          write(scope, date, v, 'Đã áp dụng khối, số phút và giờ bắt đầu này cho mọi ngày học');
        } }, 'Áp dụng cho mọi ngày học'),
        (st().dayPlans?.[dow] || st().dayMins?.[dow] || st().dayStart?.[dow]) ? h('button.btn.small.ghost', { type: 'button', onclick: () => {
          for (const key of ['dayPlans', 'dayMins', 'dayStart']) { const o = { ...(st()[key] || {}) }; delete o[dow]; st()[key] = o; }
          S.touch('core'); LT.toast('Đã về khối mặc định (giữ tổng số phút)'); LT.app.render();
        } }, 'Về khối mặc định') : null]
      : [ov ? h('button.btn.small.danger', { type: 'button', onclick: () => { const o = { ...st().dayOverrides }; delete o[k]; S.setSetting('dayOverrides', o); LT.toast('Đã xoá lịch riêng của ngày này'); LT.app.render(); } }, 'Xoá lịch riêng ngày này') : null];

    return h('div.panel',
      h('div.panel-head', h('h2', `Sửa ${WD_FULL[date.getDay()]} ${fmtD(date)}`), seg),
      h('p.dim', { style: { marginTop: 0, fontSize: '13px' } }, scope === 'weekday'
        ? `Thay đổi áp dụng cho mọi ${WD_FULL[date.getDay()]} (trừ ngày có lịch riêng). Số phút là của ngày đầy đủ; tuần nhẹ tự giảm 50%.`
        : `Chỉ áp dụng cho ngày ${fmtD(date)}/${date.getFullYear()} — dùng cho ngày bận, ngày lễ, ngày muốn học bù.${isLight ? ' Đang là tuần nhẹ: số phút dưới đây đã giảm 50%.' : ''}`),
      h('div.row', { style: { alignItems: 'flex-end', gap: '14px' } },
        h('div.field', h('div.label', 'Tổng số phút'), h('div.row', minInput, quick)),
        h('div.field', h('div.label', 'Bắt đầu lúc'), h('div.row', startInput, startClear))),
      h('div.gap-m'),
      h('div.label', 'Khối học — sửa số phút từng khối (tổng tự cộng lại), kéo ⋮⋮ hoặc ↑↓ để sắp xếp'),
      v.ids.length ? list : h('p.faint', { style: { fontSize: '13px' } }, 'Chưa có khối nào — thêm khối bên dưới.'),
      addRow,
      h('div.row', { style: { marginTop: '10px' } }, actions));
  }

  function weekdayPanel() {
    const S = LT.store;
    const order = [1, 2, 3, 4, 5, 6, 0];
    const mon = mondayOf(new Date());
    const dateOf = (d) => LT.addDays(mon, (d + 6) % 7);
    const total = order.reduce((a, d) => a + Number(st().dailyMinutes[String(d)] || 0), 0);
    // Đổi tổng một thứ: chia lại phút từng khối của thứ đó theo tỉ lệ
    const setDay = (d, val) => { const dt = dateOf(d); write('weekday', dt, withTotal(current('weekday', dt), val)); };
    const setWeek = (val) => {
      const want = LT.clamp(Math.round(Number(val) || 0), 0, 7 * 1440);
      if (!total) { LT.toast('Đặt phút cho ít nhất một thứ trước'); return; }
      const ws = order.map((d) => Number(st().dailyMinutes[String(d)] || 0));
      const out = LT.progress.distribute(ws, want);
      order.forEach((d, i) => {
        const v = withTotal(current('weekday', dateOf(d)), out[i]);
        const dd = String(d);
        st().dailyMinutes = { ...st().dailyMinutes, [dd]: v.total };
        if (st().dayMins?.[dd] && v.total) st().dayMins = { ...st().dayMins, [dd]: v.mins };
      });
      S.touch('core'); LT.toast(`Đã co giãn các thứ cho tổng ${LT.fmtMin(want)}/tuần`); LT.app.render();
    };
    const defaults = LT.data.schedule.daily_minutes;
    const isDefault = order.every((d) => Number(st().dailyMinutes[String(d)] || 0) === Number(defaults[String(d)] || 0));
    return h('div.panel',
      h('div.panel-head', h('h2', 'Mục tiêu theo thứ'),
        h('label.row', { style: { gap: '6px', fontSize: '13px' } }, h('span.dim', 'tổng/tuần'),
          h('input', { type: 'number', min: 0, max: 7 * 1440, step: 30, value: total, style: { width: '84px' }, 'aria-label': 'Tổng số phút mỗi tuần', onchange: (e) => setWeek(e.target.value) }),
          h('span.mono.dim', `= ${LT.fmtMin(total)}`))),
      h('div.grid', { style: { gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))', gap: '6px' } }, order.map((d) => h('label.field', h('span.label', LT.WEEKDAYS[d]),
        h('input', { type: 'number', min: 0, max: 1440, step: 15, value: st().dailyMinutes[String(d)] || 0, style: { width: '100%' }, 'aria-label': `Số phút ${WD_FULL[d]}`,
          onchange: (e) => setDay(d, e.target.value) })))),
      h('div.row', { style: { marginTop: '8px' } },
        h('p.faint', { style: { fontSize: '12px', margin: 0, flex: '1' } }, 'Phút cho một ngày bình thường; 0 = nghỉ. Đổi tổng tuần thì các thứ co giãn theo tỉ lệ. Phút từng khối của một thứ chỉnh ở ô Sửa ngày.'),
        isDefault ? null : h('button.btn.small.ghost', { type: 'button', onclick: () => { order.forEach((d) => setDayRaw(d, defaults[String(d)])); S.touch('core'); LT.toast('Đã về số phút mặc định'); LT.app.render(); } }, 'Về mặc định')));
    function setDayRaw(d, val) {
      const v = withTotal(current('weekday', dateOf(d)), val); const dd = String(d);
      st().dailyMinutes = { ...st().dailyMinutes, [dd]: v.total };
      if (st().dayMins?.[dd] && v.total) st().dayMins = { ...st().dayMins, [dd]: v.mins };
    }
  }

  function blocksPanel() {
    const S = LT.store;
    const blocks = st().blocks;
    const swap = (i, j) => { [blocks[i], blocks[j]] = [blocks[j], blocks[i]]; S.touch('core'); LT.app.render(); };
    const lab = (t, el) => h('label.blk-f', h('span.blk-lab', t), el);
    const rows = blocks.map((b, i) => h('div.blk-row', { role: 'listitem' },
      h('span.blk-id', LT.forest.miniTree(LT.forest.blockTree(b.id), false, 22), h('b.mono', b.id)),
      lab('Tên', h('input', { type: 'text', value: b.name, 'aria-label': `Tên khối ${b.id}`, onchange: (e) => { blocks[i].name = e.target.value.trim() || b.name; S.touch('core'); LT.app.render(); } })),
      lab('Phút mặc định', h('input', { type: 'number', min: 5, max: 600, step: 5, value: b.minutes, 'aria-label': `Phút khối ${b.id}`, onchange: (e) => { blocks[i].minutes = LT.clamp(Math.round(Number(e.target.value) || b.minutes), 5, 600); S.touch('core'); LT.app.render(); } })),
      lab('Loại', h('select', { 'aria-label': `Loại khối ${b.id}`, onchange: (e) => { blocks[i].kind = e.target.value; S.touch('core'); LT.app.render(); } },
        Object.entries(KIND).map(([val, l]) => h('option', { value: val, selected: (b.kind || 'deep') === val }, l)))),
      lab('Cây', h('select', { 'aria-label': `Cây mặc định của khối ${b.id}`, onchange: (e) => { blocks[i].tree = e.target.value; S.touch('core'); LT.app.render(); } },
        LT.forest.COLORS.map((c) => h('optgroup', { label: c.name }, LT.forest.TREES.filter((t) => t.color === c.id).map((t) => h('option', { value: t.id, selected: LT.forest.blockTree(b.id) === t.id }, t.name)))))),
      h('span.blk-act',
        h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Đưa khối ${b.id} lên trong thứ tự mặc định`, disabled: i === 0, onclick: () => swap(i, i - 1) }, LT.icon('up')),
        h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Đưa khối ${b.id} xuống trong thứ tự mặc định`, disabled: i === blocks.length - 1, onclick: () => swap(i, i + 1) }, LT.icon('down')),
        blocks.length > 1 ? LT.confirmButton('Xoá', 'Xoá thật?', () => {
          blocks.splice(i, 1);
          const dm = {}; for (const [d, m] of Object.entries(st().dayMins || {})) { const c = { ...m }; delete c[b.id]; dm[d] = c; } st().dayMins = dm;
          S.touch('core'); LT.toast(`Đã xoá khối ${b.id} (các phiên cũ vẫn giữ nhãn)`); LT.app.render();
        }, 'btn.small.ghost') : null)));
    const add = () => {
      const id = newBlockId();
      blocks.push({ id, name: 'Khối mới', minutes: 30, kind: 'practice' });
      // Thứ đang co giãn tự động thì có khối mới luôn; thứ đã đặt phút từng khối thì thêm ở ô Sửa ngày
      const plans = { ...(st().dayPlans || {}) };
      for (const d of Object.keys(plans)) if (!st().dayMins?.[d]) plans[d] = [...plans[d], id];
      st().dayPlans = plans;
      S.touch('core');
      LT.toast(`Đã thêm khối ${id} — đổi tên ở bảng, thêm vào từng ngày ở ô Sửa ngày`); LT.app.render();
    };
    return h('div.panel',
      h('div.panel-head', h('h2', 'Khối học'), h('button.btn.small', { type: 'button', onclick: add }, LT.icon('plus'), 'Thêm khối')),
      h('div.blk-list', h('div.blk-row.blk-head', { 'aria-hidden': 'true' }, h('span', 'Khối'), h('span', 'Tên'), h('span', 'Phút mặc định'), h('span', 'Loại'), h('span', 'Cây'), h('span')),
        h('div', { role: 'list' }, rows)),
      h('p.faint', { style: { fontSize: '12px', marginBottom: 0 } }, 'Phút mặc định dùng cho thứ chưa đặt phút từng khối: các khối co giãn theo tỉ lệ này cho khớp số phút mục tiêu. ↑↓ đổi thứ tự mặc định. Cây = loài trồng mặc định khi bắt đầu Focus với khối này (vẫn đổi được ở màn Focus).'));
  }

  function roadmapPanel() {
    const S = LT.store; const P = LT.progress;
    const tl = P.timeline();
    const phases = P.phases();
    const own = Array.isArray(st().phases) && st().phases.length > 0;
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

    // Sửa giai đoạn: chép danh sách hiện tại, sửa, lưu thành settings.phases
    const savePh = (fn, msg) => { const arr = phases.map((p) => ({ id: p.id, name: p.name, weeks: p.weeks })); fn(arr); S.setSetting('phases', arr); if (msg) LT.toast(msg); LT.app.render(); };
    acc = 0;
    const rows = phases.map((p, i) => {
      const from = LT.addDays(tl.start, acc * 7), to = LT.addDays(tl.start, (acc + p.weeks) * 7 - 1); acc += p.weeks;
      const lab = (t, el) => h('label.blk-f', h('span.blk-lab', t), el);
      return h('div.blk-row.ph-row' + (tl.phase?.id === p.id ? '.cur' : ''), { role: 'listitem' },
        lab('Mã', h('input', { type: 'text', value: p.id, 'aria-label': `Mã giai đoạn ${i + 1}`, onchange: (e) => savePh((a) => { a[i].id = e.target.value.trim() || p.id; }) })),
        lab('Tên', h('input', { type: 'text', value: p.name, 'aria-label': `Tên giai đoạn ${p.id}`, onchange: (e) => savePh((a) => { a[i].name = e.target.value.trim() || p.name; }) })),
        lab('Số tuần', h('input', { type: 'number', min: 1, max: 104, value: p.weeks, 'aria-label': `Số tuần giai đoạn ${p.id}`, onchange: (e) => savePh((a) => { a[i].weeks = LT.clamp(Math.round(Number(e.target.value) || p.weeks), 1, 104); }) })),
        h('span.mono.dim.ph-when', `${fmtD(from)}/${String(from.getFullYear()).slice(2)} – ${fmtD(to)}/${String(to.getFullYear()).slice(2)}`),
        h('span.blk-act',
          h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Đưa ${p.id} lên`, disabled: i === 0, onclick: () => savePh((a) => { [a[i], a[i - 1]] = [a[i - 1], a[i]]; }) }, LT.icon('up')),
          h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Đưa ${p.id} xuống`, disabled: i === phases.length - 1, onclick: () => savePh((a) => { [a[i], a[i + 1]] = [a[i + 1], a[i]]; }) }, LT.icon('down')),
          phases.length > 1 ? LT.confirmButton('Xoá', 'Xoá thật?', () => savePh((a) => { a.splice(i, 1); }, `Đã xoá giai đoạn ${p.id}`), 'btn.small.ghost') : null));
    });
    const addPhase = () => savePh((a) => {
      const n = Math.max(-1, ...a.map((p) => Number(/\d+/.exec(p.id)?.[0] ?? -1))) + 1;
      a.push({ id: 'GD' + n, name: 'Giai đoạn mới', weeks: 8 });
    }, 'Đã thêm giai đoạn');

    return h('div.panel',
      h('div.panel-head', h('h2', 'Lộ trình'), h('span.dim', tl.phase?.manual ? `đang ở ${tl.phase.id} · ${tl.phase.name} (chọn tay)` : tl.week > 0 ? `tuần ${tl.week}/${totalW}${tl.phase ? ' · ' + tl.phase.name : ''}` : `bắt đầu sau ${-tl.days} ngày`)),
      h('div.phase-bar', segs, nowPct != null ? h('div.now', { style: { left: `${nowPct}%` } }) : null),
      h('div.weeks', weeks),
      h('div.legend', { style: { marginTop: '6px' } }, h('span', '■ đã qua'), h('span.amber', '■ tuần nhẹ (50%)'), h('span', '□ khung = tuần này')),
      h('hr'),
      h('div.row', { style: { alignItems: 'flex-end' } },
        h('label.field', h('span.label', 'Ngày bắt đầu'), h('input', { type: 'date', value: st().startDate, onchange: (e) => { if (e.target.value) { S.setSetting('startDate', e.target.value); LT.app.render(); } } })),
        h('label.field', h('span.label', 'Tuần nhẹ mỗi … tuần (0 = không)'), h('input', { type: 'number', min: 0, max: 12, value: st().lightWeekEvery, style: { width: '80px' }, onchange: (e) => { S.setSetting('lightWeekEvery', LT.clamp(Number(e.target.value) || 0, 0, 12)); LT.app.render(); } })),
        // Lịch học không đều: chọn tay giai đoạn đang ở thay vì suy từ ngày bắt đầu + số tuần
        h('label.field', h('span.label', 'Giai đoạn hiện tại'), h('select', { 'aria-label': 'Giai đoạn hiện tại', onchange: (e) => { S.setSetting('currentPhase', e.target.value || null); LT.app.render(); } },
          h('option', { value: '', selected: !tl.phase?.manual }, 'Tự tính theo ngày'),
          phases.map((p) => h('option', { value: p.id, selected: tl.phase?.manual && tl.phase.id === p.id }, `${p.id} · ${p.name}`))))),
      h('p.faint', { style: { fontSize: '12px', margin: '6px 0 0' } }, 'Số tuần chỉ là ước lượng. Khi lịch học thất thường, chọn tay giai đoạn đang học: Rừng, ticker và Roadmap theo giai đoạn đó, không theo ngày.'),
      h('div.gap-m'),
      h('div.row', h('div.label', { style: { flex: '1' } }, `Giai đoạn — ${phases.length} giai đoạn, ${totalW} tuần`),
        own ? LT.confirmButton('Về mặc định', 'Bấm lần nữa để về mặc định', () => { S.setSetting('phases', null); LT.toast('Đã về các giai đoạn mặc định'); LT.app.render(); }, 'btn.small.ghost') : null,
        h('button.btn.small', { type: 'button', onclick: addPhase }, LT.icon('plus'), 'Thêm giai đoạn')),
      h('div.blk-list', h('div.blk-row.ph-row.blk-head', { 'aria-hidden': 'true' }, h('span', 'Mã'), h('span', 'Tên'), h('span', 'Tuần'), h('span', 'Thời gian'), h('span')),
        h('div', { role: 'list' }, rows)));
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
