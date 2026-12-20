/* Trang Nhóm môn học (#groups) + API nhóm môn dùng chung với Roadmap */
(function () {
  const LT = window.LT;
  const { h } = LT;

  const PHASE_RANK = { GD1: 1, GD2: 2, GD3: 3, GD4: 4, GD5: 5 };
  const GROUP_REF_KEY = { 'Thuật toán': 'algo', 'Toán': 'math', 'Lập trình': 'prog', 'System Design': 'sys', 'ML/AI': 'ml' };
  const REF_TYPE = { book: 'Sách', course: 'Khoá học', site: 'Tài liệu web', problems: 'Bộ bài', video: 'Video' };
  const LEVEL = { 1: 'L1', 2: 'L2', 3: 'L3' };

  const CORE_META = {
    'Toán': {
      id: 'core-math',
      color: 'violet',
      desc: 'Nền tảng toán rời rạc, đại số tuyến tính, giải tích, xác suất và tối ưu hóa cho thuật toán & ML.',
    },
    'Thuật toán': {
      id: 'core-algo',
      color: 'green',
      desc: 'Cấu trúc dữ liệu, giải thuật cốt lõi và thuật toán chuyên sâu cho hệ thống AI/tìm kiếm.',
    },
    'Lập trình': {
      id: 'core-prog',
      color: 'cyan',
      desc: 'Lập trình Python/C++, cấu trúc dự án, hiệu năng, đồng thời và kỹ thuật phần mềm thực chiến.',
    },
    'System Design': {
      id: 'core-sys',
      color: 'blue',
      desc: 'Thiết kế hệ thống phân tán, lưu trữ, tính nhất quán và kiến trúc hạ tầng dữ liệu / AI.',
    },
    'ML/AI': {
      id: 'core-ml',
      color: 'amber',
      desc: 'Học máy cổ điển, học sâu và ứng dụng mô hình ngôn ngữ lớn / hệ thống AI trong thực tế.',
    },
  };

  const COLORS = [
    { id: 'green', label: 'Xanh lá', css: 'var(--green)' },
    { id: 'cyan', label: 'Xanh ngọc', css: 'var(--cyan)' },
    { id: 'amber', label: 'Vàng hổ phách', css: 'var(--amber)' },
    { id: 'violet', label: 'Tím', css: 'var(--violet)' },
    { id: 'blue', label: 'Xanh lam', css: 'var(--blue)' },
    { id: 'orange', label: 'Cam', css: 'var(--orange)' },
  ];

  const TEMPLATES = [
    {
      name: 'Nền tảng AI Engineer',
      desc: 'Lộ trình trọng tâm từ Toán, Python, Thuật toán đến Học máy và Học sâu.',
      color: 'amber',
      subjectIds: ['t0', 't1', 'p1', 'algo', 'm1', 'm2'],
    },
    {
      name: 'Nền tảng Data Engineer',
      desc: 'Ưu tiên lập trình, cấu trúc dữ liệu, thiết kế hệ thống lưu trữ và phân tán.',
      color: 'cyan',
      subjectIds: ['p1', 'p2', 'algo', 's1', 's2'],
    },
    {
      name: 'Ôn phỏng vấn cốt lõi',
      desc: 'Tập trung các học phần thường gặp nhất khi phỏng vấn kỹ sư AI / phần mềm.',
      color: 'green',
      subjectIds: ['algo', 'a3', 's1', 'm1'],
    },
    {
      name: 'Toán cho Machine Learning',
      desc: 'Chuỗi học phần Toán phục vụ trực tiếp cho lý thuyết và cài đặt ML/DL.',
      color: 'violet',
      subjectIds: ['t0', 't1', 't2', 't3', 't4'],
    },
  ];

  const colorVar = (c) => COLORS.find((x) => x.id === c)?.css || 'var(--accent)';

  function rawCustomGroups() {
    const list = LT.store.state.settings.customGroups;
    return Array.isArray(list) ? list : [];
  }

  function saveCustomList(list) {
    LT.store.setSetting('customGroups', list);
  }

  function starterRefs(nodes) {
    const keys = new Set(nodes.map((n) => GROUP_REF_KEY[n.group]).filter(Boolean));
    if (!keys.size) return [];
    const codes = nodes.map((n) => n.code).filter(Boolean);
    const codeRes = codes.map((c) => new RegExp(`\\b${c.replace('+', '\\+')}`, 'i'));
    const refs = (LT.data.references || []).filter((r) => (r.subject || []).some((k) => keys.has(k)));
    return [...refs].sort((a, b) => {
      const ma = codeRes.some((re) => re.test(a.note || '')) ? 4 : 0;
      const mb = codeRes.some((re) => re.test(b.note || '')) ? 4 : 0;
      const sa = ma + (a.free ? 2 : 0) + (a.url ? 1 : 0);
      const sb = mb + (b.free ? 2 : 0) + (b.url ? 1 : 0);
      return sb - sa;
    }).slice(0, 3);
  }

  function enrichGroup(base, graph) {
    const nodes = base.subjectIds.map((id) => graph.byId[id]).filter(Boolean);
    const totalMods = nodes.length;
    const doneMods = nodes.filter((n) => n.metrics.status === 'done').length;
    const learningMods = nodes.filter((n) => n.metrics.status === 'learning').length;
    const readyMods = nodes.filter((n) => n.metrics.ready).length;
    const hours = nodes.reduce((a, n) => a + (n.metrics.hours || 0), 0);
    const frac = totalMods ? nodes.reduce((a, n) => a + (n.metrics.frac || 0), 0) / totalMods : 0;
    const nextMod = nodes.find((n) => n.metrics.status === 'learning')
      || nodes.find((n) => n.metrics.status !== 'done' && n.readyToStart)
      || nodes.find((n) => n.metrics.status !== 'done')
      || nodes[0]
      || null;
    return {
      ...base,
      nodes,
      totalMods,
      doneMods,
      learningMods,
      readyMods,
      hours,
      frac,
      nextMod,
    };
  }

  function coreGroups(graph) {
    const order = ['Toán', 'Thuật toán', 'Lập trình', 'System Design', 'ML/AI'];
    const byName = new Map();
    for (const n of graph.nodes) {
      if (!byName.has(n.group)) byName.set(n.group, []);
      byName.get(n.group).push(n);
    }
    const names = [...order.filter((k) => byName.has(k)), ...[...byName.keys()].filter((k) => !order.includes(k))];
    return names.map((name) => {
      const items = [...byName.get(name)].sort((a, b) => (PHASE_RANK[a.phase] - PHASE_RANK[b.phase]) || (a.order - b.order));
      const meta = CORE_META[name] || { id: 'core-' + name, color: 'green', desc: '' };
      return enrichGroup({
        id: meta.id,
        name,
        desc: meta.desc,
        color: meta.color,
        isCustom: false,
        subjectIds: items.map((x) => x.id),
        note: '',
      }, graph);
    });
  }

  function customGroups(graph) {
    return rawCustomGroups().map((g) => enrichGroup({
      id: g.id,
      name: g.name || 'Nhóm chưa đặt tên',
      desc: g.desc || '',
      color: g.color || 'cyan',
      isCustom: true,
      subjectIds: Array.isArray(g.subjectIds) ? g.subjectIds : [],
      note: g.note || '',
      createdAt: g.createdAt || 0,
    }, graph));
  }

  function allGroups(graph = LT.roadmapGraph.buildModuleGraph()) {
    return [...customGroups(graph), ...coreGroups(graph)];
  }

  function saveGroup(payload) {
    const list = [...rawCustomGroups()];
    const clean = {
      id: payload.id || ('grp-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5)),
      name: String(payload.name || '').trim(),
      desc: String(payload.desc || '').trim(),
      color: payload.color || 'cyan',
      subjectIds: [...new Set((payload.subjectIds || []).filter(Boolean))],
      note: String(payload.note || '').trim(),
      createdAt: payload.createdAt || Date.now(),
    };
    const idx = list.findIndex((x) => x.id === clean.id);
    if (idx >= 0) list[idx] = clean;
    else list.unshift(clean);
    saveCustomList(list);
    return clean;
  }

  function deleteGroup(id) {
    const next = rawCustomGroups().filter((x) => x.id !== id);
    saveCustomList(next);
  }

  function reorderGroupModules(id, subjectIds) {
    const list = rawCustomGroups().map((g) => (g.id === id ? { ...g, subjectIds: [...subjectIds] } : g));
    saveCustomList(list);
  }

  LT.subjectGroups = {
    coreGroups,
    customGroups,
    allGroups,
    saveGroup,
    deleteGroup,
    reorderGroupModules,
    starterRefs,
    colorVar,
    COLORS,
  };

  /* =========================================================================
   * GIAO DIỆN TRANG NHÓM MÔN HỌC (#groups)
   * ========================================================================= */
  const ui = {
    filter: 'all', // 'all' | 'core' | 'custom'
    query: '',
    selectedId: null,
    editorOpen: false,
    draft: null, // { id, name, desc, color, subjectIds, note, createdAt }
  };

  function openNewDraft(seed = null) {
    ui.editorOpen = true;
    ui.draft = {
      id: seed?.id || null,
      name: seed?.name || '',
      desc: seed?.desc || '',
      color: seed?.color || 'cyan',
      subjectIds: seed?.subjectIds ? [...seed.subjectIds] : [],
      note: seed?.note || '',
      createdAt: seed?.createdAt || null,
    };
  }

  LT.views.groups = {
    title: 'Nhóm môn học',
    render(root, params = {}) {
      const G = LT.roadmapGraph;
      const S = LT.store;
      const graph = G.buildModuleGraph();

      if (params.create) {
        openNewDraft();
      } else if (params.select) {
        ui.selectedId = params.select;
      }

      const customs = customGroups(graph);
      const cores = coreGroups(graph);
      const all = [...customs, ...cores];

      if (!ui.selectedId || !all.some((g) => g.id === ui.selectedId)) {
        ui.selectedId = all[0]?.id || null;
      }

      const q = ui.query.trim().toLowerCase();
      const visible = all.filter((g) => {
        if (ui.filter === 'core' && g.isCustom) return false;
        if (ui.filter === 'custom' && !g.isCustom) return false;
        if (!q) return true;
        if (g.name.toLowerCase().includes(q) || g.desc.toLowerCase().includes(q)) return true;
        return g.nodes.some((n) => n.name.toLowerCase().includes(q) || n.code.toLowerCase().includes(q));
      });

      const activeGroup = visible.find((g) => g.id === ui.selectedId) || visible[0] || all[0] || null;
      if (activeGroup && ui.selectedId !== activeGroup.id && visible.length) {
        ui.selectedId = activeGroup.id;
      }

      /* ---------- 1. Trình tạo / chỉnh sửa nhóm môn ---------- */
      function buildEditor() {
        if (!ui.editorOpen || !ui.draft) return null;
        const d = ui.draft;
        const isEdit = !!d.id;

        const nameIn = h('input', {
          type: 'text',
          value: d.name,
          placeholder: 'Ví dụ: Ôn phỏng vấn AI, Học kỳ 1, Toán nền tảng...',
          'aria-label': 'Tên nhóm môn học',
          oninput: (e) => { d.name = e.target.value; },
        });
        const descIn = h('input', {
          type: 'text',
          value: d.desc,
          placeholder: 'Mục tiêu ngắn gọn cho nhóm môn này',
          'aria-label': 'Mô tả nhóm môn học',
          oninput: (e) => { d.desc = e.target.value; },
        });
        const noteIn = h('input', {
          type: 'text',
          value: d.note,
          placeholder: 'Ghi chú đọc trước hoặc tiêu chí hoàn thành (không bắt buộc)',
          'aria-label': 'Ghi chú nhóm môn học',
          oninput: (e) => { d.note = e.target.value; },
        });

        const colorPicker = h('div.grp-colors', { role: 'radiogroup', 'aria-label': 'Màu nhận diện nhóm' },
          COLORS.map((c) => h('button.grp-cbtn' + (d.color === c.id ? '.on' : ''), {
            type: 'button',
            title: c.label,
            'aria-pressed': String(d.color === c.id),
            onclick: () => { d.color = c.id; LT.app.render(); },
          }, h('i', { style: { background: c.css } }), h('span', c.label))));

        const templateRow = !isEdit
          ? h('div.grp-tpls',
            h('span.label', { style: { margin: 0 } }, 'Mẫu gợi ý nhanh'),
            h('div.grp-tpl-grid', TEMPLATES.map((t) =>
              h('button.grp-tpl', {
                type: 'button',
                onclick: () => {
                  d.name = t.name;
                  d.desc = t.desc;
                  d.color = t.color;
                  d.subjectIds = [...t.subjectIds];
                  LT.app.render();
                },
              },
                h('b', t.name),
                h('span.mono', t.subjectIds.map((id) => graph.byId[id]?.code).filter(Boolean).join(' → '))))))
          : null;

        // Bộ chọn học phần gom theo 5 mảng cốt lõi
        const pickerGroups = cores.map((cg) =>
          h('div.grp-pick-sec',
            h('div.grp-pick-lbl.mono', cg.name),
            h('div.grp-pick-chips', cg.nodes.map((n) => {
              const picked = d.subjectIds.includes(n.id);
              return h('button.grp-pick-btn' + (picked ? '.on' : ''), {
                type: 'button',
                'aria-pressed': String(picked),
                title: `${n.code} · ${n.name} (${n.phase})`,
                onclick: () => {
                  if (picked) d.subjectIds = d.subjectIds.filter((x) => x !== n.id);
                  else d.subjectIds = [...d.subjectIds, n.id];
                  LT.app.render();
                },
              },
                h('span.mono.grp-pick-code', n.code),
                h('span.grp-pick-name', n.name),
                picked ? h('span.green', '✓') : h('span.faint', '+'));
            }))));

        // Thứ tự học phần đã chọn (cho phép đổi thứ tự lên/xuống)
        const selectedOrder = h('div.grp-order-box',
          h('div.row',
            h('span.label', { style: { margin: 0 } }, `Thứ tự học đã chọn (${d.subjectIds.length})`),
            h('span.spacer'),
            d.subjectIds.length
              ? h('button.btn.small.ghost', { type: 'button', onclick: () => { d.subjectIds = []; LT.app.render(); } }, 'Xoá hết')
              : null),
          d.subjectIds.length
            ? h('div.grp-order-list', d.subjectIds.map((id, idx) => {
              const n = graph.byId[id];
              if (!n) return null;
              return h('div.grp-order-row',
                h('span.mono.dim', String(idx + 1).padStart(2, '0')),
                h('span.mono.grp-order-code', n.code),
                h('span.grp-order-name', n.name),
                h('span.mono.dim', { style: { fontSize: '11px' } }, n.phase),
                h('span.spacer'),
                h('button.btn.small.ghost', {
                  type: 'button',
                  disabled: idx === 0,
                  title: 'Đưa lên trước',
                  onclick: () => {
                    const arr = [...d.subjectIds];
                    [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                    d.subjectIds = arr;
                    LT.app.render();
                  },
                }, '↑'),
                h('button.btn.small.ghost', {
                  type: 'button',
                  disabled: idx === d.subjectIds.length - 1,
                  title: 'Đưa xuống sau',
                  onclick: () => {
                    const arr = [...d.subjectIds];
                    [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
                    d.subjectIds = arr;
                    LT.app.render();
                  },
                }, '↓'),
                h('button.btn.small.ghost', {
                  type: 'button',
                  title: 'Bỏ khỏi nhóm',
                  onclick: () => { d.subjectIds = d.subjectIds.filter((x) => x !== id); LT.app.render(); },
                }, '×'));
            }))
            : h('div.dim', { style: { fontSize: '12.5px', padding: '6px 0' } }, 'Chọn ít nhất 1 học phần ở danh sách bên trên để tạo lộ trình nhóm.'));

        const submit = () => {
          if (!d.name.trim()) { LT.toast('Hãy nhập tên nhóm môn học'); nameIn.focus(); return; }
          if (!d.subjectIds.length) { LT.toast('Hãy chọn ít nhất 1 học phần cho nhóm'); return; }
          const saved = saveGroup(d);
          ui.editorOpen = false;
          ui.draft = null;
          ui.selectedId = saved.id;
          if (ui.filter === 'core') ui.filter = 'all';
          LT.toast(isEdit ? `Đã cập nhật nhóm "${saved.name}"` : `Đã tạo nhóm môn "${saved.name}"`);
          LT.app.render();
        };

        return h('section.panel.grp-editor', { 'aria-label': isEdit ? 'Chỉnh sửa nhóm môn học' : 'Tạo nhóm môn học mới' },
          h('div.panel-head',
            h('h2', isEdit ? `Chỉnh sửa nhóm: ${d.name || 'Nhóm môn'}` : 'Tạo nhóm môn học mới'),
            h('button.btn.small.ghost', { type: 'button', onclick: () => { ui.editorOpen = false; ui.draft = null; LT.app.render(); } }, 'Đóng ×')),
          templateRow,
          h('div.grp-ed-grid',
            h('div.grp-ed-col',
              h('div.field', h('span.label', 'Tên nhóm môn *'), nameIn),
              h('div.field', h('span.label', 'Mô tả / mục tiêu'), descIn),
              h('div.field', h('span.label', 'Ghi chú đọc trước'), noteIn),
              h('div.field', h('span.label', 'Màu nhận diện'), colorPicker),
              selectedOrder),
            h('div.grp-ed-col',
              h('span.label', 'Chọn học phần đưa vào nhóm (18 học phần)'),
              h('div.grp-pick-wrap', ...pickerGroups))),
          h('div.grp-ed-actions',
            h('button.btn.cta', { type: 'button', onclick: submit }, isEdit ? 'Lưu thay đổi' : 'Tạo nhóm môn học'),
            h('button.btn.ghost', { type: 'button', onclick: () => { ui.editorOpen = false; ui.draft = null; LT.app.render(); } }, 'Huỷ')));
      }

      /* ---------- 2. Danh sách nhóm (cột trái) ---------- */
      const listCards = visible.length
        ? visible.map((g) => {
          const isSel = activeGroup && g.id === activeGroup.id;
          const col = colorVar(g.color);
          return h('button.grp-card' + (isSel ? '.on' : ''), {
            type: 'button',
            'aria-pressed': String(isSel),
            onclick: () => { ui.selectedId = g.id; LT.app.render(); },
          },
            h('div.grp-card-top',
              h('span.grp-dot', { style: { background: col } }),
              h('span.grp-card-name', g.name),
              h('span.spacer'),
              h('span.mono.grp-card-pct', LT.pct(g.frac))),
            h('div.grp-card-meta.mono',
              g.isCustom ? 'Tự tạo' : 'Cốt lõi',
              ' · ',
              `${g.doneMods}/${g.totalMods} học phần`,
              g.hours ? ` · ${g.hours}h` : ''),
            h('div.bar.thin', h('span', { style: { width: `${Math.round(g.frac * 100)}%`, background: col } })),
            h('div.grp-card-codes.mono',
              g.nodes.slice(0, 6).map((n) => n.code).join(' → ') + (g.nodes.length > 6 ? ' …' : '')));
        })
        : [h('div.empty',
          ui.filter === 'custom'
            ? h('div',
              h('div', { style: { marginBottom: '10px' } }, 'Bạn chưa tạo nhóm môn học riêng nào.'),
              h('button.btn.primary.small', { type: 'button', onclick: () => { openNewDraft(); LT.app.render(); } }, '+ Tạo nhóm đầu tiên'))
            : 'Không tìm thấy nhóm môn nào khớp từ khoá.')];

      /* ---------- 3. Chi tiết nhóm đang chọn (cột phải) ---------- */
      function buildDetail(g) {
        if (!g) {
          return h('section.panel', h('div.empty', 'Chọn một nhóm môn bên trái hoặc tạo nhóm mới để bắt đầu.'));
        }
        const col = colorVar(g.color);
        const refs = starterRefs(g.nodes);

        const headActions = [
          g.nextMod ? h('a.btn.cta.small', { href: `#module-${g.nextMod.id}` }, `Học tiếp ${g.nextMod.code} →`) : null,
          g.isCustom
            ? h('button.btn.small', {
              type: 'button',
              onclick: () => { openNewDraft(g); LT.app.render(); },
            }, 'Sửa nhóm')
            : h('button.btn.small', {
              type: 'button',
              title: 'Tạo một nhóm tùy chỉnh từ danh sách học phần của nhóm này',
              onclick: () => {
                openNewDraft({
                  name: `${g.name} (tùy chỉnh)`,
                  desc: g.desc,
                  color: g.color,
                  subjectIds: g.subjectIds,
                });
                LT.app.render();
              },
            }, 'Tạo bản sao tùy chỉnh'),
          g.isCustom
            ? LT.confirmButton('Xoá', 'Bấm lần nữa để xoá', () => {
              deleteGroup(g.id);
              ui.selectedId = null;
              LT.toast(`Đã xoá nhóm "${g.name}"`);
              LT.app.render();
            }, 'btn.small.danger')
            : null,
        ].filter(Boolean);

        const modRows = g.nodes.map((n, idx) => {
          const m = n.metrics;
          const isNext = g.nextMod && g.nextMod.id === n.id;
          const firstTopic = G.recommendInModule(n.id)?.node?.topic;
          const stText = m.status === 'done' ? '✓ Xong' : m.status === 'learning' ? '◐ Đang học' : m.ready ? 'Sẵn sàng' : 'Đề cương';
          const stCls = m.status === 'done' ? 'green' : m.status === 'learning' ? 'amber' : 'dim';

          const moveBtns = g.isCustom
            ? h('div.grp-mod-move',
              h('button.btn.small.ghost', {
                type: 'button',
                disabled: idx === 0,
                title: 'Đưa lên trước',
                onclick: () => {
                  const arr = [...g.subjectIds];
                  [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                  reorderGroupModules(g.id, arr);
                  LT.app.render();
                },
              }, '↑'),
              h('button.btn.small.ghost', {
                type: 'button',
                disabled: idx === g.nodes.length - 1,
                title: 'Đưa xuống sau',
                onclick: () => {
                  const arr = [...g.subjectIds];
                  [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
                  reorderGroupModules(g.id, arr);
                  LT.app.render();
                },
              }, '↓'))
            : null;

          return h('div.grp-mod-row' + (isNext ? '.next' : ''),
            h('div.grp-mod-idx.mono', String(idx + 1).padStart(2, '0')),
            h('div.grp-mod-body',
              h('div.grp-mod-top',
                h('a.grp-mod-link', { href: `#module-${n.id}` },
                  h('span.mono.grp-mod-code', n.code),
                  h('span.grp-mod-title', n.name)),
                h('span.mono.dim', { style: { fontSize: '11.5px' } }, `${n.phase} · ${LEVEL[n.target] || 'L' + n.target}`),
                h('span.spacer'),
                isNext
                  ? h('span.mono.green', { style: { fontSize: '11.5px', fontWeight: 700 } }, '★ Đề xuất tiếp')
                  : h('span.mono.' + stCls, { style: { fontSize: '11.5px' } }, stText)),
              h('div.grp-mod-desc', n.shortDesc),
              firstTopic ? h('div.grp-mod-first', h('span.dim', 'Mở đầu: '), firstTopic.title) : null,
              h('div.grp-mod-prog',
                h('div.grp-mod-bar', LT.bar(m.frac, 'thin')),
                h('span.mono.dim', { style: { fontSize: '11.5px', whiteSpace: 'nowrap' } },
                  `${LT.pct(m.frac)} · ${m.ready ? `${m.total} chủ đề · ${m.hours}h` : `${m.total} chủ đề đề cương`}`))),
            h('div.grp-mod-act',
              moveBtns,
              firstTopic && !firstTopic.isOutline
                ? h('button.btn.small', {
                  type: 'button',
                  title: `Bắt đầu Focus: ${firstTopic.title}`,
                  onclick: () => LT.app.go('focus', { topic: firstTopic.id }),
                }, '▶ Focus')
                : null,
              h('a.btn.small.ghost', { href: `#module-${n.id}` }, 'Mở →')));
        });

        const refsBox = refs.length
          ? h('div.grp-refs-sec',
            h('div.row', { style: { marginBottom: '8px' } },
              h('span.label', { style: { margin: 0 } }, `Tài liệu đề xuất đọc trước (${refs.length})`),
              h('span.spacer'),
              h('a.rm-read-all', { href: '#library' }, 'Xem toàn bộ thư viện →')),
            h('div.rm-read-grid', refs.map((r) => {
              const st = S.state.library[r.id] || '';
              const url = LT.safeUrl(r.url);
              return h('div.rm-read-item',
                h('div.rm-read-top',
                  url
                    ? h('a.rm-read-title', { href: url, target: '_blank', rel: 'noopener' }, r.title, ' ↗')
                    : h('span.rm-read-title', r.title),
                  h('button.rm-read-st.mono' + (st ? '.' + st : ''), {
                    type: 'button',
                    onclick: () => {
                      const nextSt = st === '' ? 'reading' : st === 'reading' ? 'done' : null;
                      S.setLibrary(r.id, nextSt);
                      LT.toast(nextSt === 'reading' ? `Đang đọc: ${r.title}` : nextSt === 'done' ? `Đã đọc: ${r.title}` : 'Đã bỏ đánh dấu');
                      LT.app.render();
                    },
                  }, st === 'done' ? '✓ Đã đọc' : st === 'reading' ? '◐ Đang đọc' : '+ Lưu đọc')),
                h('div.rm-read-meta.mono',
                  `${REF_TYPE[r.type] || r.type} · ${r.author}`,
                  r.free ? h('span.green', ' · Miễn phí') : null),
                r.note ? h('div.rm-read-note', r.note) : null);
            })))
          : null;

        return h('section.panel.grp-detail',
          h('div.grp-det-head',
            h('div.grp-det-copy',
              h('div.grp-det-kicker.mono',
                h('span.grp-dot', { style: { background: col } }),
                h('span', g.isCustom ? 'Nhóm môn học tự tạo' : 'Nhóm môn học cốt lõi'),
                h('span.rm-sep', '·'),
                h('span', `${g.totalMods} học phần`)),
              h('h2.grp-det-title', g.name),
              g.desc ? h('p.grp-det-desc', g.desc) : null,
              g.note ? h('div.grp-det-note', h('span.label', { style: { margin: 0 } }, 'Ghi chú: '), g.note) : null),
            h('div.grp-det-actions', ...headActions)),
          h('div.grp-det-stats',
            h('div.grp-ds', h('span.label', 'Tiến độ nhóm'), h('b.mono', LT.pct(g.frac))),
            h('div.grp-ds', h('span.label', 'Học phần xong'), h('b.mono.green', `${g.doneMods}/${g.totalMods}`)),
            h('div.grp-ds', h('span.label', 'Đang học'), h('b.mono.amber', String(g.learningMods))),
            h('div.grp-ds', h('span.label', 'Tổng ước tính'), h('b.mono', g.hours ? `${g.hours}h` : 'Đề cương'))),
          h('div.grp-det-bar', h('div.bar', h('span', { style: { width: `${Math.round(g.frac * 100)}%`, background: col } }))),
          h('div.grp-sec-head',
            h('span.label', { style: { margin: 0 } }, 'Thứ tự học phần trong nhóm'),
            h('span.spacer'),
            h('a.rm-read-all', { href: '#roadmap' }, 'Xem sơ đồ kết nối trên Roadmap →')),
          h('div.grp-mod-list', ...modRows),
          refsBox);
      }

      /* ---------- 4. Gắn toàn trang ---------- */
      const filterSeg = h('div.seg', { role: 'tablist', 'aria-label': 'Lọc loại nhóm môn học' },
        [
          ['all', `Tất cả (${all.length})`],
          ['core', `Cốt lõi (${cores.length})`],
          ['custom', `Tự tạo (${customs.length})`],
        ].map(([k, lbl]) => h('button' + (ui.filter === k ? '.on' : ''), {
          type: 'button',
          role: 'tab',
          'aria-selected': String(ui.filter === k),
          onclick: () => { ui.filter = k; LT.app.render(); },
        }, lbl)));

      const searchIn = h('input.grp-search', {
        type: 'text',
        value: ui.query,
        placeholder: 'Tìm nhóm hoặc mã/tên học phần...',
        'aria-label': 'Tìm nhóm môn học',
        oninput: (e) => {
          ui.query = e.target.value;
          LT.app.render();
          // Giữ focus trong ô tìm kiếm sau khi vẽ lại
          const again = root.querySelector('.grp-search');
          if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
        },
      });

      const editorNode = buildEditor();
      root.append(...[
        h('div.page-head.grp-page-head',
          h('div',
            h('h1', 'Nhóm môn học'),
            h('div.st-head-meta.mono',
              h('span', `${cores.length} nhóm cốt lõi`),
              h('span.rm-sep', '·'),
              h('span', `${customs.length} nhóm tự tạo`),
              h('span.rm-sep', '·'),
              h('span', `${graph.nodes.length} học phần`))),
          h('span.spacer'),
          h('button.btn.cta', {
            type: 'button',
            onclick: () => {
              if (ui.editorOpen) { ui.editorOpen = false; ui.draft = null; }
              else openNewDraft();
              LT.app.render();
            },
          }, ui.editorOpen ? 'Đóng trình tạo' : '+ Tạo nhóm môn')),
        editorNode,
        h('div.grp-toolbar', filterSeg, h('span.spacer'), searchIn),
        h('div.grp-layout',
          h('aside.grp-list', { 'aria-label': 'Danh sách nhóm môn học' }, ...listCards),
          buildDetail(activeGroup)),
      ].filter(Boolean));
    },
  };
})();
