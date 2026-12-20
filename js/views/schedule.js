/* Lịch: trải nghiệm 3 tab gọn gàng (Lịch tuần | Mẫu & Khối học | Lộ trình tuần).
 * Dữ liệu giữ nguyên hoàn toàn cấu trúc settings của LT.store: dailyMinutes, blocks, dayPlans, dayMins, dayStart, dayOverrides, phases. */
(function () {
  const LT = window.LT;
  const { h } = LT;

  const WD_FULL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const KIND = { deep: 'Tư duy sâu', practice: 'Luyện tay', review: 'Ôn tập' };
  const PRESET_WEEKS = [
    { id: 'light', label: 'Nhịp nhẹ', sub: '~14h/tuần · 1h30 ngày thường, 3h cuối tuần', mins: { 1: 90, 2: 90, 3: 90, 4: 90, 5: 90, 6: 180, 0: 180 } },
    { id: 'standard', label: 'Chuẩn lộ trình', sub: '~26h/tuần · 2–4h ngày thường, 6h cuối tuần', mins: { 1: 120, 2: 240, 3: 240, 4: 240, 5: 120, 6: 360, 0: 360 } },
    { id: 'weekend', label: 'Tập trung cuối tuần', sub: '~18h/tuần · 1h30 ngày thường, 5h cuối tuần', mins: { 1: 90, 2: 90, 3: 90, 4: 90, 5: 90, 6: 300, 0: 300 } },
  ];

  const ui = { week: null, sel: null, scope: 'weekday', tab: 'week' };
  const fmtD = (d) => `${d.getDate()}/${d.getMonth() + 1}`;
  const mondayOf = (d) => LT.addDays(LT.parseDay(LT.dayKey(d)), -((d.getDay() + 6) % 7));

  const st = () => LT.store.state.settings;
  const blockOf = (id) => st().blocks.find((b) => b.id === id);
  const allIds = () => st().blocks.map((b) => b.id);
  const keep = (ids) => ids.filter((id) => allIds().includes(id));
  function weekdayIds(dow) { const p = st().dayPlans?.[dow]; return p ? keep(p) : allIds(); }
  const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const fmtHM = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  function current(scope, date) {
    const dow = String(date.getDay());
    const ov = st().dayOverrides?.[LT.dayKey(date)];
    let ids, total, own;
    if (scope === 'date' && ov?.plan) {
      ids = keep(ov.plan);
      total = ov.minutes != null ? Number(ov.minutes) : LT.progress.targetMinutes(date);
      own = ov.mins || st().dayMins?.[dow];
    } else {
      ids = weekdayIds(dow);
      total = scope === 'date' ? LT.progress.targetMinutes(date) : Number(st().dailyMinutes[dow] || 0);
      own = st().dayMins?.[dow];
    }
    own = own || {};
    const ws = ids.map((id) => Number(own[id] ?? blockOf(id)?.minutes) || 0);
    const split = total ? LT.progress.distribute(ws, total) : ws;
    const start = scope === 'date' && ov && ov.start != null ? ov.start : (st().dayStart?.[dow] || '');
    return { ids, mins: Object.fromEntries(ids.map((id, i) => [id, split[i]])), total, start };
  }

  function write(scope, date, v, msg) {
    const dow = String(date.getDay());
    const set = st();
    const mins = Object.fromEntries(v.ids.map((id) => [id, Math.max(0, Math.round(Number(v.mins[id]) || 0))]));
    const total = LT.clamp(Math.round(Number(v.total) || 0), 0, 1440);
    if (scope === 'weekday') {
      set.dayPlans = { ...(set.dayPlans || {}), [dow]: [...v.ids] };
      set.dayMins = { ...(set.dayMins || {}), [dow]: mins };
      set.dailyMinutes = { ...set.dailyMinutes, [dow]: total };
      const ds = { ...(set.dayStart || {}) };
      if (v.start) ds[dow] = v.start; else delete ds[dow];
      set.dayStart = ds;
    } else {
      const k = LT.dayKey(date);
      set.dayOverrides = { ...(set.dayOverrides || {}), [k]: { ...(set.dayOverrides?.[k] || {}), plan: [...v.ids], mins, minutes: total, start: v.start || '' } };
    }
    LT.store.touch('core');
    if (msg) LT.toast(msg);
    LT.app.render();
  }

  const sumOf = (v) => v.ids.reduce((a, id) => a + (Number(v.mins[id]) || 0), 0);

  function withTotal(v, total) {
    total = LT.clamp(Math.round(Number(total) || 0), 0, 1440);
    if (!total) return { ...v, total: 0 };
    const out = LT.progress.distribute(v.ids.map((id) => Number(v.mins[id]) || 0), total);
    return { ...v, total, mins: Object.fromEntries(v.ids.map((id, i) => [id, out[i]])) };
  }

  function saveIds(scope, date, ids, msg) {
    const v = current(scope, date);
    write(scope, date, { ...v, ids: keep(ids) }, msg);
  }

  function pinWeekdayPlans() {
    const plans = { ...(st().dayPlans || {}) };
    for (let d = 0; d < 7; d++) if (!plans[String(d)]) plans[String(d)] = allIds();
    st().dayPlans = plans;
  }

  function newBlockId() {
    const n = Math.max(0, ...st().blocks.map((b) => Number(/\d+/.exec(b.id)?.[0] || 0))) + 1;
    return 'K' + n;
  }

  function launchFocusBlock(b) {
    LT.app.go('focus', { block: b.id, min: LT.clamp(Math.round(b.minutes || 50), 15, 90) });
  }

  // ---------- planner tuần ----------
  function planner(mon) {
    const P = LT.progress, A = LT.analytics;
    const todayK = LT.dayKey();
    const wrap = h('div.planner');
    for (let i = 0; i < 7; i++) {
      const d = LT.addDays(mon, i);
      const k = LT.dayKey(d);
      const target = P.targetMinutes(d);
      const blocks = P.dayBlocks(d);
      const ov = P.dayOverride(d);
      const done = {};
      let dayDone = 0;
      for (const s of A.sessionsBetween(d, LT.addDays(d, 1))) {
        const a = s.actual || 0;
        done[s.block] = (done[s.block] || 0) + a;
        dayDone += a;
      }
      const tl = P.timeline(d);
      const dayFrac = target ? LT.clamp(dayDone / target, 0, 1) : 0;
      let clock = toMin(P.dayStart(d));

      const list = h('div.pblocks', { style: { display: 'flex', flexDirection: 'column', gap: '5px', flex: '1' } }, blocks.map((b) => {
        const at = clock;
        if (clock != null) clock += b.minutes;
        const pctDone = b.minutes ? Math.min(100, (done[b.id] || 0) / b.minutes * 100) : 0;
        return h('div.pblk.' + (b.kind || 'deep') + (pctDone >= 100 ? '.done' : ''), {
          'data-key': b.id,
          draggable: 'true',
          title: `${b.id} · ${b.name} · ${LT.fmtMin(b.minutes)}${done[b.id] ? ` · đã học ${LT.fmtMin(done[b.id])}` : ''} — kéo để đổi thứ tự`,
          style: { flexGrow: String(Math.max(1, b.minutes / 30)) },
        },
          done[b.id] ? h('i.fill', { style: { width: `${pctDone}%` } }) : null,
          h('div.pblk-top',
            h('b', `${b.id} · ${LT.fmtMin(b.minutes)}`),
            h('button.pblk-play', {
              type: 'button',
              title: `Bắt đầu Focus với khối ${b.id}`,
              'aria-label': `Bắt đầu Focus với khối ${b.id}`,
              onclick: (e) => { e.stopPropagation(); launchFocusBlock(b); },
            }, '▶')),
          h('span', at != null ? `${fmtHM(at)} · ${b.name}` : b.name));
      }));

      if (blocks.length) {
        LT.sortable(list, (ids) => saveIds(ov?.plan ? 'date' : 'weekday', d, ids, ov?.plan ? `Đã đổi thứ tự riêng ngày ${fmtD(d)}` : `Đã đổi thứ tự cho mọi ${WD_FULL[d.getDay()]}`));
      }

      wrap.append(h('div.pday' + (k === todayK ? '.today' : '') + (k === ui.sel ? '.sel' : '') + (target ? '' : '.off'), {
        role: 'button',
        tabindex: '0',
        'aria-pressed': String(k === ui.sel),
        'aria-label': `${WD_FULL[d.getDay()]} ${fmtD(d)}: ${LT.fmtMin(target)}`,
        onclick: () => { ui.sel = k; LT.app.render(); },
        onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ui.sel = k; LT.app.render(); } },
      },
        h('div.pd-head', h('span.pd-name', LT.WEEKDAYS[d.getDay()]), h('span.pd-date', fmtD(d))),
        h('div.pd-head',
          h('span.pd-total', target ? (dayDone ? `${LT.fmtMin(dayDone)}/${LT.fmtMin(target)}` : LT.fmtMin(target)) : 'Nghỉ'),
          ov ? h('span.pd-flag', { title: 'Ngày này có lịch riêng' }, 'riêng') : tl.isLight ? h('span.pd-flag', { title: 'Tuần nhẹ: 50%' }, 'nhẹ') : null),
        target ? h('div.pd-bar', LT.bar(dayFrac, dayFrac >= 1 ? 'thin' : 'amber.thin')) : null,
        blocks.length ? list : h('div.faint', { style: { fontSize: '12px', margin: 'auto 0', textAlign: 'center' } }, '— nghỉ —')));
    }
    return wrap;
  }

  // ---------- sửa một ngày ----------
  function editor(date) {
    const S = LT.store;
    const k = LT.dayKey(date);
    const dow = String(date.getDay());
    const ov = LT.progress.dayOverride(date);
    const scope = ui.scope;
    const v = current(scope, date);
    const save = (nv, msg) => write(scope, date, nv, msg);
    const isLight = scope === 'weekday' ? false : LT.progress.timeline(date).isLight && !ov;

    const seg = h('div.seg', [['weekday', `Mọi ${WD_FULL[date.getDay()]}`], ['date', `Chỉ ngày ${fmtD(date)}`]].map(([val, l]) =>
      h('button' + (scope === val ? '.on' : ''), { type: 'button', onclick: () => { ui.scope = val; LT.app.render(); } }, l)));

    // Tổng phút + giờ bắt đầu nhanh
    const minInput = h('input', { type: 'number', min: 0, max: 1440, step: 15, value: v.total, style: { width: '82px' }, 'aria-label': 'Tổng số phút', onchange: (e) => save(withTotal(v, e.target.value)) });
    const quick = [0, 60, 120, 180, 240, 360].map((m) =>
      h('button.btn.small' + (m === v.total ? '.primary' : ''), { type: 'button', onclick: () => save(withTotal(v, m)) }, m ? LT.fmtMin(m) : 'Nghỉ'));

    const startInput = h('input', { type: 'time', value: v.start, step: 300, 'aria-label': 'Giờ bắt đầu', onchange: (e) => save({ ...v, start: e.target.value }) });
    const startQuick = ['06:30', '08:30', '19:30'].map((tm) =>
      h('button.btn.small' + (v.start === tm ? '.primary' : '.ghost'), { type: 'button', onclick: () => save({ ...v, start: tm }) }, tm));
    const startClear = v.start ? h('button.btn.small.ghost', { type: 'button', onclick: () => save({ ...v, start: '' }) }, 'Bỏ') : null;

    // Danh sách khối của ngày
    let clock = toMin(v.start);
    const list = h('div', { role: 'list' }, v.ids.map((id, i) => {
      const b = blockOf(id);
      const m = v.mins[id] || 0;
      const range = clock != null && v.total ? `${fmtHM(clock)}–${fmtHM(clock + m)}` : '';
      if (clock != null) clock += m;
      const move = (dir) => { const o = [...v.ids]; const j = i + dir; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; save({ ...v, ids: o }); };
      const setMin = (val) => {
        const mins = { ...v.mins, [id]: LT.clamp(Math.round(Number(val) || 0), 0, 600) };
        const nv = { ...v, mins };
        save({ ...nv, total: sumOf(nv) });
      };
      const remove = () => {
        const ids = v.ids.filter((x) => x !== id);
        const mins = { ...v.mins };
        delete mins[id];
        const nv = { ...v, ids, mins };
        save({ ...nv, total: v.total ? sumOf(nv) : 0 }, `Đã bỏ ${id} khỏi ${scope === 'weekday' ? 'mọi ' + WD_FULL[date.getDay()] : 'ngày ' + fmtD(date)}`);
      };
      return h('div.ed-row', { 'data-key': id, draggable: 'true', role: 'listitem' },
        h('span.grip', { title: 'Kéo để đổi thứ tự', 'aria-hidden': 'true' }, '⋮⋮'),
        h('span.id.sc-kind-' + (b.kind || 'deep'), id),
        h('span.ed-name', b.name,
          h('span.faint', { style: { fontSize: '12px' } }, ' · ' + (KIND[b.kind] || b.kind || '')),
          range ? h('span.ed-range', range) : null),
        h('span.ed-min',
          h('input', { type: 'number', min: 0, max: 600, step: 5, value: v.total ? m : '', placeholder: '—', disabled: !v.total, 'aria-label': `Số phút khối ${id}`, onchange: (e) => setMin(e.target.value) }),
          h('span.faint', "'")),
        h('span.row', { style: { gap: '2px', flexWrap: 'nowrap' } },
          v.total ? h('button.btn.small.icon.ghost', { type: 'button', title: `Học ngay ${id} trong Focus`, 'aria-label': `Học ${id}`, onclick: () => launchFocusBlock({ ...b, minutes: m }) }, LT.icon('play')) : null,
          h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Đưa ${id} lên`, disabled: i === 0, onclick: () => move(-1) }, LT.icon('up')),
          h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Đưa ${id} xuống`, disabled: i === v.ids.length - 1, onclick: () => move(1) }, LT.icon('down')),
          h('button.btn.small.icon.ghost', { type: 'button', 'aria-label': `Bỏ ${id} khỏi ngày này`, title: 'Bỏ khỏi ngày này', onclick: remove }, LT.icon('trash'))));
    }));
    LT.sortable(list, (keys) => save({ ...v, ids: keys }));

    const avail = st().blocks.filter((b) => !v.ids.includes(b.id));
    const NEW = '__new';
    const nameIn = h('input', { type: 'text', placeholder: 'Tên khối mới', 'aria-label': 'Tên khối mới', style: { flex: '1 1 130px' } });
    const addMin = h('input', { type: 'number', min: 5, max: 600, step: 5, value: avail[0]?.minutes || 30, style: { width: '68px' }, 'aria-label': 'Số phút của khối thêm vào' });
    const pick = h('select', {
      'aria-label': 'Chọn khối để thêm',
      onchange: () => {
        nameIn.style.display = pick.value === NEW ? '' : 'none';
        addMin.value = blockOf(pick.value)?.minutes || 30;
      },
    }, avail.map((b) => h('option', { value: b.id }, `${b.id} · ${b.name}`)), h('option', { value: NEW }, '＋ Khối mới…'));
    nameIn.style.display = avail.length ? 'none' : '';
    const add = () => {
      let id = pick.value;
      const m = LT.clamp(Math.round(Number(addMin.value) || 30), 5, 600);
      if (id === NEW) {
        id = newBlockId();
        pinWeekdayPlans();
        st().blocks.push({ id, name: nameIn.value.trim() || 'Khối mới', minutes: m, kind: 'practice' });
      }
      const nv = { ...v, ids: [...v.ids, id], mins: { ...v.mins, [id]: m } };
      save({ ...nv, total: sumOf(nv) }, `Đã thêm ${id} vào ${scope === 'weekday' ? 'mọi ' + WD_FULL[date.getDay()] : 'ngày ' + fmtD(date)}`);
    };
    const addRow = h('div.row.ed-add', pick, nameIn, addMin, h('span.faint', 'phút'), h('button.btn.small', { type: 'button', onclick: add }, LT.icon('plus'), 'Thêm khối'));

    const actions = scope === 'weekday'
      ? [h('button.btn.small', {
          type: 'button',
          onclick: () => {
            for (let d = 0; d < 7; d++) {
              const dd = String(d);
              if (dd === dow || !Number(st().dailyMinutes[dd] || 0)) continue;
              st().dayPlans = { ...(st().dayPlans || {}), [dd]: [...v.ids] };
              st().dayMins = { ...(st().dayMins || {}), [dd]: { ...v.mins } };
              st().dailyMinutes = { ...st().dailyMinutes, [dd]: v.total };
              const ds = { ...(st().dayStart || {}) };
              if (v.start) ds[dd] = v.start; else delete ds[dd];
              st().dayStart = ds;
            }
            write(scope, date, v, 'Đã áp dụng cấu hình này cho mọi ngày học');
          },
        }, 'Áp dụng cho mọi ngày học'),
        (st().dayPlans?.[dow] || st().dayMins?.[dow] || st().dayStart?.[dow])
          ? h('button.btn.small.ghost', {
            type: 'button',
            onclick: () => {
              for (const key of ['dayPlans', 'dayMins', 'dayStart']) { const o = { ...(st()[key] || {}) }; delete o[dow]; st()[key] = o; }
              S.touch('core');
              LT.toast('Đã về khối mặc định (giữ tổng số phút)');
              LT.app.render();
            },
          }, 'Về khối mặc định')
          : null]
      : [ov
        ? h('button.btn.small.danger', {
          type: 'button',
          onclick: () => {
            const o = { ...st().dayOverrides };
            delete o[k];
            S.setSetting('dayOverrides', o);
            LT.toast('Đã xoá lịch riêng của ngày này');
            LT.app.render();
          },
        }, 'Xoá lịch riêng ngày này')
        : null];

    return h('div.panel',
      h('div.panel-head', h('h2', `Chỉnh ${WD_FULL[date.getDay()]} · ${fmtD(date)}`), seg),
      h('p.dim', { style: { marginTop: 0, fontSize: '12.5px' } }, scope === 'weekday'
        ? `Đang sửa mẫu lặp lại cho mọi ${WD_FULL[date.getDay()]}. Tuần nhẹ tự giảm 50%.`
        : `Chỉ đổi riêng ngày ${fmtD(date)}/${date.getFullYear()} (ngày bận, học bù).${isLight ? ' Đang là tuần nhẹ (50%).' : ''}`),
      h('div.sc-controls',
        h('div.field', h('div.label', 'Tổng thời lượng'), h('div.row', { style: { gap: '6px' } }, minInput, quick)),
        h('div.field', h('div.label', 'Khung giờ bắt đầu'), h('div.row', { style: { gap: '6px' } }, startInput, startQuick, startClear))),
      h('div.gap-m'),
      h('div.label', 'Thứ tự & thời lượng từng khối'),
      v.ids.length ? list : h('p.faint', { style: { fontSize: '13px' } }, 'Chưa có khối nào — thêm khối bên dưới.'),
      addRow,
      actions.some(Boolean) ? h('div.row', { style: { marginTop: '10px' } }, actions) : null);
  }

  // ---------- thẻ tóm tắt trực quan cho ngày đang chọn ----------
  function daySummaryCard(date) {
    const P = LT.progress, A = LT.analytics;
    const blocks = P.dayBlocks(date);
    const target = P.targetMinutes(date);
    const sessions = A.sessionsBetween(date, LT.addDays(date, 1));
    const studied = sessions.reduce((a, s) => a + (s.actual || 0), 0);
    const completed = sessions.filter((s) => s.completed).length;

    // Phân bổ theo loại (deep / practice / review)
    const byKind = { deep: 0, practice: 0, review: 0 };
    blocks.forEach((b) => { const k = b.kind || 'deep'; byKind[k] = (byKind[k] || 0) + b.minutes; });
    const kindBar = target > 0
      ? h('div.sc-kind-bar', Object.entries(byKind).filter(([, m]) => m > 0).map(([k, m]) =>
        h('i.sc-kb-' + k, { style: { flex: String(m) }, title: `${KIND[k]}: ${LT.fmtMin(m)} (${Math.round(m / target * 100)}%)` })))
      : null;
    const kindLeg = target > 0
      ? h('div.sc-kind-leg.mono', Object.entries(byKind).filter(([, m]) => m > 0).map(([k, m]) =>
        h('span.sc-kl-item', h('i.sc-dot-' + k), `${KIND[k]} ${LT.fmtMin(m)}`)))
      : null;

    // Tìm khối chưa xong đầu tiên của ngày để gợi ý bắt đầu nhanh
    const doneByBlk = {};
    sessions.forEach((s) => { doneByBlk[s.block] = (doneByBlk[s.block] || 0) + (s.actual || 0); });
    const nextBlk = blocks.find((b) => (doneByBlk[b.id] || 0) < b.minutes) || blocks[0];

    return h('div.panel.sc-day-card',
      h('div.panel-head',
        h('h2', `Tổng quan ${WD_FULL[date.getDay()]} ${fmtD(date)}`),
        h('span.mono', { class: studied >= target && target > 0 ? 'green' : 'dim', style: { fontSize: '12px' } },
          target ? `${LT.fmtMin(studied)} / ${LT.fmtMin(target)}` : 'Ngày nghỉ')),
      target > 0
        ? [
          LT.bar(target ? studied / target : 0, studied >= target ? '' : 'amber'),
          h('div.gap-s'),
          h('div.label', 'Cơ cấu buổi học'),
          kindBar,
          kindLeg,
        ]
        : h('p.dim', { style: { margin: '4px 0 0', fontSize: '13px' } }, 'Ngày nghỉ phục hồi — bạn vẫn có thể đặt giờ học bù ở cột bên trái nếu muốn.'),
      h('hr'),
      h('div.label', `Phiên đã ghi nhận (${sessions.length})`),
      sessions.length
        ? h('div.sess-list', sessions.map((s) => {
          const d = new Date(s.start);
          const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
          const topic = s.topic ? LT.progress.topicById(s.topic)?.title : '';
          return h('div.sess',
            h('span.time', hm),
            LT.forest.miniTree(s.tree || LT.forest.blockTree(s.block), !s.completed, 20),
            h('span.what', `${s.block || ''} ${topic || blockOf(s.block)?.name || ''}`),
            h('span.mono.dim', LT.fmtMin(s.actual || 0)));
        }))
        : h('div.dim', { style: { fontSize: '13px', padding: '6px 0' } },
          completed ? `${completed} phiên hoàn thành.` : 'Chưa có phiên học nào trong ngày này.'),
      nextBlk
        ? h('div', { style: { marginTop: '12px' } },
          h('button.btn.cta', { type: 'button', style: { width: '100%', justifyContent: 'center' }, onclick: () => launchFocusBlock(nextBlk) },
            LT.icon('play'), `Bắt đầu ${nextBlk.id} · ${nextBlk.name} (${LT.fmtMin(Math.min(nextBlk.minutes, 80))})`))
        : null);
  }

  // ---------- Tab 2: Mẫu tuần, Khối học & Timer ----------
  function weekdayPanel() {
    const S = LT.store;
    const order = [1, 2, 3, 4, 5, 6, 0];
    const mon = mondayOf(new Date());
    const dateOf = (d) => LT.addDays(mon, (d + 6) % 7);
    const total = order.reduce((a, d) => a + Number(st().dailyMinutes[String(d)] || 0), 0);

    function setDayRaw(d, val) {
      const v = withTotal(current('weekday', dateOf(d)), val);
      const dd = String(d);
      st().dailyMinutes = { ...st().dailyMinutes, [dd]: v.total };
      if (st().dayMins?.[dd] && v.total) st().dayMins = { ...st().dayMins, [dd]: v.mins };
    }

    const setDay = (d, val) => { const dt = dateOf(d); write('weekday', dt, withTotal(current('weekday', dt), val)); };
    const setWeek = (val) => {
      const want = LT.clamp(Math.round(Number(val) || 0), 0, 7 * 1440);
      if (!total) { LT.toast('Đặt phút cho ít nhất một thứ trước'); return; }
      const ws = order.map((d) => Number(st().dailyMinutes[String(d)] || 0));
      const out = LT.progress.distribute(ws, want);
      order.forEach((d, i) => setDayRaw(d, out[i]));
      S.touch('core');
      LT.toast(`Đã co giãn các thứ cho tổng ${LT.fmtMin(want)}/tuần`);
      LT.app.render();
    };

    const applyPreset = (pr) => {
      order.forEach((d) => setDayRaw(d, pr.mins[d]));
      S.touch('core');
      LT.toast(`Đã áp dụng mẫu "${pr.label}"`);
      LT.app.render();
    };

    const defaults = LT.data.schedule.daily_minutes;
    const isDefault = order.every((d) => Number(st().dailyMinutes[String(d)] || 0) === Number(defaults[String(d)] || 0));

    return h('div.panel',
      h('div.panel-head', h('h2', 'Mục tiêu theo thứ'),
        h('label.row', { style: { gap: '6px', fontSize: '13px' } },
          h('span.dim', 'Tổng/tuần'),
          h('input', { type: 'number', min: 0, max: 7 * 1440, step: 30, value: total, style: { width: '82px' }, 'aria-label': 'Tổng số phút mỗi tuần', onchange: (e) => setWeek(e.target.value) }),
          h('span.mono.dim', `= ${LT.fmtMin(total)}`))),
      h('div.label', 'Chọn nhanh nhịp học tuần'),
      h('div.sc-presets', PRESET_WEEKS.map((pr) =>
        h('button.sc-preset', { type: 'button', onclick: () => applyPreset(pr) },
          h('b', pr.label),
          h('span', pr.sub)))),
      h('div.gap-m'),
      h('div.grid', { style: { gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '6px' } }, order.map((d) =>
        h('label.field', h('span.label', LT.WEEKDAYS[d]),
          h('input', { type: 'number', min: 0, max: 1440, step: 15, value: st().dailyMinutes[String(d)] || 0, style: { width: '100%' }, 'aria-label': `Số phút ${WD_FULL[d]}`, onchange: (e) => setDay(d, e.target.value) })))),
      h('div.row', { style: { marginTop: '10px' } },
        h('p.faint', { style: { fontSize: '12px', margin: 0, flex: '1' } }, '0 = nghỉ. Đổi tổng tuần sẽ co giãn tự động tất cả các ngày theo tỉ lệ.'),
        isDefault ? null : h('button.btn.small.ghost', { type: 'button', onclick: () => { order.forEach((d) => setDayRaw(d, defaults[String(d)])); S.touch('core'); LT.toast('Đã về số phút mặc định'); LT.app.render(); } }, 'Về mặc định')));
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
          const dm = {};
          for (const [d, m] of Object.entries(st().dayMins || {})) { const c = { ...m }; delete c[b.id]; dm[d] = c; }
          st().dayMins = dm;
          S.touch('core');
          LT.toast(`Đã xoá khối ${b.id}`);
          LT.app.render();
        }, 'btn.small.ghost') : null)));
    const add = () => {
      const id = newBlockId();
      blocks.push({ id, name: 'Khối mới', minutes: 30, kind: 'practice' });
      const plans = { ...(st().dayPlans || {}) };
      for (const d of Object.keys(plans)) if (!st().dayMins?.[d]) plans[d] = [...plans[d], id];
      st().dayPlans = plans;
      S.touch('core');
      LT.toast(`Đã thêm khối ${id}`);
      LT.app.render();
    };
    return h('div.panel',
      h('div.panel-head', h('h2', 'Danh sách khối học'), h('button.btn.small', { type: 'button', onclick: add }, LT.icon('plus'), 'Thêm khối')),
      h('div.blk-list',
        h('div.blk-row.blk-head', { 'aria-hidden': 'true' }, h('span', 'Khối'), h('span', 'Tên'), h('span', 'Phút mặc định'), h('span', 'Loại'), h('span', 'Cây'), h('span')),
        h('div', { role: 'list' }, rows)),
      h('p.faint', { style: { fontSize: '12px', marginBottom: 0 } }, 'Phút mặc định là tỉ lệ co giãn cho các ngày chưa đặt số phút riêng. Loài cây sẽ được chọn sẵn khi bấm Focus với khối tương ứng.'));
  }

  function timerPanel() {
    const S = LT.store;
    return h('div.panel', h('h2', 'Timer Focus'),
      h('label.field', h('span.label', 'Thời lượng gợi ý (phút, cách nhau bởi dấu phẩy)'),
        h('input', {
          type: 'text',
          value: st().focusPresets.join(', '),
          onchange: (e) => {
            const v = e.target.value.split(',').map((x) => Number(x.trim())).filter((x) => x >= 5 && x <= 180);
            if (v.length) { S.setSetting('focusPresets', v); LT.toast('Đã lưu'); } else LT.toast('Danh sách không hợp lệ');
          },
        })),
      h('label.row', { style: { marginTop: '12px', alignItems: 'flex-start' } },
        h('input', { type: 'checkbox', checked: st().strictFocus ?? false, onchange: (e) => S.setSetting('strictFocus', e.target.checked) }),
        h('span', 'Mặc định bật chế độ nghiêm (rời tab quá 15 giây thì cây chết)')));
  }

  // ---------- Tab 3: Lộ trình tuần ----------
  function roadmapPanel() {
    const S = LT.store;
    const P = LT.progress;
    const tl = P.timeline();
    const phases = P.phases();
    const own = Array.isArray(st().phases) && st().phases.length > 0;
    const totalW = phases.reduce((a, p) => a + p.weeks, 0);
    const every = st().lightWeekEvery || 0;
    let acc = 0;
    const segs = phases.map((p) => {
      const from = LT.addDays(tl.start, acc * 7), to = LT.addDays(tl.start, (acc + p.weeks) * 7 - 1);
      const cur = tl.phase?.id === p.id;
      acc += p.weeks;
      return h('div.ph' + (cur ? '.cur' : ''), { style: { flex: String(p.weeks) }, title: `${p.id} · ${p.name} · ${p.weeks} tuần · ${fmtD(from)}/${from.getFullYear()} – ${fmtD(to)}/${to.getFullYear()}` }, p.id);
    });
    const nowPct = tl.week > 0 ? LT.clamp(((tl.week - 1) + ((tl.days % 7) + 1) / 7) / totalW, 0, 1) * 100 : null;
    const weeks = [];
    for (let w = 1; w <= totalW; w++) {
      weeks.push(h('i' + (every && w % every === 0 ? '.light' : '') + (w < tl.week ? '.past' : '') + (w === tl.week ? '.cur' : ''), { title: `Tuần ${w}${every && w % every === 0 ? ' · tuần nhẹ (50%)' : ''}` }));
    }

    const savePh = (fn, msg) => {
      const arr = phases.map((p) => ({ id: p.id, name: p.name, weeks: p.weeks }));
      fn(arr);
      S.setSetting('phases', arr);
      if (msg) LT.toast(msg);
      LT.app.render();
    };

    acc = 0;
    const rows = phases.map((p, i) => {
      const from = LT.addDays(tl.start, acc * 7), to = LT.addDays(tl.start, (acc + p.weeks) * 7 - 1);
      acc += p.weeks;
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
      h('div.panel-head', h('h2', 'Tiến độ giai đoạn theo tuần'), h('span.dim.mono', tl.phase?.manual ? `Đang ở ${tl.phase.id} · ${tl.phase.name} (chọn tay)` : tl.week > 0 ? `Tuần ${tl.week}/${totalW}${tl.phase ? ' · ' + tl.phase.name : ''}` : `Bắt đầu sau ${-tl.days} ngày`)),
      h('div.phase-bar', segs, nowPct != null ? h('div.now', { style: { left: `${nowPct}%` } }) : null),
      h('div.weeks', weeks),
      h('div.legend', { style: { marginTop: '6px' } }, h('span', '■ đã qua'), h('span.amber', '■ tuần nhẹ (50%)'), h('span', '□ khung = tuần này')),
      h('hr'),
      h('div.row', { style: { alignItems: 'flex-end', gap: '16px' } },
        h('label.field', h('span.label', 'Ngày bắt đầu'), h('input', { type: 'date', value: st().startDate, onchange: (e) => { if (e.target.value) { S.setSetting('startDate', e.target.value); LT.app.render(); } } })),
        h('label.field', h('span.label', 'Tuần nhẹ mỗi … tuần (0 = không)'), h('input', { type: 'number', min: 0, max: 12, value: st().lightWeekEvery, style: { width: '80px' }, onchange: (e) => { S.setSetting('lightWeekEvery', LT.clamp(Number(e.target.value) || 0, 0, 12)); LT.app.render(); } })),
        h('label.field', h('span.label', 'Tuần dự kiến cho Thuật toán'), h('input', { type: 'number', min: 4, max: 200, value: st().plannedWeeks?.algo || 40, style: { width: '80px' }, onchange: (e) => S.setSetting('plannedWeeks', { ...st().plannedWeeks, algo: Number(e.target.value) || 40 }) })),
        // Lịch học không đều: chọn tay giai đoạn đang ở thay vì suy từ ngày bắt đầu + số tuần
        h('label.field', h('span.label', 'Giai đoạn hiện tại'), h('select', { 'aria-label': 'Giai đoạn hiện tại', onchange: (e) => { S.setSetting('currentPhase', e.target.value || null); LT.app.render(); } },
          h('option', { value: '', selected: !tl.phase?.manual }, 'Tự tính theo ngày'),
          phases.map((p) => h('option', { value: p.id, selected: tl.phase?.manual && tl.phase.id === p.id }, `${p.id} · ${p.name}`))))),
      h('p.faint', { style: { fontSize: '12px', margin: '6px 0 0' } }, 'Số tuần chỉ là ước lượng. Khi lịch học thất thường, chọn tay giai đoạn đang học: Rừng, ticker và Roadmap theo giai đoạn đó, không theo ngày.'),
      h('div.gap-m'),
      h('div.row',
        h('div.label', { style: { flex: '1', margin: 0 } }, `Các giai đoạn — ${phases.length} giai đoạn · ${totalW} tuần`),
        own ? LT.confirmButton('Về mặc định', 'Bấm lần nữa để về mặc định', () => { S.setSetting('phases', null); LT.toast('Đã về các giai đoạn mặc định'); LT.app.render(); }, 'btn.small.ghost') : null,
        h('button.btn.small', { type: 'button', onclick: addPhase }, LT.icon('plus'), 'Thêm giai đoạn')),
      h('div.gap-s'),
      h('div.blk-list',
        h('div.blk-row.ph-row.blk-head', { 'aria-hidden': 'true' }, h('span', 'Mã'), h('span', 'Tên'), h('span', 'Tuần'), h('span', 'Thời gian'), h('span')),
        h('div', { role: 'list' }, rows)));
  }

  LT.views.schedule = {
    title: 'Lịch',
    render(root) {
      const P = LT.progress, A = LT.analytics;
      const today = new Date();
      if (!ui.week) ui.week = LT.dayKey(mondayOf(today));
      const mon = LT.parseDay(ui.week);
      const inWeek = (k) => k && LT.daysBetween(mon, LT.parseDay(k)) >= 0 && LT.daysBetween(mon, LT.parseDay(k)) < 7;
      if (!inWeek(ui.sel)) ui.sel = inWeek(LT.dayKey(today)) ? LT.dayKey(today) : ui.week;
      const sel = LT.parseDay(ui.sel);

      let weekTarget = 0;
      for (let i = 0; i < 7; i++) weekTarget += P.targetMinutes(LT.addDays(mon, i));
      const weekStudied = A.sessionsBetween(mon, LT.addDays(mon, 7)).reduce((a, s) => a + (s.actual || 0), 0);
      const weekFrac = weekTarget ? LT.clamp(weekStudied / weekTarget, 0, 1) : 0;
      const tl = P.timeline(LT.addDays(mon, 3));
      const isThis = ui.week === LT.dayKey(mondayOf(today));
      const nav = (n) => { ui.week = LT.dayKey(LT.addDays(mon, 7 * n)); ui.sel = null; LT.app.render(); };

      const tabSeg = h('div.seg', { role: 'tablist', 'aria-label': 'Chế độ quản lý Lịch' },
        [['week', 'Lịch tuần'], ['template', 'Mẫu & Khối học'], ['phases', 'Lộ trình tuần']].map(([k, lbl]) =>
          h('button' + (ui.tab === k ? '.on' : ''), {
            type: 'button',
            role: 'tab',
            'aria-selected': String(ui.tab === k),
            onclick: () => { ui.tab = k; LT.app.render(); },
          }, lbl)));

      const weekNav = ui.tab === 'week'
        ? h('div.row', { style: { gap: '6px' } },
          h('button.btn.small.icon', { type: 'button', 'aria-label': 'Tuần trước', onclick: () => nav(-1) }, LT.icon('left')),
          h('span.mono', { style: { fontSize: '13px', minWidth: '108px', textAlign: 'center' } }, `${fmtD(mon)} – ${fmtD(LT.addDays(mon, 6))}`),
          h('button.btn.small.icon', { type: 'button', 'aria-label': 'Tuần sau', onclick: () => nav(1) }, LT.icon('right')),
          isThis ? null : h('button.btn.small.ghost', { type: 'button', onclick: () => { ui.week = null; ui.sel = null; LT.app.render(); } }, 'Tuần này'))
        : null;

      root.append(
        h('div.page-head',
          h('h1', 'Lịch học'),
          h('span.mono.dim', { style: { fontSize: '12px' } },
            tl.week > 0 ? `Tuần ${tl.week}${tl.phase ? ' · ' + tl.phase.id : ''}` : `Bắt đầu sau ${-tl.days} ngày`,
            tl.isLight ? ' · Tuần nhẹ 50%' : ''),
          h('span.spacer'),
          weekNav),
        h('div.sc-topbar',
          tabSeg,
          ui.tab === 'week'
            ? h('div.sc-week-meter',
              h('div.sc-wm-text.mono',
                h('span.dim', 'Tiến độ tuần: '),
                h('b', LT.fmtMin(weekStudied)),
                h('span.dim', ` / ${LT.fmtMin(weekTarget)} (${LT.pct(weekFrac)})`)),
              h('div.sc-wm-bar', LT.bar(weekFrac, weekFrac >= 1 ? 'thin' : 'amber.thin')))
            : null));

      if (ui.tab === 'week') {
        root.append(
          h('div.row', { style: { marginBottom: '8px', fontSize: '12.5px' } },
            h('span.dim', 'Bấm vào một ngày để chỉnh chi tiết · kéo khối để đổi thứ tự · bấm ▶ trên khối để học ngay trong Focus')),
          planner(mon),
          h('div.gap-m'),
          h('div.sc-day-split', editor(sel), daySummaryCard(sel)));
      } else if (ui.tab === 'template') {
        root.append(
          h('div.grid.g2', { style: { alignItems: 'start' } }, weekdayPanel(), timerPanel()),
          h('div.gap-m'),
          blocksPanel());
      } else {
        root.append(roadmapPanel());
      }
    },
  };
})();
