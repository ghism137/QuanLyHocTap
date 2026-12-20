/* Roadmap: tổng quan luồng 18 học phần (GĐ1–GĐ5) + trang học phần (sơ đồ kết nối chủ đề & danh sách theo tầng). */
(function () {
  const LT = window.LT;
  const { h, svg } = LT;
  const G = LT.roadmapGraph;

  const STATUS = { none: 'Chưa học', learning: 'Đang học', done: 'Xong', skip: 'Miễn' };
  const STATUS_GLYPH = { none: '○', learning: '◐', done: '✓', skip: '↷' };
  const LEVEL = ['L0', 'L1', 'L2', 'L3'];
  const TRACK_LABEL = { all: 'Tất cả', ai: 'AI Engineer', de: 'Data Engineer' };

  // Trạng thái giao diện cục bộ (giữ trong phiên làm việc)
  const ui = {
    overviewMode: 'flow', // 'flow' | 'list'
    career: 'all',        // 'all' | 'ai' | 'de'
    phase: 'all',         // 'all' | 'GD1'..'GD5'
    showSoft: false,      // hiện các đường bổ trợ phụ khi không di chuột
    collapsed: new Set(), // tập mã giai đoạn đang thu gọn
    selectedMod: null,    // module đang bấm chọn trên sơ đồ tổng quan

    moduleMode: 'graph',  // 'graph' | 'list'
    topicStatus: '',      // '' | 'learning' | 'none' | 'done'
    selectedTopic: {},    // subjectId -> topicId đang xem trong bảng chi tiết
  };

  let activeCleanup = [];
  function resetCleanup() {
    activeCleanup.forEach((fn) => { try { fn(); } catch { /* bỏ qua */ } });
    activeCleanup = [];
  }
  function onCleanup(fn) { activeCleanup.push(fn); }

  function mkMarker(id, color) {
    return svg('marker', {
      id,
      viewBox: '0 0 10 10',
      refX: '8.5',
      refY: '5',
      markerWidth: '6',
      markerHeight: '6',
      orient: 'auto-start-reverse',
    }, svg('path', { d: 'M 0.5 1.2 L 9 5 L 0.5 8.8 z', fill: color }));
  }

  /** Vẽ lớp đường nối SVG cong Bezier theo tọa độ DOM thực tế giữa các nút. */
  function createEdgeLayer(canvas, prefix) {
    const ns = svg('svg', { class: 'rm-edges', 'aria-hidden': 'true' },
      svg('defs',
        mkMarker(`${prefix}-m-def`, 'var(--line2)'),
        mkMarker(`${prefix}-m-soft`, 'var(--faint)'),
        mkMarker(`${prefix}-m-up`, 'var(--cyan)'),
        mkMarker(`${prefix}-m-dn`, 'var(--green)'),
        mkMarker(`${prefix}-m-par`, 'var(--violet)')));
    const pathGroup = svg('g');
    ns.append(pathGroup);
    canvas.prepend(ns);

    function draw(edges, resolveEl, mode, edgeStateFn) {
      const box = canvas.getBoundingClientRect();
      const w = Math.max(canvas.scrollWidth, Math.round(box.width));
      const hgt = Math.max(canvas.scrollHeight, Math.round(box.height));
      ns.setAttribute('width', String(w));
      ns.setAttribute('height', String(hgt));
      ns.setAttribute('viewBox', `0 0 ${w} ${hgt}`);

      const rel = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        return {
          left: r.left - box.left + canvas.scrollLeft,
          right: r.right - box.left + canvas.scrollLeft,
          top: r.top - box.top + canvas.scrollTop,
          bottom: r.bottom - box.top + canvas.scrollTop,
          cx: r.left - box.left + canvas.scrollLeft + r.width / 2,
          cy: r.top - box.top + canvas.scrollTop + r.height / 2,
          w: r.width,
          h: r.height,
        };
      };

      // Đếm số cạnh đi ra/vào từng nút để dàn lệch điểm neo cho đỡ chồng khít
      const outIdx = new Map(), inIdx = new Map();
      const outTot = new Map(), inTot = new Map();
      const visible = [];
      for (const e of edges) {
        const elA = resolveEl(e.from), elB = resolveEl(e.to);
        if (!elA || !elB || elA === elB) continue;
        const rA = rel(elA), rB = rel(elB);
        if (!rA || !rB) continue;
        const st = edgeStateFn(e);
        if (st.hidden) continue;
        visible.push({ e, rA, rB, st });
        outTot.set(e.from, (outTot.get(e.from) || 0) + 1);
        inTot.set(e.to, (inTot.get(e.to) || 0) + 1);
      }

      // Vẽ cạnh mờ trước, cạnh nổi bật vẽ sau để đè lên trên sắc nét
      visible.sort((a, b) => (a.st.priority || 0) - (b.st.priority || 0));

      const frag = document.createDocumentFragment();
      for (const { e, rA, rB, st } of visible) {
        const oi = outIdx.get(e.from) || 0; outIdx.set(e.from, oi + 1);
        const ii = inIdx.get(e.to) || 0; inIdx.set(e.to, ii + 1);
        const ot = outTot.get(e.from) || 1;
        const it = inTot.get(e.to) || 1;
        const spread = (idx, tot, span) => (tot <= 1 ? 0 : ((idx / (tot - 1)) - 0.5) * span);

        let d = '';
        if (mode === 'horizontal') {
          const sameCol = Math.abs(rA.cx - rB.cx) < Math.max(rA.w, rB.w) * 0.6;
          if (sameCol) {
            // Hai học phần cùng 1 cột giai đoạn
            const upper = rA.cy <= rB.cy;
            const gap = upper ? (rB.top - rA.bottom) : (rA.top - rB.bottom);
            if (gap > -4 && gap < 44) {
              // Liền kề nhau: nối thẳng dọc ngắn
              const x = rA.cx + spread(oi, ot, 18);
              const y1 = upper ? rA.bottom : rA.top;
              const y2 = upper ? rB.top : rB.bottom;
              d = `M ${x} ${y1} L ${x} ${y2}`;
            } else {
              // Cách nhau 1 nút trở lên: vòng nhẹ bên mép phải để không cắt ngang thẻ giữa
              const x1 = rA.right, y1 = rA.cy + spread(oi, ot, 14);
              const x2 = rB.right, y2 = rB.cy + spread(ii, it, 14);
              const bow = 22 + Math.min(24, Math.abs(y2 - y1) * 0.06);
              d = `M ${x1} ${y1} C ${x1 + bow} ${y1}, ${x2 + bow} ${y2}, ${x2} ${y2}`;
            }
          } else if (rB.left >= rA.right - 6) {
            // Chảy từ trái sang phải giữa các giai đoạn
            const x1 = rA.right;
            const y1 = rA.cy + spread(oi, ot, Math.min(28, rA.h * 0.42));
            const x2 = rB.left;
            const y2 = rB.cy + spread(ii, it, Math.min(28, rB.h * 0.42));
            const dx = Math.max(28, Math.min(96, (x2 - x1) * 0.46));
            d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
          } else {
            // Màn hình hẹp xếp dọc hoặc ngược chiều
            const x1 = rA.cx + spread(oi, ot, 24);
            const y1 = rA.bottom;
            const x2 = rB.cx + spread(ii, it, 24);
            const y2 = rB.top;
            const dy = Math.max(22, Math.abs(y2 - y1) * 0.45);
            d = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
          }
        } else {
          // Chế độ phân tầng dọc (bên trong từng Module)
          const sameRow = Math.abs(rA.cy - rB.cy) < Math.max(rA.h, rB.h) * 0.55;
          if (sameRow && rB.left >= rA.right - 4) {
            const x1 = rA.right, y1 = rA.cy + spread(oi, ot, 12);
            const x2 = rB.left, y2 = rB.cy + spread(ii, it, 12);
            const dx = Math.max(14, (x2 - x1) * 0.4);
            d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
          } else if (rB.top >= rA.bottom - 4) {
            const x1 = rA.cx + spread(oi, ot, Math.min(40, rA.w * 0.42));
            const y1 = rA.bottom;
            const x2 = rB.cx + spread(ii, it, Math.min(40, rB.w * 0.42));
            const y2 = rB.top;
            const dy = Math.max(24, Math.min(72, (y2 - y1) * 0.48));
            d = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
          } else {
            // Cùng tầng nhưng xuống dòng (trái dưới) hoặc ngược dòng
            const x1 = rA.cx + spread(oi, ot, 20);
            const y1 = rA.bottom;
            const x2 = rB.cx + spread(ii, it, 20);
            const y2 = rB.top;
            const dy = Math.max(20, Math.abs(y2 - y1) * 0.4);
            d = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
          }
        }

        const attrs = {
          d,
          class: `rm-edge ${st.cls || ''}`,
          'data-edge': e.id,
        };
        if (st.marker && e.kind !== 'parallel') attrs['marker-end'] = `url(#${prefix}-${st.marker})`;
        if (e.kind === 'parallel') {
          attrs['marker-start'] = `url(#${prefix}-${st.marker || 'm-par'})`;
          attrs['marker-end'] = `url(#${prefix}-${st.marker || 'm-par'})`;
        }
        frag.append(svg('path', attrs));
      }
      pathGroup.replaceChildren(frag);
    }

    return { svg: ns, draw };
  }

  /** Banner dẫn đường "Bắt đầu / Học tiếp từ đâu" trên đầu trang Roadmap. */
  function guideBanner(rec, onFocusModule) {
    const actions = h('div.rm-guide-actions',
      h('a.btn.cta', { href: rec.primaryHref }, rec.primaryLabel, ' →'),
      rec.secondaryAction
        ? (rec.secondaryAction.href
          ? h('a.btn', { href: rec.secondaryAction.href }, rec.secondaryAction.label)
          : h('button.btn', { type: 'button', onclick: () => LT.app.go(...rec.secondaryAction.go) }, rec.secondaryAction.label))
        : null,
      rec.moduleId
        ? h('button.btn.ghost.small', { type: 'button', onclick: () => onFocusModule(rec.moduleId) }, 'Xem vị trí trên bản đồ')
        : null);

    const starterRow = rec.steps?.length
      ? h('div.rm-starters', rec.steps.map((st, idx) =>
        h('a.rm-starter', { href: `#module-${st.id}` },
          h('div.rm-starter-head',
            h('span.mono.rm-step-num', `0${idx + 1}.`),
            h('span.mono.rm-starter-code', st.code),
            h('span.rm-starter-name', st.name),
            h('span.spacer'),
            h('span.rm-starter-type', st.ready ? 'Có bài học' : 'Đề cương')),
          h('div.rm-starter-desc', st.desc))))
      : null;

    return h('section.panel.rm-guide',
      h('div.rm-guide-main',
        h('div.rm-guide-copy',
          h('div.rm-guide-eyebrow', rec.eyebrow),
          h('h2.rm-guide-title', rec.title),
          h('p.rm-guide-reason', rec.reason)),
        actions),
      starterRow);
  }

  // =========================================================================
  // TRANG TỔNG QUAN ROADMAP (#roadmap)
  // =========================================================================
  LT.views.roadmap = {
    title: 'Roadmap',
    destroy() { resetCleanup(); },
    render(root) {
      resetCleanup();
      const P = LT.progress;
      const graph = G.buildModuleGraph();
      const tl = P.timeline();
      const totalWeeks = P.phases().reduce((a, p) => a + p.weeks, 0);
      const readyMods = graph.nodes.filter((n) => n.metrics.ready);
      const allReadyTopics = readyMods.flatMap((n) => n.metrics.topics);
      const doneReadyTopics = allReadyTopics.filter((t) => ['done', 'skip'].includes(LT.store.topic(t.id).status)).length;
      const tested = graph.nodes.filter((n) => n.metrics.lastTest).length;

      // Đồng bộ bộ lọc hướng nghề mặc định theo hồ sơ nếu chưa đổi trong phiên
      const userCareer = LT.store.state.settings.career || 'both';
      if (ui._initCareer !== true) {
        ui.career = userCareer === 'both' ? 'all' : userCareer;
        ui._initCareer = true;
      }

      // Tiêu đề + tóm tắt nhanh gọn (1 dòng metadata, không nhồi 4 hộp KPI nặng nề trên đầu sơ đồ)
      const headMeta = h('div.rm-head-meta.mono',
        `${graph.nodes.length} học phần`,
        h('span.rm-sep', '·'),
        `${readyMods.length} có nội dung chi tiết`,
        h('span.rm-sep', '·'),
        `${doneReadyTopics}/${allReadyTopics.length} chủ đề xong`,
        h('span.rm-sep', '·'),
        `${tested}/${graph.nodes.length} đã kiểm tra`,
        h('span.rm-sep', '·'),
        tl.phase ? `${tl.phase.id} (${totalWeeks} tuần)` : `${totalWeeks} tuần`);

      const guideSlot = h('div');
      const toolbarSlot = h('div');
      const stageSlot = h('div');
      const inspectorSlot = h('div');

      root.append(
        h('div.page-head.rm-page-head', h('h1', 'Roadmap'), headMeta),
        guideSlot,
        toolbarSlot,
        stageSlot,
        inspectorSlot);

      let hoveredId = null;
      let edgeLayer = null;
      let canvasEl = null;
      let nodeEls = new Map();
      let colEls = new Map();
      let resizeObs = null;

      function isModuleMatch(node) {
        if (ui.phase !== 'all' && node.phase !== ui.phase) return false;
        return true;
      }
      function isCareerOptional(node) {
        return ui.career !== 'all' && node.tracks[ui.career] === 'optional';
      }

      function focusModuleFromBanner(modId) {
        if (ui.overviewMode !== 'flow') {
          ui.overviewMode = 'flow';
          paintAll();
        }
        const mod = graph.byId[modId];
        if (mod && ui.phase !== 'all' && ui.phase !== mod.phase) {
          ui.phase = 'all';
          paintAll();
        }
        if (mod && ui.collapsed.has(mod.phase)) {
          ui.collapsed.delete(mod.phase);
          paintAll();
        }
        ui.selectedMod = modId;
        applyTrace();
        renderInspector();
        nodeEls.get(modId)?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      }

      function paintGuide() {
        const rec = G.recommendNext(ui.career);
        guideSlot.replaceChildren(guideBanner(rec, focusModuleFromBanner));
      }

      function paintToolbar() {
        const modeSeg = h('div.seg', { role: 'tablist', 'aria-label': 'Chế độ xem Roadmap' },
          [['flow', 'Sơ đồ luồng'], ['list', 'Danh sách theo nhóm']].map(([k, lbl]) =>
            h('button' + (ui.overviewMode === k ? '.on' : ''), {
              type: 'button',
              role: 'tab',
              'aria-selected': String(ui.overviewMode === k),
              onclick: () => { ui.overviewMode = k; paintToolbar(); paintStage(); renderInspector(); },
            }, lbl)));

        const careerSeg = h('div.seg', { role: 'group', 'aria-label': 'Lọc hướng nghề' },
          [['all', 'Tất cả'], ['ai', 'AI Engineer'], ['de', 'Data Engineer']].map(([k, lbl]) =>
            h('button' + (ui.career === k ? '.on' : ''), {
              type: 'button',
              onclick: () => { ui.career = k; paintGuide(); paintToolbar(); paintStage(); renderInspector(); },
            }, lbl)));

        const phaseBtns = h('div.rm-phase-filter', { role: 'group', 'aria-label': 'Lọc giai đoạn' },
          [['all', 'Mọi GĐ'], ...graph.phases.map((p) => [p.id, p.id])].map(([k, lbl]) =>
            h('button.rm-fbtn' + (ui.phase === k ? '.on' : ''), {
              type: 'button',
              onclick: () => {
                ui.phase = k;
                if (k !== 'all') ui.collapsed.delete(k);
                paintToolbar();
                paintStage();
                renderInspector();
              },
            }, lbl)));

        const softToggle = ui.overviewMode === 'flow'
          ? h('label.rm-check',
            h('input', {
              type: 'checkbox',
              checked: ui.showSoft,
              onchange: (e) => { ui.showSoft = e.target.checked; redrawEdges(); },
            }),
            h('span', 'Hiện liên kết bổ trợ'))
          : null;

        const resetBtn = (ui.phase !== 'all' || ui.career !== 'all' || ui.collapsed.size > 0 || ui.selectedMod)
          ? h('button.btn.ghost.small', {
            type: 'button',
            onclick: () => {
              ui.phase = 'all';
              ui.career = 'all';
              ui.collapsed.clear();
              ui.selectedMod = null;
              hoveredId = null;
              paintAll();
            },
          }, 'Đặt lại')
          : null;

        const legend = ui.overviewMode === 'flow'
          ? h('div.rm-legend',
            h('span.rm-leg-item', h('i.rm-leg-line.solid'), 'Tiên quyết lõi'),
            h('span.rm-leg-item', h('i.rm-leg-line.dashed'), 'Bổ trợ / song song'),
            h('span.rm-leg-item.cyan', h('i.rm-leg-line.up'), 'Cần học trước'),
            h('span.rm-leg-item.green', h('i.rm-leg-line.dn'), 'Mở khóa tiếp'),
            h('span.rm-leg-tip.dim', 'Di chuột để truy vết · Bấm để xem chi tiết · Bấm lần 2 để vào học phần'))
          : null;

        const toolbarItems = [
          h('div.rm-toolbar',
            modeSeg,
            h('div.rm-toolbar-sep'),
            careerSeg,
            h('div.rm-toolbar-sep'),
            phaseBtns,
            h('span.spacer'),
            softToggle,
            resetBtn),
          legend,
        ].filter(Boolean);
        toolbarSlot.replaceChildren(...toolbarItems);
      }

      function applyTrace() {
        if (!canvasEl) return;
        const focusId = hoveredId || ui.selectedMod;
        const trace = G.traceGraph(graph.edges, focusId);
        canvasEl.classList.toggle('tracing', !!focusId);

        for (const [id, el] of nodeEls.entries()) {
          const isFocus = id === focusId;
          const isUp = trace.upstreamNodes.has(id);
          const isDn = trace.downstreamNodes.has(id);
          const isPar = trace.parallelNodes.has(id);
          el.classList.toggle('is-focus', isFocus);
          el.classList.toggle('is-selected', id === ui.selectedMod);
          el.classList.toggle('is-up', isUp);
          el.classList.toggle('is-dn', isDn);
          el.classList.toggle('is-par', isPar);
          el.classList.toggle('is-dim', !!focusId && !isFocus && !isUp && !isDn && !isPar);

          const roleEl = el.querySelector('.rm-node-role');
          if (roleEl) {
            roleEl.textContent = isFocus ? 'Đang xem' : isUp ? '← Cần trước' : isDn ? 'Mở khóa →' : isPar ? '↔ Song song' : '';
          }
        }
        redrawEdges(trace);
      }

      function redrawEdges(traceArg) {
        if (!edgeLayer || !canvasEl) return;
        const focusId = hoveredId || ui.selectedMod;
        const trace = traceArg || G.traceGraph(graph.edges, focusId);

        const resolveEl = (id) => {
          const mod = graph.byId[id];
          if (!mod || !isModuleMatch(mod)) return null;
          if (ui.collapsed.has(mod.phase)) return colEls.get(mod.phase) || null;
          return nodeEls.get(id) || null;
        };

        edgeLayer.draw(graph.edges, resolveEl, 'horizontal', (e) => {
          const mA = graph.byId[e.from], mB = graph.byId[e.to];
          if (!mA || !mB || !isModuleMatch(mA) || !isModuleMatch(mB)) return { hidden: true };

          const optEdge = isCareerOptional(mA) || isCareerOptional(mB);
          if (focusId) {
            if (trace.upstreamEdges.has(e.id)) {
              return { cls: 'up' + (e.kind === 'soft' ? ' soft' : ''), marker: 'm-up', priority: 3 };
            }
            if (trace.downstreamEdges.has(e.id)) {
              return { cls: 'dn' + (e.kind === 'soft' ? ' soft' : ''), marker: 'm-dn', priority: 3 };
            }
            if (trace.parallelEdges.has(e.id)) {
              return { cls: 'par', marker: 'm-par', priority: 3 };
            }
            if (e.kind === 'soft' && !ui.showSoft) return { hidden: true };
            return { cls: 'dim', marker: 'm-def', priority: 0 };
          }

          if (e.kind === 'soft' && !ui.showSoft) return { hidden: true };
          if (e.kind === 'parallel') return { cls: 'par idle' + (optEdge ? ' opt' : ''), marker: 'm-par', priority: 1 };
          if (e.kind === 'soft') return { cls: 'soft idle' + (optEdge ? ' opt' : ''), marker: 'm-soft', priority: 0 };
          return { cls: 'core idle' + (optEdge ? ' opt' : ''), marker: 'm-def', priority: 1 };
        });
      }

      function renderFlowNode(n, recModId) {
        const m = n.metrics;
        const optional = isCareerOptional(n);
        const stCls = m.status; // none | learning | done
        const statusText = m.status === 'done'
          ? '✓ Xong'
          : m.status === 'learning'
            ? `◐ Đang học · ${LT.pct(m.frac)}`
            : n.readyToStart
              ? '○ Sẵn sàng'
              : `🔒 Cần ${n.missingPrereqs.map((id) => graph.byId[id]?.code).filter(Boolean).join(', ')}`;

        const cls = [
          'mod',
          'rm-node',
          stCls,
          m.ready ? 'ready' : 'outline-only',
          optional ? 'optional' : '',
          n.id === recModId ? 'recommended' : '',
          n.id === ui.selectedMod ? 'is-selected' : '',
        ].filter(Boolean).join('.');

        const el = h(`a.${cls}`, {
          href: `#module-${n.id}`,
          'data-mod': n.id,
          onmouseenter: () => { hoveredId = n.id; applyTrace(); },
          onmouseleave: () => { if (hoveredId === n.id) { hoveredId = null; applyTrace(); } },
          onfocus: () => { hoveredId = n.id; applyTrace(); },
          onblur: () => { if (hoveredId === n.id) { hoveredId = null; applyTrace(); } },
          onclick: (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            // Bấm lần 1: chọn để truy vết & xem tóm tắt nhanh; bấm lần 2: vào thẳng trang module
            if (ui.selectedMod !== n.id) {
              e.preventDefault();
              ui.selectedMod = n.id;
              applyTrace();
              renderInspector();
            }
          },
          ondblclick: () => { location.hash = `module-${n.id}`; },
        },
          h('div.rm-node-top',
            h('span.code', n.code),
            h('span.rm-node-group', n.group),
            h('span.spacer'),
            h('span.rm-node-role.mono', '')),
          h('div.rm-node-name', n.name),
          h('div.rm-node-meta.mono',
            h('span.rm-node-st.' + (m.status === 'done' ? 'green' : m.status === 'learning' ? 'amber' : n.readyToStart ? 'text' : 'dim'), statusText),
            h('span.spacer'),
            h('span.dim', m.ready ? `${m.total} bài · ${m.hours}h` : `${m.total} đề cương`)),
          m.frac > 0 ? LT.bar(m.frac, m.status === 'learning' ? 'amber.thin' : 'thin') : null);

        nodeEls.set(n.id, el);
        return el;
      }

      function renderInspector() {
        if (ui.overviewMode !== 'flow') { inspectorSlot.replaceChildren(); return; }
        const n = ui.selectedMod ? graph.byId[ui.selectedMod] : null;
        if (!n) {
          inspectorSlot.replaceChildren();
          return;
        }
        const m = n.metrics;
        const trace = G.traceGraph(graph.edges, n.id);
        const directIn = graph.edges.filter((e) => e.kind !== 'parallel' && e.to === n.id).map((e) => ({ id: e.from, kind: e.kind }));
        const directOut = graph.edges.filter((e) => e.kind !== 'parallel' && e.from === n.id).map((e) => ({ id: e.to, kind: e.kind }));
        const parallels = graph.edges.filter((e) => e.kind === 'parallel' && (e.from === n.id || e.to === n.id)).map((e) => (e.from === n.id ? e.to : e.from));

        const jumpChip = (id, kind) => {
          const other = graph.byId[id];
          if (!other) return null;
          const done = other.metrics.status === 'done' || other.metrics.frac >= 0.6;
          return h('button.rm-link-btn' + (done ? '.done' : '') + (kind === 'soft' ? '.soft' : ''), {
            type: 'button',
            title: `${other.code} · ${other.name}${kind === 'soft' ? ' (bổ trợ)' : ''}`,
            onclick: () => focusModuleFromBanner(id),
          },
            h('span.mono', other.code),
            h('span', other.name),
            done ? h('span.green', '✓') : null);
        };

        inspectorSlot.replaceChildren(
          h('section.panel.rm-inspector', { 'aria-label': 'Chi tiết học phần đang chọn' },
            h('div.rm-insp-head',
              h('div',
                h('div.rm-insp-kicker.mono',
                  `${n.code} · ${n.phase} · ${n.group} · Mục tiêu ${LEVEL[n.target] || 'L' + n.target}`,
                  m.lastTest ? ` · Kiểm tra c = ${m.lastTest.c}` : '',
                  ` · ${m.ready ? 'Nội dung đầy đủ' : 'Roadmap đề cương'}`),
                h('h3.rm-insp-title', n.name),
                h('p.rm-insp-desc', n.shortDesc)),
              h('div.rm-insp-actions',
                h('a.btn.cta', { href: `#module-${n.id}` }, `Vào học phần ${n.code} →`),
                h('button.btn.ghost.small', {
                  type: 'button',
                  onclick: () => { ui.selectedMod = null; applyTrace(); renderInspector(); },
                }, 'Đóng (Esc)'))),
            h('div.rm-insp-grid',
              h('div.rm-insp-col',
                h('div.label', `Cần học trước (${directIn.length})`),
                directIn.length
                  ? h('div.rm-link-list', directIn.map((x) => jumpChip(x.id, x.kind)))
                  : h('div.dim', 'Không có tiên quyết — bắt đầu được ngay từ đầu.')),
              h('div.rm-insp-col',
                h('div.label', `Mở khóa tiếp theo (${directOut.length}${parallels.length ? ' + song song' : ''})`),
                (directOut.length || parallels.length)
                  ? h('div.rm-link-list',
                    directOut.map((x) => jumpChip(x.id, x.kind)),
                    parallels.map((pid) => jumpChip(pid, 'soft')))
                  : h('div.dim', 'Học phần đích ở chặng cuối lộ trình.')),
              h('div.rm-insp-col.rm-insp-prog',
                h('div.label', 'Tiến độ học phần'),
                h('div.row',
                  h('span.stat', LT.pct(m.frac)),
                  h('span.dim.mono', `${m.done}/${m.total} xong${m.learning ? ` · ${m.learning} đang học` : ''}`)),
                LT.bar(m.frac, m.status === 'learning' ? 'amber' : ''),
                h('div.dim', { style: { fontSize: '12px', marginTop: '6px' } },
                  `Chuỗi liên quan: ${trace.upstreamNodes.size} nền tảng ← ${n.code} → ${trace.downstreamNodes.size} mở khóa`)))));
      }

      function paintFlowView() {
        if (resizeObs) { resizeObs.disconnect(); resizeObs = null; }
        nodeEls = new Map();
        colEls = new Map();
        const rec = G.recommendNext(ui.career);
        const visiblePhases = graph.phases.filter((p) => ui.phase === 'all' || p.id === ui.phase);

        const cols = visiblePhases.map((p) => {
          const mods = graph.nodes.filter((n) => n.phase === p.id).sort((a, b) => a.order - b.order);
          const collapsed = ui.collapsed.has(p.id) && ui.phase === 'all';
          const isCur = tl.phase?.id === p.id;
          const doneMods = mods.filter((x) => x.metrics.status === 'done').length;
          const avgFrac = mods.length ? mods.reduce((a, x) => a + x.metrics.frac, 0) / mods.length : 0;

          const col = h('div.rm-col' + (collapsed ? '.collapsed' : '') + (isCur ? '.current' : ''),
            { 'data-phase-col': p.id },
            collapsed
              ? h('button.rm-col-strip', {
                type: 'button',
                title: `Mở rộng ${p.id}: ${p.name}`,
                onclick: () => { ui.collapsed.delete(p.id); paintToolbar(); paintStage(); },
              },
                h('span.mono.rm-col-id', p.id),
                h('span.rm-col-vname', p.name),
                h('span.mono.dim', `${doneMods}/${mods.length}`),
                h('span.rm-col-exp', '+'))
              : [
                h('div.rm-col-head',
                  h('div.rm-col-title-row',
                    h('span.mono.rm-col-id', p.id),
                    isCur ? h('span.rm-cur-mark.mono', 'Hiện tại') : null,
                    h('span.spacer'),
                    h('span.mono.dim', `${p.weeks}t`),
                    ui.phase === 'all'
                      ? h('button.rm-col-btn', {
                        type: 'button',
                        title: `Thu gọn ${p.id}`,
                        'aria-label': `Thu gọn ${p.id}`,
                        onclick: () => { ui.collapsed.add(p.id); paintToolbar(); paintStage(); },
                      }, '−')
                      : null),
                  h('div.rm-col-name', p.name),
                  h('div.rm-col-bar', LT.bar(avgFrac, 'thin'))),
                h('div.rm-col-body', mods.map((n) => renderFlowNode(n, rec.moduleId))),
              ]);

          colEls.set(p.id, col);
          return col;
        });

        canvasEl = h('div.rm-canvas', {
          onclick: (e) => {
            if (!e.target.closest('.rm-node')) {
              if (ui.selectedMod) { ui.selectedMod = null; applyTrace(); renderInspector(); }
            }
          },
        }, h('div.rm-flow-grid' + (visiblePhases.length === 1 ? '.single' : ''), cols));

        edgeLayer = createEdgeLayer(canvasEl, 'ov');
        const wrap = h('div.rm-canvas-wrap', canvasEl);
        stageSlot.replaceChildren(wrap);

        // Tính và vẽ đường nối sau khi DOM có kích thước thực
        const scheduleDraw = () => requestAnimationFrame(() => applyTrace());
        scheduleDraw();

        if (typeof ResizeObserver !== 'undefined') {
          resizeObs = new ResizeObserver(() => redrawEdges());
          resizeObs.observe(canvasEl);
          onCleanup(() => { if (resizeObs) resizeObs.disconnect(); });
        }
        const onWinResize = LT.debounce(() => redrawEdges(), 80);
        window.addEventListener('resize', onWinResize);
        onCleanup(() => window.removeEventListener('resize', onWinResize));
      }

      const GROUP_REF_KEY = { 'Thuật toán': 'algo', 'Toán': 'math', 'Lập trình': 'prog', 'System Design': 'sys', 'ML/AI': 'ml' };
      const REF_TYPE = { book: 'Sách', course: 'Khoá học', site: 'Tài liệu web', problems: 'Bộ bài', video: 'Video' };
      const PHASE_RANK = { GD1: 1, GD2: 2, GD3: 3, GD4: 4, GD5: 5 };

      /** Chọn tối đa 3 tài liệu nên đọc trước cho một nhóm môn (ưu tiên khớp môn gợi ý + miễn phí). */
      function groupStarterRefs(groupName, focusCode) {
        const key = GROUP_REF_KEY[groupName];
        if (!key) return [];
        const refs = (LT.data.references || []).filter((r) => (r.subject || []).includes(key));
        const codeRe = focusCode ? new RegExp(`\\b${focusCode.replace('+', '\\+')}`, 'i') : null;
        return [...refs].sort((a, b) => {
          const sa = (codeRe && codeRe.test(a.note || '') ? 4 : 0) + (a.free ? 2 : 0) + (a.url ? 1 : 0);
          const sb = (codeRe && codeRe.test(b.note || '') ? 4 : 0) + (b.free ? 2 : 0) + (b.url ? 1 : 0);
          return sb - sa;
        }).slice(0, 3);
      }

      function paintListView() {
        canvasEl = null;
        edgeLayer = null;
        const S = LT.store;
        const filtered = graph.nodes.filter((n) => {
          if (ui.phase !== 'all' && n.phase !== ui.phase) return false;
          if (ui.career !== 'all' && n.tracks[ui.career] === 'optional') return false;
          return true;
        });
        if (!filtered.length) {
          stageSlot.replaceChildren(h('div.empty', 'Không có học phần nào khớp bộ lọc hiện tại. ',
            h('button.btn.small', { type: 'button', onclick: () => { ui.phase = 'all'; ui.career = 'all'; paintAll(); } }, 'Đặt lại bộ lọc')));
          return;
        }
        const filteredIds = new Set(filtered.map((n) => n.id));
        const customList = LT.subjectGroups ? LT.subjectGroups.customGroups(graph)
          .map((cg) => ({
            id: cg.id,
            name: cg.name,
            isCustom: true,
            color: cg.color,
            items: cg.nodes.filter((n) => filteredIds.has(n.id)),
          }))
          .filter((cg) => cg.items.length > 0) : [];

        const coreList = [];
        for (const n of filtered) {
          let g = coreList.find((x) => x.name === n.group);
          if (!g) coreList.push(g = { name: n.group, isCustom: false, items: [] });
          g.items.push(n);
        }
        // Sắp xếp học phần trong mỗi nhóm cốt lõi theo đúng thứ tự học (GĐ1 → GĐ5, rồi thứ tự phụ thuộc)
        for (const g of coreList) {
          g.items.sort((a, b) => (PHASE_RANK[a.phase] - PHASE_RANK[b.phase]) || (a.order - b.order));
        }
        const groups = [...customList, ...coreList];

        const manageBar = h('div.rm-groups-bar',
          h('span.dim', { style: { fontSize: '12.5px' } },
            customList.length
              ? `Đang hiển thị ${customList.length} nhóm tự tạo và ${coreList.length} nhóm cốt lõi.`
              : 'Bạn có thể tạo nhóm môn học riêng theo mục tiêu cá nhân (ví dụ: Ôn phỏng vấn, Học kỳ 1...).'),
          h('span.spacer'),
          h('button.btn.small', { type: 'button', onclick: () => LT.app.go('groups', { create: true }) }, '+ Tạo nhóm môn'),
          h('a.btn.small.ghost', { href: '#groups' }, 'Quản lý nhóm môn →'));

        stageSlot.replaceChildren(manageBar, ...groups.map((g) => {
          const doneCount = g.items.filter((x) => x.metrics.status === 'done').length;
          // Chọn học phần nên đọc/học trước trong nhóm: đang học dở → sẵn sàng chưa xong → chưa xong đầu tiên
          const nextMod = g.items.find((x) => x.metrics.status === 'learning')
            || g.items.find((x) => x.metrics.status !== 'done' && x.readyToStart)
            || g.items.find((x) => x.metrics.status !== 'done')
            || null;
          const refs = g.isCustom && LT.subjectGroups
            ? LT.subjectGroups.starterRefs(g.items)
            : groupStarterRefs(g.name, nextMod?.code || g.items[0]?.code);

          // Chuỗi thứ tự học đề xuất trong nhóm (bấm để nhảy thẳng vào học phần)
          const trail = h('div.rm-group-trail',
            h('span.rm-trail-lbl.mono', 'Thứ tự học:'),
            ...g.items.flatMap((n, idx) => {
              const isNext = nextMod && nextMod.id === n.id;
              const isDone = n.metrics.status === 'done';
              const step = h('a.rm-trail-step' + (isNext ? '.next' : '') + (isDone ? '.done' : ''), {
                href: `#module-${n.id}`,
                title: `${n.code} · ${n.name} (${n.phase})`,
              },
                h('span.mono', `${String(idx + 1).padStart(2, '0')}. ${n.code}`),
                isDone ? h('span.green', '✓') : isNext ? h('span.rm-trail-now', 'Đọc trước') : null);
              return idx > 0 ? [h('span.rm-trail-arr', '→'), step] : [step];
            }));

          // Dải đề xuất tài liệu đọc trước cho nhóm
          const readingBox = refs.length
            ? h('div.rm-read-box',
              h('div.rm-read-head',
                h('span.label', { style: { margin: 0 } }, `Đề xuất đọc trước · ${g.name}`),
                h('span.spacer'),
                h('a.rm-read-all', { href: '#library' }, 'Xem toàn bộ thư viện →')),
              h('div.rm-read-grid', refs.map((r) => {
                const st = S.state.library[r.id] || '';
                const url = LT.safeUrl(r.url);
                const cycleBtn = h('button.rm-read-st.mono' + (st ? '.' + st : ''), {
                  type: 'button',
                  title: 'Đổi trạng thái đọc trong Thư viện',
                  onclick: () => {
                    const nextSt = st === '' ? 'reading' : st === 'reading' ? 'done' : null;
                    S.setLibrary(r.id, nextSt);
                    paintListView();
                    LT.toast(nextSt === 'reading' ? `Đã đánh dấu đang đọc: ${r.title}` : nextSt === 'done' ? `Đã hoàn thành: ${r.title}` : 'Đã bỏ đánh dấu');
                  },
                }, st === 'done' ? '✓ Đã đọc' : st === 'reading' ? '◐ Đang đọc' : '+ Lưu đọc');
                return h('div.rm-read-item',
                  h('div.rm-read-top',
                    url
                      ? h('a.rm-read-title', { href: url, target: '_blank', rel: 'noopener' }, r.title, ' ↗')
                      : h('span.rm-read-title', r.title),
                    cycleBtn),
                  h('div.rm-read-meta.mono',
                    `${REF_TYPE[r.type] || r.type} · ${r.author}`,
                    r.free ? h('span.green', ' · Miễn phí') : null),
                  r.note ? h('div.rm-read-note', r.note) : null);
              })))
            : null;

          return h('section.mod-group.rm-group-sec',
            h('div.mod-group-head',
              h('h2', g.name),
              h('span.dim.mono', `${doneCount}/${g.items.length} học phần xong`),
              h('span.spacer'),
              nextMod ? h('a.rm-group-cta.mono', { href: `#module-${nextMod.id}` }, `Bắt đầu với ${nextMod.code} →`) : null),
            trail,
            readingBox,
            h('div.mods', g.items.map((n, idx) => {
              const m = n.metrics;
              const isNext = nextMod && nextMod.id === n.id;
              const prereqCodes = n.prereqs.map((id) => graph.byId[id]?.code).filter(Boolean);
              const nextCodes = graph.edges.filter((e) => e.kind === 'core' && e.from === n.id).map((e) => graph.byId[e.to]?.code).filter(Boolean);
              const firstTopic = G.recommendInModule(n.id)?.node?.topic;
              return h('a.mod' + (m.ready ? '' : '.outline-card') + (isNext ? '.rm-mod-rec' : ''), { href: `#module-${n.id}` },
                h('div.row',
                  h('span.mono.dim', { style: { fontSize: '11px' } }, String(idx + 1).padStart(2, '0')),
                  h('span.code', n.code),
                  h('span.mono.dim', { style: { fontSize: '11.5px' } }, n.phase),
                  h('span.spacer'),
                  isNext
                    ? h('span.mono.green', { style: { fontSize: '11.5px', fontWeight: 700 } }, '★ Đề xuất đọc trước')
                    : h('span.mono', { style: { fontSize: '11.5px' }, class: m.status === 'done' ? 'green' : m.status === 'learning' ? 'amber' : 'dim' },
                      m.status === 'done' ? '✓ Xong' : m.status === 'learning' ? '◐ Đang học' : m.ready ? 'Có nội dung' : 'Đề cương')),
                h('div.name', n.name),
                h('div.dim', { style: { fontSize: '12.5px' } }, n.shortDesc),
                firstTopic ? h('div.rm-mod-first', h('span.dim', 'Mở đầu: '), firstTopic.title) : null,
                h('div',
                  h('div.row', { style: { fontSize: '12px' } },
                    h('span.dim', m.ready ? `${m.total} chủ đề · ${m.hours}h` : `${m.total} chủ đề đề cương`),
                    h('span.spacer'),
                    h('span.mono', LT.pct(m.frac))),
                  LT.bar(m.frac, 'thin')),
                h('div.meta.mono',
                  `Mục tiêu ${LEVEL[n.target] || 'L' + n.target}`,
                  prereqCodes.length ? ` · Cần: ${prereqCodes.join(', ')}` : ' · Bắt đầu ngay',
                  nextCodes.length ? ` · Mở: ${nextCodes.slice(0, 3).join(', ')}` : ''));
            })));
        }));
      }

      function paintStage() {
        if (ui.overviewMode === 'flow') paintFlowView();
        else paintListView();
      }

      function paintAll() {
        paintGuide();
        paintToolbar();
        paintStage();
        renderInspector();
      }

      const onKey = (e) => {
        if (e.key === 'Escape' && ui.selectedMod) {
          ui.selectedMod = null;
          applyTrace();
          renderInspector();
        }
      };
      document.addEventListener('keydown', onKey);
      onCleanup(() => document.removeEventListener('keydown', onKey));

      paintAll();
    },
  };

  // =========================================================================
  // TRANG CHI TIẾT MODULE (#module-<id>)
  // =========================================================================
  function topicCard(t) {
    const P = LT.progress, S = LT.store;
    const st = S.topic(t.id).status || 'none';
    const unlocked = P.isUnlocked(t);
    const pr = P.topicProgress(t);
    const missing = (t.prereq || []).filter((p) => !['done', 'skip'].includes(S.topic(p).status)).map((p) => P.topicById(p)?.title || p);
    const locked = !unlocked && st === 'none';
    return h('a.card.' + st + (locked ? '.locked' : ''), {
      href: `#topic-${t.id}`,
      title: missing.length ? 'Cần học trước: ' + missing.join(', ') : '',
    },
      h('div.t', t.title),
      h('div.en', t.title_en),
      locked ? h('div.lock', LT.icon('lock', 'sm'), ' cần: ', missing.join(', ')) : null,
      h('div.meta',
        h('span.mono.st-' + st, `${STATUS_GLYPH[st]} ${STATUS[st]}`),
        h('span.stars', { title: `Độ khó ${t.stars}/5` }, LT.stars(t.stars)),
        h('span.spacer'),
        h('span.mono', `${t.hours}h · ${t.problems.length} bài`)),
      LT.bar(pr, st === 'learning' ? 'amber.thin' : 'thin'));
  }

  function outlineItem(t, idx, sid, byId, onStatus) {
    const S = LT.store;
    const cur = () => S.topic(t.id).status || 'none';
    const statusSpan = h('span.mono.st-' + cur(), `${STATUS_GLYPH[cur()]} ${STATUS[cur()]}`);
    const btns = h('div.seg', Object.entries(STATUS).map(([k, l]) =>
      h('button' + (cur() === k ? '.on' : ''), {
        type: 'button',
        onclick: () => {
          S.setTopicStatus(t.id, k);
          statusSpan.className = 'mono st-' + k;
          statusSpan.textContent = `${STATUS_GLYPH[k]} ${STATUS[k]}`;
          [...btns.children].forEach((b, i) => b.classList.toggle('on', Object.keys(STATUS)[i] === k));
          onStatus && onStatus();
        },
      }, l)));
    const pre = (t.prereq || []).map((p) => {
      const [code, pid] = p.includes('·') ? p.split('·') : [null, p];
      const other = code ? LT.data.subjects.find((s) => s.code === code) : null;
      const title = byId[pid]?.title || pid;
      return other ? h('a.tag', { href: `#module-${other.id}`, title: pid }, `${code} · ${title}`) : h('span.tag', { title: pid }, title);
    });
    const row = (label, ...v) => h('div.ol-row', h('span.label', label), h('div', ...v));
    // Checkpoint Làm/Hiểu và ghi chú nằm ở trang chủ đề (#topic-<id>), dùng chung khoá với bản chi tiết sau này
    const lt = LT.progress.topicById(t.id);
    const cps = lt?.checkpoints || [];
    const cpDone = cps.filter((c) => S.checkpoint(t.id, c.id).done).length;
    const hasNote = !!S.note(t.id);
    return h('details.outline', { id: `ol-${sid}-${t.id}` },
      h('summary',
        h('span.mono.dim', String(idx)),
        h('span.t', t.title),
        h('span.spacer'),
        cpDone ? h('span.mono.st-done', { title: 'Checkpoint đã tick' }, `✓${cpDone}/${cps.length}`) : null,
        hasNote ? h('span.faint', { title: 'Có ghi chú' }, '✎') : null,
        statusSpan,
        h('span.stars', { title: `Độ khó ${t.stars}/5` }, LT.stars(t.stars)),
        h('code.dim', t.id)),
      h('div.ol-body',
        row('Trạng thái', btns),
        row('Theo dõi', h('a', { href: `#topic-${t.id}` }, 'Mở trang chủ đề'), h('span.dim', ' · checkpoint Làm/Hiểu, ghi chú, Focus, Hỏi Claude')),
        t.src ? row('Nguồn', t.src) : null,
        row('Tiên quyết', pre.length ? pre : h('span.dim', 'không')),
        t.languages?.length ? row('Ngôn ngữ', t.languages.map((l) => LT.LANGS[l] || l).join(', ')) : null,
        t.practice ? row('Làm', LT.mdEl(t.practice)) : null,
        t.understand ? row('Hiểu', LT.mdEl(t.understand)) : null));
  }

  LT.views.module = {
    title: 'Module',
    destroy() { resetCleanup(); },
    render(root, params) {
      resetCleanup();
      const P = LT.progress, S = LT.store;
      const id = params.id || 'algo';
      const subject = LT.data.subjects.find((s) => s.id === id);
      const content = LT.data.content[id];
      const modGraph = G.buildModuleGraph();
      const modMeta = modGraph.byId[id];

      const crumbs = h('div.crumbs',
        h('a', { href: '#roadmap' }, 'Roadmap'),
        h('span.sep', '/'),
        modMeta ? h('span.mono.dim', modMeta.phase) : null,
        modMeta ? h('span.sep', '/') : null,
        h('span', subject ? `${subject.code} · ${subject.name}` : id));

      if (!content) {
        root.append(crumbs, h('div.empty', 'Module này chưa có nội dung chi tiết.'));
        return;
      }
      this.title = subject?.name || content.title;

      // Bản đồ tên toàn cục cho tiên quyết khác môn
      const byIdGlobal = {};
      for (const c of Object.values(LT.data.content)) {
        for (const t of [...(c.topics || []), ...G.outlineTopics(c)]) byIdGlobal[t.id] = byIdGlobal[t.id] || t;
      }

      const heroStatsSlot = h('div');
      const nextStripSlot = h('div');
      const toolbarSlot = h('div');
      const bodySlot = h('div');

      // Mối nối liên học phần ngay dưới tiêu đề để người mới thấy ngữ cảnh của môn này
      const modPrereqs = (modMeta?.prereqs || []).map((pid) => modGraph.byId[pid]).filter(Boolean);
      const modUnlocks = modGraph.edges.filter((e) => e.kind === 'core' && e.from === id).map((e) => modGraph.byId[e.to]).filter(Boolean);
      const contextBar = (modPrereqs.length || modUnlocks.length)
        ? h('div.rm-mod-context',
          modPrereqs.length ? [
            h('span.dim', 'Nền tảng trước: '),
            ...modPrereqs.map((x) => h('a.rm-ctx-link', { href: `#module-${x.id}` }, `${x.code} · ${x.name}`)),
          ] : h('span.dim', 'Học phần khởi đầu (không yêu cầu tiên quyết khác môn)'),
          modUnlocks.length ? [
            h('span.rm-sep', '→'),
            h('span.dim', 'Mở khóa: '),
            ...modUnlocks.map((x) => h('a.rm-ctx-link.dn', { href: `#module-${x.id}` }, `${x.code} · ${x.name}`)),
          ] : null)
        : null;

      root.append(
        crumbs,
        h('div.page-head',
          h('h1', content.title),
          h('span.dim', content.title_en),
          subject ? h('span.mono.dim', { style: { fontSize: '12px' } }, `· Mục tiêu ${LEVEL[subject.target] || 'L' + subject.target}`) : null),
        contextBar,
        h('div.panel',
          h('div.mod-hero',
            h('div', LT.mdEl(content.summary)),
            heroStatsSlot),
          nextStripSlot),
        toolbarSlot,
        bodySlot);

      let topicGraph = G.buildModuleTopicGraph(id);
      let hoveredTopic = null;
      let topicCanvas = null;
      let topicEdges = null;
      let topicElMap = new Map();
      let topicResizeObs = null;

      function refreshGraphData() {
        topicGraph = G.buildModuleTopicGraph(id);
        if (!ui.selectedTopic[id] || !topicGraph.byId[ui.selectedTopic[id]]) {
          const rec = G.recommendInModule(id);
          ui.selectedTopic[id] = rec?.node?.id || topicGraph.nodes[0]?.id || null;
        }
      }

      const mstat = (l, v, cls = '') => h('div', h('div.label', l), h('div.mono' + (cls ? '.' + cls : ''), { style: { fontSize: '15px', fontWeight: 700 } }, v));

      function paintHeroStats() {
        const m = G.moduleMetrics(id);
        const pace = P.pace(id);
        const outlineOnly = !m.ready && m.hasOutline;
        if (outlineOnly) {
          heroStatsSlot.replaceChildren(
            h('div.row', h('span.label', { style: { margin: 0 } }, 'Roadmap dạng đề cương'), h('span.spacer'), h('span.mono.dim', { style: { fontSize: '12px' } }, LT.pct(m.frac))),
            h('div', { style: { margin: '6px 0 12px' } }, LT.bar(m.frac, 'thin')),
            h('div.mod-stats',
              mstat('Chủ đề', `${m.total}`),
              mstat('Tầng', `${content.tiers.length}`),
              mstat('Đang học', `${m.learning}`, 'st-learning'),
              mstat('Xong / miễn', `${m.counts.done} / ${m.counts.skip}`, 'st-done')));
        } else {
          heroStatsSlot.replaceChildren(
            h('div.row', h('span.label', { style: { margin: 0 } }, 'Tiến độ P'), h('span.spacer'), h('span.stat', LT.pct(m.frac))),
            h('div', { style: { margin: '6px 0 12px' } }, LT.bar(m.frac)),
            h('div.mod-stats',
              mstat('Chủ đề', `${m.topics.length}`),
              mstat('Giờ ước tính', `${m.hours}h`),
              mstat('Đang học', `${m.counts.learning}`, 'st-learning'),
              mstat('Xong / miễn', `${m.counts.done} / ${m.counts.skip}`, 'st-done'),
              mstat('Kỳ vọng E', LT.pct(pace.E)),
              mstat('Nhịp (rho)', pace.rho == null ? '—' : pace.rho.toFixed(2))));
        }

        // Thanh gợi ý bước tiếp theo trong học phần
        const rec = G.recommendInModule(id);
        if (rec?.node) {
          const t = rec.node.topic;
          nextStripSlot.replaceChildren(
            h('div.rm-mod-next',
              h('span.mono.rm-mod-next-kicker', rec.label),
              h('strong.rm-mod-next-title', t.title),
              h('span.dim.mono', { style: { fontSize: '12px' } }, `${rec.node.tierRank}${t.hours ? ` · ${t.hours}h` : ''}`),
              h('span.spacer'),
              !t.isOutline
                ? h('a.btn.primary.small', { href: `#topic-${t.id}` }, 'Mở bài học →')
                : h('button.btn.primary.small', {
                  type: 'button',
                  onclick: () => {
                    ui.selectedTopic[id] = t.id;
                    if (ui.moduleMode === 'graph') {
                      applyTopicTrace();
                      paintTopicInspector();
                      topicElMap.get(t.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    } else {
                      openOutlineInList(t.id);
                    }
                  },
                }, 'Xem chủ đề')));
        } else {
          nextStripSlot.replaceChildren();
        }
      }

      function openOutlineInList(tid) {
        ui.moduleMode = 'list';
        ui.topicStatus = '';
        paintToolbar();
        paintBody();
        const el = root.querySelector(`#ol-${id}-${CSS.escape(tid)}`);
        if (el) {
          el.open = true;
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }

      function paintToolbar() {
        const modeSeg = h('div.seg', { role: 'tablist', 'aria-label': 'Chế độ xem học phần' },
          [['graph', 'Sơ đồ kết nối'], ['list', 'Danh sách theo tầng']].map(([k, l]) =>
            h('button' + (ui.moduleMode === k ? '.on' : ''), {
              type: 'button',
              role: 'tab',
              'aria-selected': String(ui.moduleMode === k),
              onclick: () => { ui.moduleMode = k; paintToolbar(); paintBody(); },
            }, l)));

        const statusSeg = h('div.seg', { role: 'group', 'aria-label': 'Lọc trạng thái chủ đề' },
          [['', 'Tất cả'], ['learning', 'Đang học'], ['none', 'Chưa học'], ['done', 'Xong']].map(([k, l]) =>
            h('button' + (ui.topicStatus === k ? '.on' : ''), {
              type: 'button',
              onclick: () => { ui.topicStatus = k; paintToolbar(); paintBody(); },
            }, l)));

        const rankDup = new Set(content.tiers.map((t) => t.rank)).size < content.tiers.length;
        const tierNav = h('div.row', { style: { gap: '4px' } },
          content.tiers.map((tier) =>
            h('button.btn.small.ghost', {
              type: 'button',
              title: tier.name,
              onclick: () => root.querySelector(`#tier-${tier.key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
            }, h('span.rank.' + tier.color, rankDup ? tier.name : tier.rank))));

        toolbarSlot.replaceChildren(
          h('div.filters.rm-mod-filters', modeSeg, statusSeg, h('span.spacer'), tierNav));
      }

      function matchesStatusFilter(node) {
        if (!ui.topicStatus) return true;
        if (ui.topicStatus === 'done') return node.status === 'done' || node.status === 'skip';
        return node.status === ui.topicStatus;
      }

      let inspBox = null;

      function applyTopicTrace() {
        if (!topicCanvas) return;
        const focusId = hoveredTopic || ui.selectedTopic[id];
        const trace = G.traceGraph(topicGraph.edges, focusId);
        topicCanvas.classList.toggle('tracing', !!focusId);

        for (const [nid, el] of topicElMap.entries()) {
          const isFocus = nid === focusId;
          const isUp = trace.upstreamNodes.has(nid);
          const isDn = trace.downstreamNodes.has(nid);
          el.classList.toggle('is-focus', isFocus);
          el.classList.toggle('is-selected', nid === ui.selectedTopic[id]);
          el.classList.toggle('is-up', isUp);
          el.classList.toggle('is-dn', isDn);
          el.classList.toggle('is-dim', !!focusId && !isFocus && !isUp && !isDn);
        }

        if (topicEdges) {
          topicEdges.draw(topicGraph.edges, (nid) => topicElMap.get(nid) || null, 'vertical', (e) => {
            if (focusId) {
              if (trace.upstreamEdges.has(e.id)) return { cls: 'up' + (e.kind === 'external' ? ' soft' : ''), marker: 'm-up', priority: 3 };
              if (trace.downstreamEdges.has(e.id)) return { cls: 'dn', marker: 'm-dn', priority: 3 };
              return { cls: 'dim', marker: 'm-def', priority: 0 };
            }
            if (e.kind === 'external') return { cls: 'soft idle', marker: 'm-soft', priority: 0 };
            return { cls: 'core idle', marker: 'm-def', priority: 1 };
          });
        }
      }

      function paintTopicInspector() {
        if (!inspBox) return;
        const selId = ui.selectedTopic[id];
        const n = selId ? topicGraph.byId[selId] : null;
        if (!n) {
          inspBox.replaceChildren(h('div.empty', 'Bấm một chủ đề trên sơ đồ để xem kết nối và thao tác nhanh.'));
          return;
        }
        const t = n.topic;
        const directInLocal = (n.prereqs || []).filter((p) => !p.includes('·') && topicGraph.byId[p]).map((p) => topicGraph.byId[p]);
        const directOut = topicGraph.edges
          .filter((e) => e.from === n.id && topicGraph.byId[e.to])
          .map((e) => topicGraph.byId[e.to]);

        const statusBtns = h('div.seg.rm-insp-seg', Object.entries(STATUS).map(([k, l]) =>
          h('button' + (n.status === k ? '.on' : ''), {
            type: 'button',
            onclick: () => {
              S.setTopicStatus(n.id, k);
              refreshGraphData();
              paintHeroStats();
              paintGraphBody();
              LT.app.ticker();
            },
          }, l)));

        const localChip = (other) => h('button.rm-link-btn' + (other.status === 'done' || other.status === 'skip' ? '.done' : ''), {
          type: 'button',
          onclick: () => {
            ui.selectedTopic[id] = other.id;
            applyTopicTrace();
            paintTopicInspector();
            topicElMap.get(other.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          },
        },
          h('span', other.topic.title),
          other.status === 'done' || other.status === 'skip' ? h('span.green', '✓') : null);

        const extChip = (ref) => ref.subjectId
          ? h('a.rm-link-btn.soft', { href: `#module-${ref.subjectId}` }, h('span.mono', ref.code), h('span', ref.title))
          : h('span.rm-link-btn.soft', h('span.mono', ref.code), h('span', ref.title));

        const inspItems = [
          h('div.rm-tinsp-head',
            h('div.rm-insp-kicker.mono',
              `${n.tierRank}`,
              t.stars ? ` · ${LT.stars(t.stars)}` : '',
              t.hours ? ` · ${t.hours}h` : '',
              t.problems?.length ? ` · ${t.problems.length} bài` : '',
              n.isOutline ? ' · Đề cương' : ''),
            h('h3.rm-tinsp-title', t.title),
            t.title_en ? h('div.dim', { style: { fontSize: '12.5px' } }, t.title_en) : null),
          !n.isOutline ? h('div.rm-tinsp-prog',
            h('div.row', { style: { fontSize: '12px', marginBottom: '4px' } },
              h('span.dim', 'Tiến độ chủ đề'),
              h('span.spacer'),
              h('span.mono', LT.pct(n.progress))),
            LT.bar(n.progress, n.status === 'learning' ? 'amber.thin' : 'thin')) : null,
          h('div.rm-tinsp-sec',
            h('div.label', 'Trạng thái học'),
            statusBtns),
          h('div.rm-tinsp-sec',
            h('div.label', `Tiên quyết (${directInLocal.length + n.externalRefs.length})`),
            (directInLocal.length || n.externalRefs.length)
              ? h('div.rm-link-list',
                directInLocal.map(localChip),
                n.externalRefs.map(extChip))
              : h('div.dim', { style: { fontSize: '12.5px' } }, 'Không có tiên quyết — học được ngay.')),
          h('div.rm-tinsp-sec',
            h('div.label', `Mở khóa tiếp (${directOut.length})`),
            directOut.length
              ? h('div.rm-link-list', directOut.map(localChip))
              : h('div.dim', { style: { fontSize: '12.5px' } }, 'Chủ đề kết thúc nhánh này.')),
          n.isOutline && (t.src || t.practice || t.understand) ? h('div.rm-tinsp-outline',
            t.src ? h('div.rm-tinsp-sec', h('div.label', 'Nguồn tham khảo'), h('div.dim', { style: { fontSize: '12.5px' } }, t.src)) : null,
            t.practice ? h('div.rm-tinsp-sec', h('div.label', 'Làm (đầu ra)'), h('div.rm-mini-md', LT.mdEl(t.practice))) : null,
            t.understand ? h('div.rm-tinsp-sec', h('div.label', 'Hiểu (tự kiểm)'), h('div.rm-mini-md', LT.mdEl(t.understand))) : null) : null,
          h('div.rm-tinsp-actions',
            !n.isOutline
              ? [
                h('a.btn.cta', { href: `#topic-${n.id}`, style: { flex: 1, justifyContent: 'center' } }, 'Mở bài học chi tiết →'),
                h('button.btn', { type: 'button', onclick: () => LT.app.go('focus', { topic: n.id }) }, 'Focus'),
              ]
              : h('button.btn.primary', { type: 'button', style: { width: '100%', justifyContent: 'center' }, onclick: () => openOutlineInList(n.id) }, 'Xem đầy đủ trong danh sách')),
        ].filter(Boolean);
        inspBox.replaceChildren(...inspItems);
      }

      function paintGraphBody() {
        if (topicResizeObs) { topicResizeObs.disconnect(); topicResizeObs = null; }
        topicElMap = new Map();

        const rec = G.recommendInModule(id);
        const visibleTiers = topicGraph.tiers
          .map(({ tier, items }) => ({
            tier,
            nodes: items.map((it) => topicGraph.byId[it.id]).filter((n) => n && matchesStatusFilter(n)),
          }))
          .filter((x) => x.nodes.length > 0);

        if (!visibleTiers.length) {
          bodySlot.replaceChildren(h('div.empty', 'Không có chủ đề nào khớp bộ lọc trạng thái. ',
            h('button.btn.small', { type: 'button', onclick: () => { ui.topicStatus = ''; paintToolbar(); paintBody(); } }, 'Hiện tất cả')));
          return;
        }

        // Dải cầu nối liên môn (nếu học phần này có tiên quyết từ môn khác)
        const bridgeRow = topicGraph.bridges.length
          ? h('div.rm-bridge-band',
            h('div.rm-band-head',
              h('span.label', { style: { margin: 0 } }, 'Tiên quyết từ học phần khác'),
              h('span.dim', { style: { fontSize: '12px' } }, 'Bấm để mở học phần nền tảng')),
            h('div.rm-bridge-list', topicGraph.bridges.map((b) => {
              const el = b.subjectId
                ? h('a.rm-bridge', {
                  href: `#module-${b.subjectId}`,
                  'data-bridge': b.id,
                  onmouseenter: () => { hoveredTopic = b.id; applyTopicTrace(); },
                  onmouseleave: () => { if (hoveredTopic === b.id) { hoveredTopic = null; applyTopicTrace(); } },
                }, h('span.mono.rm-bridge-code', b.code), h('span.rm-bridge-t', b.title))
                : h('span.rm-bridge', { 'data-bridge': b.id }, h('span.mono.rm-bridge-code', b.code), h('span.rm-bridge-t', b.title));
              topicElMap.set(b.id, el);
              return el;
            })))
          : null;

        const tierBands = visibleTiers.map(({ tier, nodes }) => {
          const tp = tier.locked
            ? (nodes.filter((n) => n.status === 'done' || n.status === 'skip').length / nodes.length)
            : P.tierProgress(id, tier.key);
          return h('section.rm-tier-band', { id: `tier-${tier.key}` },
            h('div.rm-band-head',
              h('span.rank.' + tier.color, tier.rank),
              h('h3', tier.name),
              tier.rating ? h('span.dim.mono', { style: { fontSize: '11.5px' } }, tier.rating) : null,
              h('span.spacer'),
              h('span.dim.mono', { style: { fontSize: '11.5px' } }, `${LT.pct(tp)} · ${nodes.length} chủ đề`)),
            h('div.rm-tnode-grid', nodes.map((n) => {
              const t = n.topic;
              const locked = !n.unlocked && n.status === 'none';
              const isRec = rec?.node?.id === n.id;
              const cls = [
                'rm-tnode',
                n.status,
                n.isOutline ? 'outline-node' : '',
                locked ? 'locked' : '',
                isRec ? 'recommended' : '',
                n.id === ui.selectedTopic[id] ? 'is-selected' : '',
              ].filter(Boolean).join('.');

              const el = h(`button.${cls}`, {
                type: 'button',
                'data-topic': n.id,
                onmouseenter: () => { hoveredTopic = n.id; applyTopicTrace(); },
                onmouseleave: () => { if (hoveredTopic === n.id) { hoveredTopic = null; applyTopicTrace(); } },
                onclick: () => {
                  if (ui.selectedTopic[id] === n.id && !n.isOutline) {
                    location.hash = `topic-${n.id}`;
                    return;
                  }
                  ui.selectedTopic[id] = n.id;
                  applyTopicTrace();
                  paintTopicInspector();
                },
                ondblclick: () => {
                  if (!n.isOutline) location.hash = `topic-${n.id}`;
                  else openOutlineInList(n.id);
                },
              },
                h('div.rm-tnode-top',
                  h('span.mono.st-' + n.status, `${STATUS_GLYPH[n.status]} ${locked ? 'Cần trước' : STATUS[n.status]}`),
                  h('span.spacer'),
                  t.stars ? h('span.stars', LT.stars(t.stars)) : null),
                h('div.rm-tnode-title', t.title),
                h('div.rm-tnode-meta.mono',
                  n.isOutline ? 'Đề cương' : `${t.hours}h · ${t.problems.length} bài`,
                  n.prereqs.length ? ` · ${n.prereqs.length} tiên quyết` : ' · Mở đầu'),
                n.progress > 0 && !n.isOutline ? LT.bar(n.progress, n.status === 'learning' ? 'amber.thin' : 'thin') : null);
              topicElMap.set(n.id, el);
              return el;
            })));
        });

        // Các bậc chỉ liệt kê chuỗi ngoài mục tiêu (ví dụ Candidate Master / Master / Grandmaster của algo)
        const skippedSection = topicGraph.skippedTiers.length
          ? h('div.rm-skipped-tiers',
            topicGraph.skippedTiers.map((tier) =>
              h('details.rm-skipped-item', { id: `tier-${tier.key}` },
                h('summary',
                  h('span.rank.' + tier.color, tier.rank),
                  h('strong', tier.name),
                  h('span.dim.mono', { style: { fontSize: '12px' } }, tier.rating || ''),
                  h('span.spacer'),
                  h('span.faint', tier.note || 'chưa soạn nội dung')),
                h('ul.locked-list', { style: { padding: '8px 14px 12px 30px' } }, (tier.topics || []).map((x) => h('li', x))))))
          : null;

        topicCanvas = h('div.rm-canvas.rm-topic-canvas',
          h('div.rm-topic-legend',
            h('span.rm-leg-item.cyan', h('i.rm-leg-line.up'), 'Cần học trước'),
            h('span.rm-leg-item.green', h('i.rm-leg-line.dn'), 'Mở khóa tiếp'),
            h('span.dim', 'Bấm để xem & đổi trạng thái · Bấm lần 2 để mở bài học')),
          bridgeRow,
          ...tierBands,
          skippedSection);

        topicEdges = createEdgeLayer(topicCanvas, 'mod');
        inspBox = h('aside.panel.rm-tinsp', { 'aria-label': 'Chi tiết chủ đề' });

        bodySlot.replaceChildren(
          h('div.rm-mod-layout',
            h('div.rm-canvas-wrap', topicCanvas),
            inspBox));

        paintTopicInspector();
        requestAnimationFrame(() => applyTopicTrace());

        if (typeof ResizeObserver !== 'undefined') {
          topicResizeObs = new ResizeObserver(() => applyTopicTrace());
          topicResizeObs.observe(topicCanvas);
          onCleanup(() => { if (topicResizeObs) topicResizeObs.disconnect(); });
        }
        const onWinResize = LT.debounce(() => applyTopicTrace(), 80);
        window.addEventListener('resize', onWinResize);
        onCleanup(() => window.removeEventListener('resize', onWinResize));
      }

      function paintListBody() {
        topicCanvas = null;
        topicEdges = null;
        const st = G.moduleMetrics(id);
        const draw = h('div');
        for (const tier of content.tiers) {
          const tTopics = st.topics.filter((t) => t.tier === tier.key)
            .filter((t) => !ui.topicStatus || (S.topic(t.id).status || 'none') === ui.topicStatus || (ui.topicStatus === 'done' && S.topic(t.id).status === 'skip'));
          const tp = P.tierProgress(id, tier.key);
          const head = h('div.tier-head',
            h('span.rank.' + tier.color, tier.rank),
            h('h3', tier.name),
            h('span.dim.mono', { style: { fontSize: '12px' } }, tier.rating),
            h('span.spacer'),
            tier.locked
              ? h('span.faint', tier.note || 'chưa soạn nội dung')
              : [h('span.dim.mono', { style: { fontSize: '12px' } }, `${LT.pct(tp)} · ${st.topics.filter((t) => t.tier === tier.key).reduce((a, t) => a + t.hours, 0)}h`), h('div.tier-bar', LT.bar(tp, 'thin'))]);

          let body;
          if (tier.locked) {
            const rawItems = tier.topics || [];
            const hasObj = rawItems.some((x) => x && typeof x === 'object');
            if (hasObj) {
              const filteredObjs = rawItems.filter((x) => {
                if (typeof x !== 'object') return !ui.topicStatus;
                if (!ui.topicStatus) return true;
                const s = S.topic(x.id).status || 'none';
                return ui.topicStatus === 'done' ? (s === 'done' || s === 'skip') : s === ui.topicStatus;
              });
              if (!filteredObjs.length && ui.topicStatus) continue;
              body = h('div.outline-list', filteredObjs.map((x) =>
                (typeof x === 'object' ? outlineItem(x, st.outline.findIndex((o) => o.id === x.id) + 1, id, byIdGlobal, () => { refreshGraphData(); paintHeroStats(); }) : h('div.dim', x))));
            } else {
              if (ui.topicStatus) continue;
              body = h('ul.locked-list', rawItems.map((x) => h('li', x)));
            }
          } else if (!tTopics.length) {
            if (ui.topicStatus) continue;
            body = h('div.empty', 'Chưa có chủ đề.');
          } else {
            body = h('div.cards', tTopics.map(topicCard));
          }
          draw.append(h('section.tier', { id: `tier-${tier.key}` }, head, body));
        }
        if (!draw.children.length) draw.append(h('div.empty', 'Không có chủ đề nào khớp bộ lọc.'));
        bodySlot.replaceChildren(draw);
      }

      function paintBody() {
        if (ui.moduleMode === 'graph') paintGraphBody();
        else paintListBody();
      }

      refreshGraphData();
      paintHeroStats();
      paintToolbar();
      paintBody();
    },
  };
})();
