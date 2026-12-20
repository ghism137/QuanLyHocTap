/* Bộ máy đồ thị phụ thuộc & gợi ý lộ trình cho Roadmap (tổng quan 18 học phần + chủ đề trong từng học phần). */
(function () {
  const LT = window.LT;

  // Cấu hình mạch kết nối & giai đoạn cho 18 học phần theo lộ trình chuẩn.
  // prereqs: tiên quyết trực tiếp (vẽ nét liền); soft: liên kết bổ trợ/song song (vẽ nét đứt);
  // tracks: vai trò theo hướng nghề ('core' = trọng tâm, 'support' = hỗ trợ, 'optional' = tùy chọn).
  const MODULE_META = {
    t0:   { phase: 'GD1', order: 1, prereqs: [], soft: [], tracks: { ai: 'core', de: 'core' }, shortDesc: 'Logic, quy nạp, phản chứng và ngôn ngữ toán học nền tảng.' },
    p1:   { phase: 'GD1', order: 2, prereqs: [], soft: [], tracks: { ai: 'core', de: 'core' }, shortDesc: 'Mô hình đối tượng, iterator, async và NumPy thực chiến.' },
    algo: { phase: 'GD1', order: 3, prereqs: [], soft: [], tracks: { ai: 'core', de: 'core' }, shortDesc: 'Giải thuật, cấu trúc dữ liệu và luyện code tay xuyên suốt.' },
    p3:   { phase: 'GD1', order: 4, prereqs: [], soft: [], tracks: { ai: 'support', de: 'core' }, shortDesc: 'Tiến trình, bộ nhớ, TCP/HTTP và container làm nền hệ thống.' },

    t1:   { phase: 'GD2', order: 1, prereqs: ['t0'], soft: [], tracks: { ai: 'core', de: 'core' }, shortDesc: 'Không gian vector, chiếu trực giao, trị riêng và SVD.' },
    p4:   { phase: 'GD2', order: 2, prereqs: ['p3'], soft: ['p1'], tracks: { ai: 'support', de: 'core' }, shortDesc: 'SQL, chỉ mục B-tree, MVCC, WAL và thiết kế dữ liệu.' },
    p2:   { phase: 'GD2', order: 3, prereqs: ['p1', 'p4'], soft: ['p3'], tracks: { ai: 'core', de: 'core' }, shortDesc: 'Thiết kế mã sạch, kiểm thử, CI/CD và đóng gói dịch vụ.' },
    s1:   { phase: 'GD2', order: 4, prereqs: ['p3', 'p4'], soft: ['p2'], tracks: { ai: 'core', de: 'core' }, shortDesc: 'Cache, phân tán, nhân bản, hàng đợi và khung thiết kế.' },

    t2:   { phase: 'GD3', order: 1, prereqs: ['t1'], soft: ['t0'], tracks: { ai: 'core', de: 'support' }, shortDesc: 'Gradient, Jacobian, Hessian và lan truyền ngược autodiff.' },
    t3:   { phase: 'GD3', order: 2, prereqs: ['t1', 't2'], soft: ['t0'], tracks: { ai: 'core', de: 'core' }, shortDesc: 'Phân phối, Bayes, kỳ vọng, entropy, KL và chuỗi Markov.' },
    a3:   { phase: 'GD3', order: 3, prereqs: ['algo', 'p1'], soft: [], tracks: { ai: 'core', de: 'optional' }, shortDesc: 'A*, MCTS, HMM/Viterbi, tìm kiếm vector ANN và giải mã LLM.' },
    m1:   { phase: 'GD3', order: 4, prereqs: ['t1', 't3', 'p1'], soft: ['a3'], tracks: { ai: 'core', de: 'support' }, shortDesc: 'Hồi quy, phân loại, cây quyết định, bias–variance và đánh giá.' },

    t4:   { phase: 'GD4', order: 1, prereqs: ['t3'], soft: ['t1'], tracks: { ai: 'core', de: 'core' }, shortDesc: 'MLE, khoảng tin cậy, kiểm định giả thuyết và A/B testing.' },
    t5:   { phase: 'GD4', order: 2, prereqs: ['t2'], soft: ['t1', 't4'], tracks: { ai: 'core', de: 'optional' }, shortDesc: 'Hàm lồi, đối ngẫu, gradient descent và lý thuyết SGD.' },
    m2:   { phase: 'GD4', order: 3, prereqs: ['m1', 't2', 't5'], soft: ['t3', 't4', 'p1'], tracks: { ai: 'core', de: 'optional' }, shortDesc: 'Backprop, tối ưu, CNN, ResNet, Attention và Transformer.' },
    s2:   { phase: 'GD4', order: 4, prereqs: ['s1', 'p4'], soft: [], tracks: { ai: 'optional', de: 'core' }, shortDesc: 'Pipeline sự kiện, kho dữ liệu, streaming và nền tảng dữ liệu.' },

    m3:   { phase: 'GD5', order: 1, prereqs: ['m2', 'a3', 't4'], soft: ['t3', 's3'], tracks: { ai: 'core', de: 'optional' }, shortDesc: 'Fine-tuning LoRA/DPO, tối ưu suy luận LLM, RAG và đánh giá.' },
    s3:   { phase: 'GD5', order: 2, prereqs: ['s1', 'm1', 'a3'], soft: ['t4', 'p2', 'm3'], tracks: { ai: 'core', de: 'optional' }, shortDesc: 'Serving mô hình, kiến trúc RAG production và MLOps.' },
  };

  const PHASE_FALLBACK = [
    { id: 'GD1', name: 'Nền chứng minh và lập trình', weeks: 8 },
    { id: 'GD2', name: 'Đại số tuyến tính và hệ thống', weeks: 8 },
    { id: 'GD3', name: 'Giải tích, xác suất, ML cổ điển', weeks: 8 },
    { id: 'GD4', name: 'Thống kê, tối ưu, deep learning', weeks: 8 },
    { id: 'GD5', name: 'Sách advanced và LLM', weeks: 8 },
  ];

  function outlineTopics(content) {
    return (content?.tiers || [])
      .filter((t) => t.locked)
      .flatMap((t) => (t.topics || []).filter((x) => x && typeof x === 'object').map((x) => ({ ...x, tier: t.key, _outline: true })));
  }

  function moduleMetrics(id) {
    const P = LT.progress, S = LT.store;
    const sub = LT.data.subjects.find((s) => s.id === id);
    const content = LT.data.content[id];
    const ready = !!(sub && sub.status === 'ready' && content && content.topics?.length);
    const topics = P.allTopics(id);
    const outline = outlineTopics(content);
    const counts = { none: 0, learning: 0, done: 0, skip: 0 };
    if (ready) {
      topics.forEach((t) => { counts[S.topic(t.id).status || 'none']++; });
    } else {
      outline.forEach((t) => { counts[S.topic(t.id).status || 'none']++; });
    }
    const total = ready ? topics.length : outline.length;
    const done = counts.done + counts.skip;
    const frac = ready ? P.subjectProgress(id) : (total ? done / total : 0);
    const status = done >= total && total > 0 ? 'done' : counts.learning > 0 || frac > 0.005 ? 'learning' : 'none';
    return {
      ready,
      hasOutline: outline.length > 0,
      topics,
      outline,
      total,
      done,
      learning: counts.learning,
      counts,
      hours: topics.reduce((a, t) => a + (t.hours || 0), 0),
      frac,
      status,
      lastTest: P.latestTest(id),
    };
  }

  /** Các giai đoạn học chính (GD1..GD5) cho sơ đồ luồng. */
  function studyPhases() {
    const all = LT.progress.phases();
    const list = all.filter((p) => /^GD[1-5]$/.test(p.id));
    return list.length ? list : PHASE_FALLBACK;
  }

  /** Trả về danh sách nút + cạnh của đồ thị 18 học phần. */
  function buildModuleGraph() {
    const subjects = LT.data.subjects;
    const phases = studyPhases();
    const byId = {};
    const nodes = subjects.map((s) => {
      const meta = MODULE_META[s.id] || { phase: 'GD1', order: 99, prereqs: [], soft: [], tracks: { ai: 'core', de: 'core' }, shortDesc: '' };
      const m = moduleMetrics(s.id);
      const node = {
        id: s.id,
        code: s.code,
        name: s.name,
        group: s.group,
        target: s.target,
        phase: meta.phase,
        order: meta.order,
        prereqs: [...meta.prereqs],
        soft: [...meta.soft],
        tracks: meta.tracks,
        shortDesc: meta.shortDesc,
        metrics: m,
      };
      byId[s.id] = node;
      return node;
    });

    // Kiểm tra trạng thái mở khóa ở cấp học phần (các môn tiên quyết lõi đã xong hoặc đang học tiến triển)
    const edges = [];
    const seen = new Set();
    for (const n of nodes) {
      for (const p of n.prereqs) {
        if (!byId[p]) continue;
        const key = `${p}->${n.id}:core`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push({ id: key, from: p, to: n.id, kind: 'core' });
        }
      }
      for (const p of n.soft) {
        if (!byId[p]) continue;
        const isParallel = (n.id === 'm3' && p === 's3') || (n.id === 's3' && p === 'm3');
        if (isParallel) {
          const key = 'm3<->s3:parallel';
          if (!seen.has(key)) {
            seen.add(key);
            edges.push({ id: key, from: 'm3', to: 's3', kind: 'parallel' });
          }
        } else {
          const key = `${p}->${n.id}:soft`;
          if (!seen.has(key)) {
            seen.add(key);
            edges.push({ id: key, from: p, to: n.id, kind: 'soft' });
          }
        }
      }
    }

    // Tính trạng thái mở khóa mềm cho từng học phần
    for (const n of nodes) {
      const missingCore = n.prereqs.filter((pid) => {
        const pm = byId[pid]?.metrics;
        return !pm || (pm.status !== 'done' && pm.frac < 0.6);
      });
      n.missingPrereqs = missingCore;
      n.readyToStart = missingCore.length === 0;
    }

    return { phases, nodes, byId, edges };
  }

  /** Truy vết BFS hai chiều từ một nút focusId (upstream = tiên quyết, downstream = mở khóa). */
  function traceGraph(edges, focusId) {
    const empty = {
      focus: null,
      upstreamNodes: new Set(),
      downstreamNodes: new Set(),
      parallelNodes: new Set(),
      upstreamEdges: new Set(),
      downstreamEdges: new Set(),
      parallelEdges: new Set(),
      allNodes: new Set(),
    };
    if (!focusId) return empty;
    empty.focus = focusId;
    empty.allNodes.add(focusId);

    // Song song trực tiếp
    for (const e of edges) {
      if (e.kind === 'parallel' && (e.from === focusId || e.to === focusId)) {
        const other = e.from === focusId ? e.to : e.from;
        empty.parallelNodes.add(other);
        empty.parallelEdges.add(e.id);
        empty.allNodes.add(other);
      }
    }

    // Upstream (tiên quyết): đi ngược từ to -> from
    const upQ = [focusId];
    const upVisited = new Set([focusId]);
    while (upQ.length) {
      const cur = upQ.shift();
      for (const e of edges) {
        if (e.kind === 'parallel') continue;
        if (e.to === cur) {
          empty.upstreamEdges.add(e.id);
          if (!upVisited.has(e.from)) {
            upVisited.add(e.from);
            empty.upstreamNodes.add(e.from);
            empty.allNodes.add(e.from);
            upQ.push(e.from);
          }
        }
      }
    }

    // Downstream (mở khóa): đi xuôi từ from -> to
    const dnQ = [focusId];
    const dnVisited = new Set([focusId]);
    while (dnQ.length) {
      const cur = dnQ.shift();
      for (const e of edges) {
        if (e.kind === 'parallel') continue;
        if (e.from === cur) {
          empty.downstreamEdges.add(e.id);
          if (!dnVisited.has(e.to)) {
            dnVisited.add(e.to);
            empty.downstreamNodes.add(e.to);
            empty.allNodes.add(e.to);
            dnQ.push(e.to);
          }
        }
      }
    }

    return empty;
  }

  /** Đồ thị chủ đề bên trong một học phần (cả chủ đề chi tiết lẫn đề cương + cầu nối liên môn). */
  function buildModuleTopicGraph(subjectId) {
    const content = LT.data.content[subjectId];
    if (!content) return { tiers: [], nodes: [], byId: {}, bridges: [], edges: [], skippedTiers: [] };
    const S = LT.store;

    // Tra cứu tên chủ đề toàn cục để hiển thị tên đẹp cho cầu nối liên môn
    const globalTopicById = {};
    const subjectByCode = {};
    for (const s of LT.data.subjects) subjectByCode[s.code] = s;
    for (const [sid, c] of Object.entries(LT.data.content)) {
      for (const t of c.topics || []) globalTopicById[t.id] = { title: t.title, subjectId: sid };
      for (const t of outlineTopics(c)) globalTopicById[t.id] = globalTopicById[t.id] || { title: t.title, subjectId: sid };
    }

    const tiers = [];
    const skippedTiers = [];
    const nodes = [];
    const byId = {};

    for (const tier of content.tiers || []) {
      let items = [];
      if (tier.locked) {
        const objs = (tier.topics || []).filter((x) => x && typeof x === 'object');
        if (!objs.length) {
          skippedTiers.push(tier);
          continue;
        }
        items = objs.map((t) => ({
          ...t,
          tier: tier.key,
          isOutline: true,
          hours: t.hours || 0,
          problems: t.problems || [],
          prereq: t.prereq || [],
        }));
      } else {
        items = (content.topics || [])
          .filter((t) => t.tier === tier.key)
          .map((t) => ({
            ...t,
            tier: tier.key,
            isOutline: false,
            prereq: t.prereq || [],
          }));
      }
      tiers.push({ tier, items });
      for (const it of items) {
        const st = S.topic(it.id).status || 'none';
        const progress = it.isOutline ? (st === 'done' || st === 'skip' ? 1 : st === 'learning' ? 0.5 : 0) : LT.progress.topicProgress(it);
        const node = {
          id: it.id,
          topic: it,
          tierKey: tier.key,
          tierRank: tier.rank,
          tierColor: tier.color,
          isOutline: it.isOutline,
          status: st,
          progress,
          prereqs: it.prereq || [],
        };
        nodes.push(node);
        byId[it.id] = node;
      }
    }

    // Tạo cạnh nội bộ và cầu nối liên môn
    const edges = [];
    const bridgeMap = new Map();
    const seen = new Set();

    for (const n of nodes) {
      const missingLocal = [];
      const externalRefs = [];
      for (const raw of n.prereqs) {
        if (raw.includes('·')) {
          const [code, pid] = raw.split('·');
          const bridgeId = `ext:${raw}`;
          const otherSub = subjectByCode[code] || null;
          const labelTitle = globalTopicById[pid]?.title || pid;
          if (!bridgeMap.has(bridgeId)) {
            bridgeMap.set(bridgeId, {
              id: bridgeId,
              code,
              topicId: pid,
              subjectId: otherSub?.id || null,
              subjectName: otherSub?.name || code,
              title: labelTitle,
              isBridge: true,
            });
          }
          externalRefs.push(bridgeMap.get(bridgeId));
          const key = `${bridgeId}->${n.id}:external`;
          if (!seen.has(key)) {
            seen.add(key);
            edges.push({ id: key, from: bridgeId, to: n.id, kind: 'external' });
          }
        } else if (byId[raw]) {
          const key = `${raw}->${n.id}:core`;
          if (!seen.has(key)) {
            seen.add(key);
            edges.push({ id: key, from: raw, to: n.id, kind: 'core' });
          }
          const pst = byId[raw].status;
          if (pst !== 'done' && pst !== 'skip') missingLocal.push(byId[raw]);
        }
      }
      n.missingLocal = missingLocal;
      n.externalRefs = externalRefs;
      n.unlocked = missingLocal.length === 0;
    }

    return {
      tiers,
      skippedTiers,
      nodes,
      byId,
      bridges: [...bridgeMap.values()],
      edges,
    };
  }

  /** Gợi ý "Bắt đầu / Học tiếp từ đâu" trên trang tổng quan Roadmap. */
  function recommendNext(careerFilter = 'all') {
    const graph = buildModuleGraph();
    const S = LT.store;
    const career = careerFilter === 'all' ? (S.state.settings.career || 'ai') : careerFilter;
    const hasProgress = graph.nodes.some((n) => n.metrics.done > 0 || n.metrics.learning > 0);
    const hasTests = (S.state.tests || []).length > 0;

    // 1. Nếu có chủ đề chi tiết đang học dở → ưu tiên tiếp tục ngay
    for (const n of graph.nodes) {
      if (careerFilter !== 'all' && n.tracks[careerFilter] === 'optional') continue;
      if (!n.metrics.ready) continue;
      const activeTopic = n.metrics.topics.find((t) => S.topic(t.id).status === 'learning');
      if (activeTopic) {
        return {
          mode: 'resume',
          eyebrow: 'Tiếp tục mạch học đang dở',
          title: `${n.code} · ${activeTopic.title}`,
          reason: `Bạn đang học dở chủ đề này trong học phần ${n.name} (${LT.pct(LT.progress.topicProgress(activeTopic))}). Hoàn tất để mở khóa các chủ đề tiếp theo.`,
          moduleId: n.id,
          topicId: activeTopic.id,
          primaryHref: `#topic-${activeTopic.id}`,
          primaryLabel: 'Tiếp tục học chủ đề',
          secondaryAction: { label: 'Vào Focus ngay', go: ['focus', { topic: activeTopic.id }] },
          steps: null,
        };
      }
    }

    // 2. Nếu người dùng hoàn toàn mới (chưa học gì) → hướng dẫn khởi động 3 bước rõ ràng
    if (!hasProgress) {
      const starterIds = career === 'de' ? ['p1', 'p3', 't0'] : ['p1', 'algo', 't0'];
      const starters = starterIds.map((id) => graph.byId[id]).filter(Boolean);
      const firstReady = starters.find((x) => x.metrics.ready) || graph.byId.p1 || graph.nodes[0];
      const firstTopic = firstReady?.metrics.topics.find((t) => LT.progress.isUnlocked(t));
      return {
        mode: 'beginner',
        eyebrow: 'Dành cho người mới bắt đầu',
        title: `Bắt đầu từ nền tảng GĐ1: ${firstReady.code} · ${firstReady.name}`,
        reason: hasTests
          ? 'Bạn đã có kết quả kiểm tra đầu vào. Hãy bắt đầu với các học phần GĐ1 không yêu cầu tiên quyết để mở khóa toàn bộ lộ trình.'
          : 'Lộ trình đi từ trái sang phải (GĐ1 → GĐ5). Nếu chưa rõ trình độ hiện tại, bạn có thể làm kiểm tra đầu vào GĐ0 hoặc bắt đầu ngay 3 môn nền tảng dưới đây.',
        moduleId: firstReady.id,
        topicId: firstTopic?.id || null,
        primaryHref: firstTopic ? `#topic-${firstTopic.id}` : `#module-${firstReady.id}`,
        primaryLabel: firstTopic ? `Học bài đầu tiên (${firstReady.code})` : `Mở ${firstReady.code}`,
        secondaryAction: !hasTests
          ? { label: 'Làm kiểm tra đầu vào (GĐ0)', href: '#tests' }
          : { label: `Xem sơ đồ ${firstReady.code}`, href: `#module-${firstReady.id}` },
        steps: starters.map((m) => ({
          id: m.id,
          code: m.code,
          name: m.name,
          ready: m.metrics.ready,
          desc: m.shortDesc,
        })),
      };
    }

    // 3. Đã có tiến độ nhưng chưa đánh dấu chủ đề nào đang học → tìm chủ đề mở khóa tiếp theo ở học phần sớm nhất
    const phaseIdx = { GD1: 1, GD2: 2, GD3: 3, GD4: 4, GD5: 5 };
    const candidates = graph.nodes
      .filter((n) => n.metrics.status !== 'done')
      .filter((n) => careerFilter === 'all' || n.tracks[careerFilter] !== 'optional')
      .sort((a, b) => {
        const ra = a.readyToStart ? 0 : 1, rb = b.readyToStart ? 0 : 1;
        if (ra !== rb) return ra - rb;
        const pa = phaseIdx[a.phase] || 9, pb = phaseIdx[b.phase] || 9;
        if (pa !== pb) return pa - pb;
        const da = a.metrics.ready ? 0 : 1, db = b.metrics.ready ? 0 : 1;
        if (da !== db) return da - db;
        return a.order - b.order;
      });

    const pick = candidates[0] || graph.nodes[0];
    const nextTopic = pick.metrics.ready
      ? pick.metrics.topics.find((t) => (S.topic(t.id).status || 'none') === 'none' && LT.progress.isUnlocked(t))
      : pick.metrics.outline.find((t) => (S.topic(t.id).status || 'none') === 'none');

    return {
      mode: 'next',
      eyebrow: `Gợi ý tiếp theo · ${pick.phase}`,
      title: nextTopic ? `${pick.code} · ${nextTopic.title}` : `${pick.code} · ${pick.name}`,
      reason: pick.readyToStart
        ? `Học phần ${pick.name} đã đủ nền tảng để bắt đầu ngay. ${pick.shortDesc}`
        : `Tiếp tục tích lũy ${pick.name} trong ${pick.phase}. ${pick.shortDesc}`,
      moduleId: pick.id,
      topicId: nextTopic && !nextTopic._outline ? nextTopic.id : null,
      primaryHref: nextTopic && !nextTopic._outline ? `#topic-${nextTopic.id}` : `#module-${pick.id}`,
      primaryLabel: nextTopic && !nextTopic._outline ? 'Mở chủ đề tiếp theo' : `Vào học phần ${pick.code}`,
      secondaryAction: nextTopic && !nextTopic._outline
        ? { label: `Xem sơ đồ ${pick.code}`, href: `#module-${pick.id}` }
        : null,
      steps: null,
    };
  }

  /** Gợi ý chủ đề nên học tiếp theo bên trong một module cụ thể. */
  function recommendInModule(subjectId) {
    const g = buildModuleTopicGraph(subjectId);
    if (!g.nodes.length) return null;
    const learning = g.nodes.find((n) => n.status === 'learning');
    if (learning) return { kind: 'resume', node: learning, label: 'Đang học dở' };
    const unlockedNext = g.nodes.find((n) => n.status === 'none' && n.unlocked);
    if (unlockedNext) return { kind: 'ready', node: unlockedNext, label: 'Nên học tiếp theo' };
    const anyPending = g.nodes.find((n) => n.status === 'none');
    if (anyPending) return { kind: 'next', node: anyPending, label: 'Chủ đề tiếp theo' };
    return { kind: 'done', node: g.nodes[g.nodes.length - 1], label: 'Đã hoàn thành học phần' };
  }

  LT.roadmapGraph = {
    MODULE_META,
    outlineTopics,
    moduleMetrics,
    studyPhases,
    buildModuleGraph,
    buildModuleTopicGraph,
    traceGraph,
    recommendNext,
    recommendInModule,
  };
})();
