/* Focus timer kiểu Forest: 3 chế độ — Học tập/Làm việc, Reading (đọc tài liệu) và Nghỉ ngơi (Rest).
 * Rời tab được đếm là một lần phân tâm ở chế độ Học tập / Reading; ở chế độ nghiêm, rời tab quá 15 giây làm cây chết.
 * Chế độ Nghỉ ngơi không phạt rời tab và ghi nhận phút nghỉ trong ngày riêng để không trộn vào giờ học H. */
(function () {
  const LT = window.LT; const { h } = LT;
  const STRICT_SECONDS = 15;
  const BASE_TITLE = 'Focus · QuanLyHocTap';
  const REST_KEY = 'lt:restLog';

  let tick = null;
  let visHandler = null;
  let uiMode = 'work'; // 'work' | 'reading' | 'rest'
  const lastDurByMode = { work: null, reading: 30, rest: 10 };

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

  // Ghi nhận thời gian nghỉ ngơi theo ngày (YYYY-MM-DD -> số phút), lưu riêng không làm lệch giờ học H
  function readRestLog() {
    try { return JSON.parse(localStorage.getItem(REST_KEY)) || {}; } catch { return {}; }
  }
  function todayRestMinutes() {
    return Number(readRestLog()[LT.dayKey()] || 0);
  }
  function addRestMinutes(mins) {
    const m = Math.max(0, Math.round(Number(mins) || 0));
    if (!m) return;
    const log = readRestLog();
    const k = LT.dayKey();
    log[k] = (Number(log[k]) || 0) + m;
    // Giữ 60 ngày gần nhất
    const keys = Object.keys(log).sort().slice(-60);
    const trimmed = Object.fromEntries(keys.map((x) => [x, log[x]]));
    try { localStorage.setItem(REST_KEY, JSON.stringify(trimmed)); } catch { /* bỏ qua */ }
  }

  function topicOptions(selected) {
    // Mọi môn, nhóm theo môn (optgroup); chủ đề đề cương ghi "(đề cương)"
    const P = LT.progress;
    const groups = LT.data.subjects.filter((s) => P.studyTopics(s.id).length).map((s) =>
      h('optgroup', { label: `${s.code} · ${s.name}` },
        P.studyTopics(s.id).map((t) => h('option', { value: t.id, selected: t.id === selected }, t.outline ? `${t.title} (đề cương)` : t.title))));
    return [h('option', { value: '' }, '— không gắn chủ đề —'), ...groups];
  }

  function referenceOptions(selected) {
    const lib = LT.store.state.library || {};
    const refs = LT.data.references || [];
    const reading = refs.filter((r) => lib[r.id] === 'reading');
    const others = refs.filter((r) => lib[r.id] !== 'reading');
    const opts = [h('option', { value: '' }, '— chọn tài liệu / sách (không bắt buộc) —')];
    if (reading.length) {
      opts.push(h('optgroup', { label: 'Đang đọc trong Thư viện' },
        reading.map((r) => h('option', { value: r.id, selected: r.id === selected }, `${r.title} (${r.author})`))));
    }
    if (others.length) {
      opts.push(h('optgroup', { label: 'Tất cả tài liệu tham khảo' },
        others.map((r) => h('option', { value: r.id, selected: r.id === selected }, `${r.title} (${r.author})`))));
    }
    return opts;
  }

  function refById(id) {
    return (LT.data.references || []).find((r) => r.id === id) || null;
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

  const MODE_META = {
    work: {
      id: 'work',
      label: 'Học tập / Làm việc',
      short: 'Học tập',
      durLabel: 'Thời lượng học tập',
      min: 5,
      max: 180,
      pxPerMin: 8,
      majorStep: 15,
      nudgeStep: 5,
      wheelStep: 5,
      ctaVerb: 'Bắt đầu học',
      band: (m) => (m <= 20 ? 'Khởi động nhanh' : m <= 55 ? 'Nhịp tập trung chuẩn' : m <= 90 ? 'Chuyên sâu' : 'Phiên dài · nhớ nghỉ ngắn'),
    },
    reading: {
      id: 'reading',
      label: 'Reading',
      short: 'Reading',
      durLabel: 'Thời lượng đọc tài liệu',
      min: 5,
      max: 180,
      pxPerMin: 8,
      majorStep: 15,
      nudgeStep: 5,
      wheelStep: 5,
      presets: [15, 30, 45, 60],
      ctaVerb: 'Bắt đầu đọc',
      band: (m) => (m <= 20 ? 'Đọc lướt / tóm tắt' : m <= 45 ? 'Đọc hiểu chủ động' : m <= 75 ? 'Đọc sâu chương sách' : 'Nghiên cứu tài liệu dài'),
    },
    rest: {
      id: 'rest',
      label: 'Nghỉ ngơi (Rest)',
      short: 'Nghỉ ngơi',
      durLabel: 'Thời gian nghỉ ngơi',
      min: 1,
      max: 60,
      pxPerMin: 12,
      majorStep: 10,
      nudgeStep: 5,
      wheelStep: 5,
      presets: [5, 10, 15, 20, 30],
      ctaVerb: 'Bắt đầu nghỉ',
      band: (m) => (m <= 5 ? 'Nghỉ ngắn (giữa phiên)' : m <= 15 ? 'Hồi phục chuẩn' : m <= 30 ? 'Nghỉ dài / chợp mắt' : 'Nghỉ sâu tái tạo năng lượng'),
    },
  };

  const REST_CHIPS = ['Uống nước', 'Nghỉ mắt 20-20-20', 'Đi lại giãn cơ', 'Hít thở sâu', 'Nghe nhạc nhẹ'];

  function finishTimeText(m) {
    const end = new Date(Date.now() + m * 60000);
    return `${String(end.getHours()).padStart(2, '0')}:${String(end.getMinutes()).padStart(2, '0')}`;
  }

  /** Hình minh hoạ tinh gọn cho chế độ Nghỉ ngơi / Reading */
  function restVisualSvg(frac = 0, size = 160) {
    const r = 64, c = 2 * Math.PI * r;
    const off = c * (1 - LT.clamp(frac, 0, 1));
    return LT.svg('svg', { viewBox: '0 0 160 160', width: size, height: size, class: 'fc-mode-svg rest', 'aria-hidden': 'true' },
      LT.svg('circle', { cx: 80, cy: 80, r, fill: 'none', stroke: 'var(--line2)', 'stroke-width': 6 }),
      LT.svg('circle', {
        cx: 80, cy: 80, r, fill: 'none', stroke: 'var(--amber)', 'stroke-width': 6,
        'stroke-linecap': 'round', 'stroke-dasharray': c, 'stroke-dashoffset': off,
        transform: 'rotate(-90 80 80)',
      }),
      // Biểu tượng tách trà / hơi ấm tối giản
      LT.svg('path', {
        d: 'M56 76h40v18a16 16 0 0 1-16 16h-8a16 16 0 0 1-16-16V76zM96 81h8a7 7 0 0 1 0 14h-8M52 114h48',
        fill: 'none', stroke: 'var(--amber)', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }),
      LT.svg('path', {
        d: 'M68 65c0-4 4-4 4-8M80 65c0-4 4-4 4-8',
        fill: 'none', stroke: 'var(--dim)', 'stroke-width': 2, 'stroke-linecap': 'round',
      }));
  }

  function readingBadgeSvg(size = 28) {
    return LT.svg('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'var(--cyan)', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' },
      LT.svg('path', { d: 'M3 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z' }));
  }

  /** Thanh ray lăn thời lượng (kéo chuột/chạm, cuộn con lăn, bấm vạch, phím mũi tên) đồng bộ với ô nhập số */
  function createDurationRail(cfg, initial, presets, onChange) {
    const MIN_DUR = cfg.min;
    const MAX_DUR = cfg.max;
    const PX_PER_MIN = cfg.pxPerMin;
    let minutes = LT.clamp(Math.round(initial || 50), MIN_DUR, MAX_DUR);
    const presetSet = new Set((presets || []).map(Number));

    const clockEl = h('span.fc-dur-clock.mono');
    const metaEl = h('span.fc-dur-meta.mono');

    const minInput = h('input.fc-dur-input', {
      type: 'number',
      min: MIN_DUR,
      max: MAX_DUR,
      step: 1,
      value: minutes,
      'aria-label': `Nhập ${cfg.durLabel.toLowerCase()} (phút)`,
      oninput: (e) => {
        const raw = Number(e.target.value);
        if (!Number.isFinite(raw)) return;
        if (raw >= MIN_DUR && raw <= MAX_DUR) setMin(Math.round(raw), { fromInput: true, animate: true });
      },
      onblur: () => {
        const raw = Number(minInput.value);
        setMin(Number.isFinite(raw) ? LT.clamp(Math.round(raw), MIN_DUR, MAX_DUR) : minutes, { animate: true });
      },
    });

    const nStep = cfg.nudgeStep || 5;
    const minusBtn = h('button.fc-nudge.mono', {
      type: 'button',
      title: `Giảm ${nStep} phút`,
      'aria-label': `Giảm ${nStep} phút`,
      onclick: () => setMin(minutes - nStep, { animate: true }),
    }, `−${nStep}`);

    const plusBtn = h('button.fc-nudge.mono', {
      type: 'button',
      title: `Tăng ${nStep} phút`,
      'aria-label': `Tăng ${nStep} phút`,
      onclick: () => setMin(minutes + nStep, { animate: true }),
    }, `+${nStep}`);

    // Dựng dải vạch thước từ MIN_DUR đến MAX_DUR
    const track = h('div.fc-rail-track');
    const tickEls = new Map();
    for (let m = MIN_DUR; m <= MAX_DUR; m++) {
      const isMajor = m === MIN_DUR || m % cfg.majorStep === 0;
      const isMid = !isMajor && m % 5 === 0;
      const isPreset = presetSet.has(m);
      const cls = isMajor ? 'major' : isMid ? 'mid' : 'minor';
      const tick = h('div.fc-tick.' + cls + (isPreset ? '.preset' : ''), {
        style: { left: `${(m - MIN_DUR) * PX_PER_MIN}px` },
      },
        h('span.fc-tick-line'),
        (isMajor || isPreset) ? h('span.fc-tick-lbl.mono', String(m)) : null);
      tickEls.set(m, tick);
      track.append(tick);
    }

    const needle = h('div.fc-rail-needle', { 'aria-hidden': 'true' },
      h('span.fc-needle-head'),
      h('span.fc-needle-line'));

    const viewport = h('div.fc-rail-viewport', {
      role: 'slider',
      tabindex: '0',
      'aria-label': `Ray lăn chọn ${cfg.durLabel.toLowerCase()} (phút)`,
      'aria-valuemin': String(MIN_DUR),
      'aria-valuemax': String(MAX_DUR),
      'aria-valuenow': String(minutes),
      'aria-valuetext': `${minutes} phút`,
    }, track, needle);

    let dragging = false;
    let dragStartX = 0;
    let dragStartMin = minutes;
    let moved = false;

    const applyTransform = (val, animate) => {
      const offsetPx = (val - MIN_DUR) * PX_PER_MIN;
      track.classList.toggle('smooth', !!animate);
      track.style.transform = `translate3d(${-offsetPx}px, 0, 0)`;
    };

    const presetLinks = (presets || []).map((p) =>
      h('button.fc-qjump.mono', {
        type: 'button',
        onclick: () => setMin(p, { animate: true }),
      }, `${p}'`));

    let lastActiveTick = null;
    function setMin(v, opts = {}) {
      const next = LT.clamp(Math.round(v), MIN_DUR, MAX_DUR);
      minutes = next;
      if (!opts.fromInput) minInput.value = String(next);
      clockEl.textContent = `${String(next).padStart(2, '0')}:00`;
      metaEl.textContent = `${cfg.band(next)} · xong lúc ${finishTimeText(next)}`;
      viewport.setAttribute('aria-valuenow', String(next));
      viewport.setAttribute('aria-valuetext', `${next} phút`);
      minusBtn.disabled = next <= MIN_DUR;
      plusBtn.disabled = next >= MAX_DUR;
      if (lastActiveTick) lastActiveTick.classList.remove('active');
      const curTick = tickEls.get(next);
      if (curTick) { curTick.classList.add('active'); lastActiveTick = curTick; }
      presetLinks.forEach((b, i) => b.classList.toggle('on', presets[i] === next));
      applyTransform(next, opts.animate);
      if (onChange) onChange(next);
    }

    viewport.addEventListener('pointerdown', (e) => {
      if (e.button != null && e.button !== 0) return;
      dragging = true;
      moved = false;
      dragStartX = e.clientX;
      dragStartMin = minutes;
      viewport.classList.add('dragging');
      if (viewport.setPointerCapture) {
        try { viewport.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ }
      }
    });

    viewport.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 3) moved = true;
      const rawVal = LT.clamp(dragStartMin - dx / PX_PER_MIN, MIN_DUR, MAX_DUR);
      applyTransform(rawVal, false);
      const snapped = Math.round(rawVal);
      if (snapped !== minutes) {
        minutes = snapped;
        minInput.value = String(snapped);
        clockEl.textContent = `${String(snapped).padStart(2, '0')}:00`;
        metaEl.textContent = `${cfg.band(snapped)} · xong lúc ${finishTimeText(snapped)}`;
        viewport.setAttribute('aria-valuenow', String(snapped));
        viewport.setAttribute('aria-valuetext', `${snapped} phút`);
        if (lastActiveTick) lastActiveTick.classList.remove('active');
        const curTick = tickEls.get(snapped);
        if (curTick) { curTick.classList.add('active'); lastActiveTick = curTick; }
        presetLinks.forEach((b, i) => b.classList.toggle('on', presets[i] === snapped));
        if (onChange) onChange(snapped);
      }
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove('dragging');
      if (!moved && e && typeof e.clientX === 'number') {
        const rect = viewport.getBoundingClientRect();
        if (rect.width > 0) {
          const clickDx = e.clientX - (rect.left + rect.width / 2);
          setMin(minutes + Math.round(clickDx / PX_PER_MIN), { animate: true });
          return;
        }
      }
      setMin(minutes, { animate: true });
    };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      const step = e.shiftKey ? 1 : (cfg.wheelStep || 5);
      const dir = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) > 0 ? 1 : -1;
      const target = step === 5 && minutes % 5 !== 0
        ? (dir > 0 ? Math.ceil(minutes / 5) * 5 : Math.floor(minutes / 5) * 5)
        : minutes + dir * step;
      setMin(target, { animate: true });
    }, { passive: false });

    viewport.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = minutes + (e.shiftKey ? 5 : 1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = minutes - (e.shiftKey ? 5 : 1);
      else if (e.key === 'PageUp') next = minutes + cfg.majorStep;
      else if (e.key === 'PageDown') next = minutes - cfg.majorStep;
      else if (e.key === 'Home') next = MIN_DUR;
      else if (e.key === 'End') next = MAX_DUR;
      if (next != null) {
        e.preventDefault();
        setMin(next, { animate: true });
      }
    });

    setMin(minutes, { animate: false });

    const el = h('div.fc-dur-box', { 'data-mode': cfg.id },
      h('div.fc-dur-head',
        h('div.fc-dur-readout',
          h('div.label', { style: { margin: 0 } }, cfg.durLabel),
          h('div.fc-dur-line', clockEl, metaEl)),
        h('div.fc-dur-ctrl',
          minusBtn,
          h('label.fc-dur-input-wrap',
            minInput,
            h('span.dim.mono', { style: { fontSize: '12px' } }, 'phút')),
          plusBtn)),
      viewport,
      h('div.fc-rail-foot',
        h('span.faint', { style: { fontSize: '11.5px' } }, 'Kéo ngang hoặc cuộn chuột trên thanh ray · nhập trực tiếp ở ô bên phải'),
        h('span.spacer'),
        presetLinks.length ? h('div.fc-qjumps', h('span.dim', { style: { fontSize: '11.5px' } }, 'Mốc nhanh:'), ...presetLinks) : null));

    return { el, get: () => minutes, set: (v) => setMin(v, { animate: true }) };
  }

  function setupView(root, params = {}) {
    const S = LT.store; const st = S.state.settings;
    if (params.mode && MODE_META[params.mode]) uiMode = params.mode;
    const mode = uiMode;
    const cfg = MODE_META[mode];

    const defaultMin = mode === 'work'
      ? (st.focusPresets[1] || 50)
      : mode === 'reading'
        ? 30
        : 10;
    let minutes = LT.clamp(Math.round(Number(params.min) || lastDurByMode[mode] || defaultMin), cfg.min, cfg.max);
    const presets = mode === 'work' ? st.focusPresets : cfg.presets;

    const modeSeg = h('div.seg.fc-mode-seg', { role: 'tablist', 'aria-label': 'Chế độ Focus' },
      ['work', 'reading', 'rest'].map((k) =>
        h('button' + (mode === k ? '.on' : ''), {
          type: 'button',
          role: 'tab',
          'aria-selected': String(mode === k),
          onclick: () => { uiMode = k; LT.app.render(); },
        }, MODE_META[k].label)));

    let tree = LT.forest.blockTree(params.block || (mode === 'reading' ? 'K1' : 'K2'));
    let picked = false;
    const caption = h('div.dim', { style: { fontSize: '13px' } });
    const startBtnText = h('span', `${cfg.ctaVerb} · ${minutes} phút`);

    const updateCaption = (m) => {
      if (mode === 'rest') {
        caption.textContent = `Nghỉ ngơi ${m} phút để phục hồi tập trung — rời tab thoải mái, không phạt cây.`;
      } else if (mode === 'reading') {
        caption.textContent = `Đọc tài liệu chủ động ${m} phút để trồng ${treeName(tree)} (${LT.forest.groveLabel(LT.forest.groveOf(m))}). Bỏ ngang thì cây chết.`;
      } else {
        caption.textContent = `Giữ tập trung ${m} phút để trồng ${treeName(tree)} (${LT.forest.groveLabel(LT.forest.groveOf(m))}). Bỏ ngang thì cây chết.`;
      }
    };

    let formReady = false;
    const durRail = createDurationRail(cfg, minutes, presets, (m) => {
      minutes = m;
      lastDurByMode[mode] = m;
      startBtnText.textContent = `${cfg.ctaVerb} · ${m} phút`;
      if (mode === 'rest') updateCaption(m); else if (formReady) paintTree(); // thước gọi một lần ngay khi tạo
    });

    // Chế độ Nghỉ ngơi (Rest)
    if (mode === 'rest') {
      const restNote = h('input', { type: 'text', placeholder: 'Hoạt động nghỉ ngơi (ví dụ: uống nước, đi lại giãn cơ...)' });
      const chipRow = h('div.fc-rest-chips', REST_CHIPS.map((txt) =>
        h('button.fc-rchip', {
          type: 'button',
          onclick: () => { restNote.value = txt; },
        }, txt)));

      const startRest = () => {
        const planned = LT.clamp(Math.round(durRail.get()), cfg.min, cfg.max);
        S.setActive({
          mode: 'rest',
          start: Date.now(),
          planned,
          intent: restNote.value.trim() || 'Nghỉ ngơi tái tạo năng lượng',
          strict: false,
          leaves: 0,
          hiddenAt: null,
        });
        LT.app.render();
      };

      updateCaption(minutes);

      root.append(
        h('div.page-head', h('h1', 'Focus'), h('span.dim', 'học tập · reading · nghỉ ngơi')),
        h('div.focus-wrap',
          h('div.stack',
            h('div.panel.focus-main.mode-rest',
              modeSeg,
              h('div.fc-visual', restVisualSvg(0.25, 160)),
              caption,
              h('div.focus-form',
                durRail.el,
                h('div.field',
                  h('span.label', 'Gợi ý nghỉ ngơi nhanh'),
                  chipRow),
                h('label.field', h('span.label', 'Ghi chú nghỉ ngơi'), restNote),
                h('button.btn.fc-rest-cta.big', { type: 'button', onclick: startRest }, LT.icon('play'), startBtnText))),
            manualLog()),
          sidePanel()));
      return;
    }

    // Chế độ Học tập (Work) & Đọc tài liệu (Reading)
    const defaultBlock = params.block || (mode === 'reading' ? 'K1' : 'K2');
    const blockSel = h('select', {
      onchange: () => {
        if (!picked) { tree = LT.forest.blockTree(blockSel.value); pickStrip.select(tree); }
        paintTree();
      },
    }, st.blocks.map((b) => h('option', { value: b.id, selected: b.id === defaultBlock }, `${b.id} · ${b.name}`)));

    const topicSel = mode === 'work' ? h('select', topicOptions(params.topic || '')) : null;
    const refSel = mode === 'reading' ? h('select', referenceOptions(params.ref || '')) : null;
    const intent = h('input', {
      type: 'text',
      placeholder: mode === 'reading'
        ? 'Đọc chương / mục nào? (ví dụ: Chương 3 — 20 trang, ghi chú khái niệm chính)'
        : 'Phiên này sẽ làm gì? (ví dụ: AC Movie Festival bằng C++)',
    });
    const strict = h('input', { type: 'checkbox', checked: st.strictFocus ?? false, onchange: (e) => S.setSetting('strictFocus', e.target.checked) });
    const treeBox = h('div.fc-visual', { title: 'Chọn loài bên dưới', style: { cursor: 'pointer' }, onclick: () => pickStrip.scrollIntoView({ behavior: 'smooth', block: 'center' }) });
    const pickName = h('b');
    const pickKind = h('span.dim', { style: { fontSize: '12px' } });
    const pickStrip = LT.forest.strip(tree, (id) => { tree = id; picked = true; paintTree(); });
    const pickFull = h('details.tree-pick-box',
      h('summary', h('span.link-like', 'xem tên từng loài')),
      LT.forest.picker(tree, (id) => { tree = id; picked = true; pickStrip.select(id); paintTree(); }));
    const pickBox = h('div.field',
      h('div.row', { style: { gap: '8px', alignItems: 'baseline' } }, h('span.label', { style: { margin: 0 } }, 'Cây sẽ trồng'), pickName, pickKind),
      pickStrip, pickFull);

    // Bậc lớn theo thời lượng: bấm một mốc để đặt số phút
    const stageRow = h('div.stage-row', { role: 'group', 'aria-label': 'Mốc thời lượng và cây trồng được' });
    let painted = '';
    function paintTree() {
      const F = LT.forest; const idx = F.milestoneIndex(minutes);
      if (painted !== tree + idx) { // chỉ vẽ lại khi đổi loài hoặc qua mốc (thước kéo gọi liên tục)
        painted = tree + idx;
        treeBox.replaceChildren(F.treeSvg({ species: tree, trees: F.groveOf(minutes) }, 220));
        stageRow.replaceChildren(...F.MILESTONES.map((ms, i) => h('button.stage-item' + (i === idx ? '.on' : ''), { type: 'button', 'aria-pressed': String(i === idx),
          title: `${i ? 'Từ ' + ms.min : 'Dưới 30'} phút: ${F.groveLabel(ms.trees)}`, onclick: () => durRail.set(ms.min || 25) },
          F.miniSession({ completed: true, actual: ms.min, tree }, 34), h('span.mono', i ? `${ms.min}'` : "<30'"))));
      }
      pickName.textContent = treeName(tree);
      const info = LT.forest.TREES.find((x) => x.id === tree);
      const col = LT.forest.COLORS.find((c) => c.id === info?.color);
      pickKind.textContent = info ? `· ${info.kind === 'flower' ? 'hoa' : 'cây'} ${col ? col.name.toLowerCase() : ''}${picked ? '' : ' · mặc định của khối'}` : '';
      updateCaption(minutes);
    }
    formReady = true;
    paintTree();

    const start = () => {
      const planned = LT.clamp(Math.round(durRail.get()), cfg.min, cfg.max);
      const refId = refSel ? (refSel.value || null) : null;
      const a = {
        mode,
        start: Date.now(),
        planned,
        block: blockSel.value,
        tree,
        topic: topicSel ? (topicSel.value || null) : null,
        refId,
        intent: intent.value.trim(),
        strict: strict.checked,
        leaves: 0,
        hiddenAt: null,
      };
      S.setActive(a);
      LT.app.render();
    };

    const targetRow = mode === 'reading'
      ? h('div.grid.g2',
        h('label.field', h('span.label', 'Tài liệu đọc (Thư viện)'), refSel),
        h('label.field', h('span.label', 'Khối học'), blockSel))
      : h('div.grid.g2',
        h('label.field', h('span.label', 'Khối'), blockSel),
        h('label.field', h('span.label', 'Chủ đề'), topicSel));

    root.append(
      h('div.page-head', h('h1', 'Focus'), h('span.dim', 'học tập · reading · nghỉ ngơi')),
      h('div.focus-wrap',
        h('div.stack',
          h('div.panel.focus-main.mode-' + mode,
            modeSeg,
            mode === 'reading'
              ? h('div.fc-read-head', readingBadgeSvg(22), h('span.cyan.mono', { style: { fontSize: '12px', fontWeight: 700 } }, 'Phiên Reading · Đọc chủ động'))
              : null,
            treeBox, stageRow, caption,
            h('div.focus-form',
              durRail.el,
              targetRow,
              pickBox,
              h('label.field', h('span.label', mode === 'reading' ? 'Mục tiêu đọc (chương / trang)' : 'Ý định cho phiên'), intent),
              h('label.row', strict, h('span', `Chế độ nghiêm: rời tab quá ${STRICT_SECONDS} giây thì cây chết`)),
              h('button.btn.' + (mode === 'reading' ? 'fc-read-cta' : 'cta') + '.big', { type: 'button', onclick: start }, LT.icon('play'), startBtnText))),
          manualLog()),
        sidePanel()));
  }

  function sidePanel() {
    const A = LT.analytics;
    const today = A.lastDays(1);
    const workMin = today.filter((s) => s.mode !== 'reading').reduce((a, s) => a + (s.actual || 0), 0);
    const readMin = today.filter((s) => s.mode === 'reading').reduce((a, s) => a + (s.actual || 0), 0);
    const restMin = todayRestMinutes();
    const wk = A.metrics(A.lastDays(7));
    return h('div.panel',
      h('div.panel-head', h('h2', 'Khu rừng hôm nay'), h('a.dim', { href: '#forest' }, 'xem cả rừng')),
      LT.forest.plot(today, { min: 3, label: `Khu rừng hôm nay: ${today.length} cây` }),
      today.length ? null : h('div.dim', { style: { textAlign: 'center', marginTop: '-6px' } }, 'Chưa có cây nào hôm nay.'),
      h('hr'),
      h('div.kv',
        h('span.k', 'Học tập hôm nay'), h('span.mono.green', LT.fmtMin(workMin)),
        h('span.k', 'Reading hôm nay'), h('span.mono.cyan', LT.fmtMin(readMin)),
        h('span.k', 'Nghỉ ngơi hôm nay'), h('span.mono.amber', LT.fmtMin(restMin))),
      h('hr'),
      h('div.kv',
        h('span.k', '7 ngày'), h('span.mono', `${wk.H.toFixed(1)}h · ${wk.count} phiên`),
        h('span.k', 'Hiệu dụng'), h('span.mono', `${wk.Heff.toFixed(1)}h`),
        h('span.k', 'Hoàn thành'), h('span.mono', wk.completion != null ? LT.pct(wk.completion) : '—'),
        h('span.k', 'Tập trung TB'), h('span.mono', wk.avgFocus != null ? `${wk.avgFocus.toFixed(1)}/5` : '—')),
      h('p.faint', { style: { fontSize: '12px', marginBottom: 0 } }, 'Giờ hiệu dụng = phút × (tập trung/5). Thời gian nghỉ ngơi được theo dõi riêng.'));
  }

  function manualLog() {
    const S = LT.store; const st = S.state.settings;
    const modeSel = h('select', { 'aria-label': 'Loại phiên' },
      h('option', { value: 'work' }, 'Học tập'),
      h('option', { value: 'reading' }, 'Reading'));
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
      S.addSession({
        mode: modeSel.value,
        start: +d,
        end: +d + m * 60000,
        planned: m,
        actual: m,
        block: block.value,
        tree: LT.forest.blockTree(block.value),
        topic: topic.value || null,
        completed: true,
        focus: focus.get(),
        distractions: 0,
        leaves: 0,
        manual: true,
      });
      LT.toast(modeSel.value === 'reading' ? `Đã ghi phiên Reading — thêm ${LT.forest.groveLabel(LT.forest.groveOf(m))}` : `Đã ghi phiên học — thêm ${LT.forest.groveLabel(LT.forest.groveOf(m))}`);
      LT.app.render();
    };
    return h('details.panel',
      h('summary', { style: { cursor: 'pointer' } }, h('b', 'Ghi tay một phiên'), h('span.dim', ' — học hoặc đọc sách ngoài máy…')),
      h('div.row', { style: { marginTop: '12px' } }, modeSel, h('span.dim', 'Ngày'), date, h('span.dim', 'Giờ'), time, h('span.dim', 'Phút'), mins, block, topic),
      h('div.row', { style: { marginTop: '10px', alignItems: 'flex-end' } }, focus.el, h('span.spacer'), h('button.btn', { type: 'button', onclick: add }, LT.icon('plus'), 'Ghi phiên')));
  }

  /** 'Đang là cây thiếu niên · còn 12 phút tới cây trưởng thành' */
  function nextStageText(elapsed, planned, grove) {
    const F = LT.forest;
    const next = grove[0] === 'sprout' ? { min: Math.min(10, planned / 3), trees: ['young'] } : F.MILESTONES[F.milestoneIndex(elapsed) + 1];
    const now = 'Đang là ' + F.groveLabel(grove);
    return h('div.dim.stage-next', next && next.min <= planned ? `${now} · còn ${Math.max(1, Math.ceil(next.min - elapsed))} phút tới ${F.groveLabel(next.trees)}` : now);
  }

  function runningView(root, a) {
    const S = LT.store;
    const mode = a.mode || 'work';
    const plannedSec = a.planned * 60;
    const clock = h('div.timer', { role: 'timer', 'aria-live': 'off' });
    const visualBox = h('div.fc-visual');
    const state = h('div.focus-state');
    const progress = h('div', { style: { width: '100%', maxWidth: '360px', margin: '0 auto 16px' } });
    const topic = a.topic ? LT.progress.topicById(a.topic) : null;
    const ref = a.refId ? refById(a.refId) : null;
    const species = activeTree(a);
    let lastStep = -1;

    const finish = (completed) => {
      const now = Date.now();
      const cur = S.getActive() || a;
      S.setActive({ ...cur, endedAt: now, completed, phase: 'rate' });
      cleanup();
      if (completed) beep();
      LT.app.render();
    };

    const update = () => {
      const cur = S.getActive(); if (!cur) return;
      const el = (Date.now() - cur.start) / 1000;
      const left = plannedSec - el;
      const g = LT.clamp(el / plannedSec, 0, 1);
      clock.textContent = LT.fmtClock(left);
      const step = `${Math.round(g * 100)}|${Math.floor(el / 60)}`; // vẽ lại mỗi 1% hoặc mỗi phút
      if (step !== lastStep) {
        lastStep = step;
        const grove = mode === 'rest' ? null : LT.forest.liveGrove(el / 60, a.planned);
        if (mode === 'rest') {
          visualBox.replaceChildren(restVisualSvg(g, 190));
          progress.replaceChildren(LT.bar(g, 'amber'));
        } else {
          visualBox.replaceChildren(LT.forest.treeSvg({ species, trees: grove }, 250));
          progress.replaceChildren(LT.bar(g, mode === 'reading' ? 'cyan' : ''), nextStageText(el / 60, a.planned, grove));
        }
      }
      document.title = `${LT.fmtClock(left)} · ${MODE_META[mode]?.short || 'Focus'}`;
      if (mode === 'rest') {
        state.textContent = cur.intent || 'Nghỉ ngơi thư giãn';
      } else if (mode === 'reading') {
        state.textContent = `Reading · ${cur.block}${ref ? ' · ' + ref.title : ''}${cur.intent ? ' · ' + cur.intent : ''} · rời tab ${cur.leaves} lần`;
      } else {
        state.textContent = `${cur.block}${topic ? ' · ' + topic.title : ''}${cur.intent ? ' · ' + cur.intent : ''} · rời tab ${cur.leaves} lần`;
      }
      if (left <= 0) finish(true);
    };

    if (mode !== 'rest') {
      visHandler = () => {
        const cur = S.getActive(); if (!cur) return;
        if (document.hidden) { S.setActive({ ...cur, hiddenAt: Date.now() }); return; }
        const away = cur.hiddenAt ? (Date.now() - cur.hiddenAt) / 1000 : 0;
        const next = { ...cur, hiddenAt: null, leaves: cur.leaves + (cur.hiddenAt ? 1 : 0) };
        S.setActive(next);
        if (cur.strict && away > STRICT_SECONDS) { LT.toast(`Rời tab ${Math.round(away)} giây — cây đã chết.`); finish(false); }
      };
      document.addEventListener('visibilitychange', visHandler);
    }

    const headTitle = mode === 'rest' ? 'Đang nghỉ ngơi' : mode === 'reading' ? 'Đang đọc tài liệu' : 'Đang tập trung';
    const headMeta = mode === 'rest'
      ? h('span.amber.mono', { style: { fontSize: '12.5px' } }, `${LT.fmtMin(a.planned)} · Nghỉ ngơi`)
      : h('span.' + (mode === 'reading' ? 'cyan' : 'green') + '.mono', { style: { fontSize: '12.5px' } },
        `${LT.fmtMin(a.planned)} · ${mode === 'reading' ? 'Reading' : treeName(species)}${a.strict ? ' · chế độ nghiêm' : ''}`);

    const actionRow = mode === 'rest'
      ? h('div.row', { style: { justifyContent: 'center' } },
        h('button.btn', { type: 'button', onclick: () => finish(true) }, 'Kết thúc nghỉ sớm'))
      : h('div.row', { style: { justifyContent: 'center' } },
        LT.confirmButton('Bỏ cuộc', 'Bấm lần nữa: cây sẽ chết', () => finish(false), 'btn.danger'));

    root.append(
      h('div.page-head', h('h1', headTitle), h('span.spacer'), headMeta),
      h('div.focus-wrap',
        h('div.panel.focus-main.mode-' + mode, visualBox, clock, state, progress, actionRow),
        sidePanel()));
    update();
    tick = setInterval(update, 1000);
  }

  function rateView(root, a) {
    const S = LT.store;
    const mode = a.mode || 'work';
    const actual = Math.max(1, Math.round(((a.endedAt || Date.now()) - a.start) / 60000));
    const clampedActual = Math.min(actual, a.planned);

    // Màn kết thúc phiên Nghỉ ngơi (Rest)
    if (mode === 'rest') {
      const doneRest = (nextMode) => {
        addRestMinutes(clampedActual);
        S.setActive(null);
        uiMode = nextMode;
        LT.toast(`Đã ghi nhận ${LT.fmtMin(clampedActual)} nghỉ ngơi`);
        LT.app.render();
      };
      root.append(
        h('div.page-head', h('h1', 'Hết giờ nghỉ ngơi')),
        h('div.focus-wrap',
          h('div.panel.focus-main.mode-rest',
            h('div.fc-visual', restVisualSvg(1, 170)),
            h('p.focus-state', `Đã nghỉ ${LT.fmtMin(clampedActual)} / ${LT.fmtMin(a.planned)}${a.intent ? ' · ' + a.intent : ''}`),
            h('div.row', { style: { justifyContent: 'center', marginTop: '8px' } },
              h('button.btn.cta', { type: 'button', onclick: () => doneRest('work') }, 'Quay lại Học tập →'),
              h('button.btn.fc-read-cta', { type: 'button', onclick: () => doneRest('reading') }, 'Chuyển sang Reading →'),
              h('button.btn.ghost', { type: 'button', onclick: () => { S.setActive(null); uiMode = 'rest'; LT.app.render(); } }, 'Bỏ qua'))),
          sidePanel()));
      return;
    }

    const completed = !!a.completed;
    const ref = a.refId ? refById(a.refId) : null;
    const focus = ratingInput('Mức tập trung (1 = rất phân tâm, 5 = hoàn toàn tập trung)', completed ? 4 : 2);
    const energy = ratingInput('Năng lượng lúc kết thúc', 3);
    const distr = h('input', { type: 'number', min: 0, value: a.leaves || 0, style: { width: '72px' } });
    const result = h('input', {
      type: 'text',
      placeholder: mode === 'reading'
        ? (completed ? 'Đã đọc được gì? (ví dụ: Xong chương 3, rút ra 3 ý chính...)' : 'Vì sao dừng đọc sớm?')
        : (completed ? 'Đã làm được gì? (ví dụ: AC 2 bài, hiểu chứng minh exchange)' : 'Vì sao bỏ ngang?'),
      style: { width: '100%' },
    });

    let libStatusSel = null;
    if (mode === 'reading' && ref) {
      const curSt = S.state.library[ref.id] || 'reading';
      libStatusSel = h('select', { 'aria-label': 'Cập nhật trạng thái đọc tài liệu' },
        h('option', { value: 'reading', selected: curSt !== 'done' }, 'Đang đọc'),
        h('option', { value: 'done', selected: curSt === 'done' }, 'Đã đọc xong'));
    }

    const save = (goRest = false) => {
      const noteText = result.value.trim();
      const refPrefix = ref ? `[Reading: ${ref.title}] ` : (mode === 'reading' ? '[Reading] ' : '');
      S.addSession({
        mode,
        start: a.start,
        end: a.endedAt || Date.now(),
        planned: a.planned,
        actual: clampedActual,
        block: a.block,
        tree: activeTree(a),
        topic: a.topic,
        refId: a.refId || null,
        intent: a.intent,
        completed,
        focus: focus.get(),
        energy: energy.get(),
        distractions: Number(distr.value) || 0,
        leaves: a.leaves || 0,
        result: noteText ? refPrefix + noteText : (ref ? `Đọc: ${ref.title}` : ''),
      });
      if (libStatusSel && ref) {
        S.setLibrary(ref.id, libStatusSel.value);
      }
      S.setActive(null);
      LT.toast(completed ? `Đã lưu phiên & trồng được ${LT.forest.groveLabel(LT.forest.groveOf(clampedActual))}` : 'Đã ghi phiên bỏ ngang');
      if (goRest) {
        uiMode = 'rest';
        LT.app.go('focus', { mode: 'rest', min: 10 });
      } else {
        LT.app.render();
      }
    };

    root.append(
      h('div.page-head', h('h1', completed ? (mode === 'reading' ? 'Xong phiên Reading!' : 'Xong! Đánh giá phiên') : 'Cây đã chết')),
      h('div.focus-wrap',
        h('div.panel.focus-main',
          LT.forest.treeSvg({ species: activeTree(a), trees: LT.forest.groveOf(clampedActual), dead: !completed }, 230),
          h('p.focus-state', `${mode === 'reading' ? 'Reading · ' : ''}${LT.fmtMin(clampedActual)} / ${LT.fmtMin(a.planned)} · ${a.block}${ref ? ' · ' + ref.title : ''}${a.intent ? ' · ' + a.intent : ''}`),
          h('div.focus-form',
            h('div.grid.g2', focus.el, energy.el),
            h('label.row', h('span.dim', 'Số lần phân tâm (tự đếm, đã điền sẵn số lần rời tab)'), distr),
            libStatusSel ? h('label.row', h('span.dim', `Trạng thái "${ref.title}" trong Thư viện:`), libStatusSel) : null,
            h('label.field', h('span.label', completed ? 'Kết quả' : 'Lý do'), result),
            h('div.row',
              h('button.btn.cta', { type: 'button', onclick: () => save(false) }, 'Lưu phiên'),
              completed ? h('button.btn', { type: 'button', onclick: () => save(true) }, 'Lưu & Nghỉ 10\' →') : null,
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
      if (Date.now() - a.start >= a.planned * 60000) {
        LT.store.setActive({ ...a, endedAt: a.start + a.planned * 60000, completed: true, phase: 'rate' });
        return rateView(root, LT.store.getActive());
      }
      return runningView(root, a);
    },
    destroy: cleanup,
  };
})();
