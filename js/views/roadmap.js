/* Roadmap: tổng quan theo module (môn) → trang module (bậc + chủ đề). */
(function () {
  const LT = window.LT; const { h } = LT;

  const STATUS = { none: 'Chưa học', learning: 'Đang học', done: 'Xong', skip: 'Miễn' };
  const LEVEL = ['L0', 'L1', 'L2', 'L3'];
  const filt = { status: '' };

  function moduleStats(id) {
    const P = LT.progress, S = LT.store;
    const topics = P.allTopics(id);
    const counts = { none: 0, learning: 0, done: 0, skip: 0 };
    topics.forEach((t) => counts[S.topic(t.id).status || 'none']++);
    return { topics, counts, hours: topics.reduce((a, t) => a + (t.hours || 0), 0), P: P.subjectProgress(id) };
  }

  // ---------- tổng quan ----------
  LT.views.roadmap = {
    title: 'Roadmap',
    render(root) {
      const P = LT.progress;
      const subjects = LT.data.subjects;
      const ready = subjects.filter((s) => s.status === 'ready' && LT.data.content[s.id]);
      const tl = P.timeline();
      const tested = subjects.filter((s) => P.latestTest(s.id)).length;
      const allTopics = ready.flatMap((s) => P.allTopics(s.id));
      const doneTopics = allTopics.filter((t) => ['done', 'skip'].includes(LT.store.topic(t.id).status)).length;

      const kpi = (l, v, sub) => h('div.panel.kpi', h('div.label', l), h('div.stat', v, sub ? h('small', ' ' + sub) : null));
      root.append(
        h('div.page-head', h('h1', 'Roadmap'), h('span.dim', `${subjects.length} module · lộ trình ${LT.progress.phases().reduce((a, p) => a + p.weeks, 0)} tuần`)),
        h('div.overview',
          kpi('Có nội dung', `${ready.length}`, `/ ${subjects.length} module`),
          kpi('Chủ đề xong', `${doneTopics}`, `/ ${allTopics.length}`),
          kpi('Đã kiểm tra', `${tested}`, `/ ${subjects.length} module`),
          kpi('Giai đoạn', tl.phase ? tl.phase.id : '—', tl.phase ? tl.phase.name : tl.week <= 0 ? `bắt đầu sau ${-tl.days} ngày` : '')));

      const groups = [];
      for (const s of subjects) { let g = groups.find((x) => x.name === s.group); if (!g) groups.push(g = { name: s.group, items: [] }); g.items.push(s); }
      for (const g of groups) {
        root.append(h('section.mod-group',
          h('div.mod-group-head', h('h2', g.name), h('span.dim', `${g.items.length} module`)),
          h('div.mods', g.items.map((s) => moduleCard(s)))));
      }
    },
  };

  /** Chủ đề dạng đề cương trong các bậc chưa soạn (phần tử `topics` là object, không phải chuỗi). */
  const outlineCounts = (list) => {
    const c = { none: 0, learning: 0, done: 0, skip: 0 };
    list.forEach((t) => { const k = LT.store.topic(t.id).status || 'none'; c[k] = (c[k] || 0) + 1; });
    return c;
  };
  const outlineTopics = (content) => (content?.tiers || []).filter((t) => t.locked).flatMap((t) => (t.topics || []).filter((x) => x && typeof x === 'object'));

  function moduleCard(s) {
    const P = LT.progress;
    const content = LT.data.content[s.id];
    const has = s.status === 'ready' && content;
    const last = P.latestTest(s.id);
    const lvl = h('span.tag', { title: 'Mức cần đạt' }, `mục tiêu ${LEVEL[s.target] || 'L' + s.target}`);
    const test = last ? h('span.tag', { title: `Kiểm tra gần nhất ${last.date}` }, `c = ${last.c}`) : null;
    const outline = !has && content ? outlineTopics(content) : [];
    if (outline.length) {
      const oc = outlineCounts(outline);
      return h('a.mod', { href: `#module-${s.id}` }, h('div.row', h('span.code', s.code), h('span.spacer'), h('span.chip.' + (oc.learning ? 'learning' : 'planned'), oc.learning ? 'Đang học' : 'Roadmap')),
        h('div.name', s.name),
        h('div.dim', { style: { fontSize: '12px' } }, `${outline.length} chủ đề đề cương · ${content.tiers.length} tầng · chưa soạn nội dung`),
        h('div.meta', lvl, test, oc.done + oc.skip ? h('span.st-done', `${oc.done + oc.skip} xong`) : null, oc.learning ? h('span.st-learning', `${oc.learning} đang học`) : null));
    }
    if (!has) {
      return h('div.mod.planned', h('div.row', h('span.code', s.code), h('span.spacer'), h('span.chip.planned', 'Đang soạn')),
        h('div.name', s.name), h('div.meta', lvl, test, h('a', { href: '#tests' }, 'nhập điểm')));
    }
    const st = moduleStats(s.id);
    return h('a.mod', { href: `#module-${s.id}` },
      h('div.row', h('span.code', s.code), h('span.spacer'), h('span.chip.' + (st.counts.learning ? 'learning' : st.P >= 0.999 ? 'done' : 'none'), st.counts.learning ? 'Đang học' : st.P >= 0.999 ? 'Xong' : 'Có nội dung')),
      h('div.name', s.name),
      h('div', h('div.row', { style: { fontSize: '12px' } }, h('span.dim', `${st.topics.length} chủ đề · ${st.hours}h`), h('span.spacer'), h('span.mono', LT.pct(st.P))), LT.bar(st.P, 'thin')),
      h('div.meta', lvl, test, st.counts.done ? h('span.st-done', `${st.counts.done} xong`) : null, st.counts.learning ? h('span.st-learning', `${st.counts.learning} đang học`) : null));
  }

  // ---------- trang module ----------
  function topicCard(t) {
    const P = LT.progress, S = LT.store;
    const st = S.topic(t.id).status || 'none';
    const unlocked = P.isUnlocked(t);
    const pr = P.topicProgress(t);
    const missing = (t.prereq || []).filter((p) => !['done', 'skip'].includes(S.topic(p).status)).map((p) => P.topicById(p)?.title || p);
    const locked = !unlocked && st === 'none';
    return h('a.card.' + st + (locked ? '.locked' : ''), { href: `#topic-${t.id}`, title: missing.length ? 'Cần học trước: ' + missing.join(', ') : '' },
      h('div.t', t.title),
      h('div.en', t.title_en),
      locked ? h('div.lock', LT.icon('lock', 'sm'), ' cần: ', missing.join(', ')) : null,
      h('div.meta', h('span.chip.' + st, STATUS[st]), h('span.stars', { title: `Độ khó ${t.stars}/5` }, LT.stars(t.stars)), h('span.spacer'), h('span.mono', `${t.hours}h · ${t.problems.length} bài`)),
      LT.bar(pr, st === 'learning' ? 'amber.thin' : 'thin'));
  }

  /** Một dòng đề cương: bấm để xem nguồn, tiên quyết, Làm, Hiểu. */
  function outlineItem(t, idx, sid, byId, onStatus) {
    const S = LT.store;
    const cur = () => S.topic(t.id).status || 'none';
    const chip = h('span.chip.' + cur(), STATUS[cur()]);
    const btns = h('div.seg', Object.entries(STATUS).map(([k, l]) =>
      h('button' + (cur() === k ? '.on' : ''), { type: 'button', onclick: () => {
        S.setTopicStatus(t.id, k);
        chip.className = 'chip ' + k; chip.textContent = STATUS[k];
        [...btns.children].forEach((b, i) => b.classList.toggle('on', Object.keys(STATUS)[i] === k));
        onStatus && onStatus();
      } }, l)));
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
      h('summary', h('span.mono.dim', String(idx)), h('span.t', t.title), h('span.spacer'),
        cpDone ? h('span.mono.st-done', { title: 'Checkpoint đã tick' }, `✓${cpDone}/${cps.length}`) : null,
        hasNote ? h('span.faint', { title: 'Có ghi chú' }, '✎') : null, chip,
        h('span.stars', { title: `Độ khó ${t.stars}/5` }, LT.stars(t.stars)), h('code.dim', t.id)),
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
    render(root, params) {
      const P = LT.progress, S = LT.store;
      const id = params.id || 'algo';
      const subject = LT.data.subjects.find((s) => s.id === id);
      const content = LT.data.content[id];
      const crumbs = h('div.crumbs', h('a', { href: '#roadmap' }, 'Roadmap'), h('span.sep', '/'), h('span', subject ? `${subject.code} · ${subject.name}` : id));
      if (!content) { root.append(crumbs, h('div.empty', 'Module này chưa có nội dung chi tiết.')); return; }
      this.title = subject?.name || content.title;

      const st = moduleStats(id);
      const mstat = (l, v, cls = '') => h('div', h('div.label', l), h('div.mono' + (cls ? '.' + cls : ''), { style: { fontSize: '15px', fontWeight: 700 } }, v));
      const act = P.minutesBySubject()[id] || { min: 0, last: null };
      const actStats = [mstat('Đã học', `${(act.min / 60).toFixed(1)}h`), mstat('Phiên gần nhất', act.last ? act.last.slice(5).split('-').reverse().join('/') : '—')];
      const outline = outlineTopics(content);
      const outlineOnly = !st.topics.length && outline.length > 0;
      // id → chủ đề (đề cương) của mọi môn, để hiện tên tiên quyết khác môn
      const olStats = h('div.mod-stats', { style: { marginTop: '12px' } });
      const paintOl = () => {
        const c = outlineCounts(outline);
        olStats.replaceChildren(mstat('Đang học', `${c.learning}`, 'st-learning'), mstat('Xong / miễn', `${c.done} / ${c.skip}`, 'st-done'),
          mstat('Tiến độ đề cương', LT.pct(outline.length ? (c.done + c.skip) / outline.length : 0)));
      };
      paintOl();
      const byId = {};
      for (const c of Object.values(LT.data.content)) for (const t of [...c.topics, ...outlineTopics(c)]) byId[t.id] = byId[t.id] || t;
      root.append(crumbs,
        h('div.page-head', h('h1', content.title), h('span.dim', content.title_en)),
        h('div.panel', h('div.mod-hero',
          h('div', LT.mdEl(content.summary)),
          outlineOnly ? h('div',
            h('div.row', h('span.label', { style: { margin: 0 } }, 'Roadmap dạng đề cương'), h('span.spacer'), h('span.chip.planned', 'Chưa soạn nội dung')),
            olStats,
            h('div.mod-stats', { style: { marginTop: '12px' } },
              mstat('Chủ đề', `${outline.length}`), mstat('Tầng', `${content.tiers.length}`),
              mstat('Mức đích', LEVEL[subject?.target] || '—'), mstat('Tiên quyết khác môn', `${outline.reduce((a, t) => a + (t.prereq || []).filter((p) => p.includes('·')).length, 0)}`), ...actStats),
            h('p.dim', { style: { fontSize: '12.5px', margin: '12px 0 0' } }, 'Bấm từng chủ đề để xem nguồn, tiên quyết, dòng Làm (đầu ra kiểm chứng được) và Hiểu (câu hỏi tự kiểm), và đổi trạng thái; "Mở trang chủ đề" để tick checkpoint, viết ghi chú, gắn phiên Focus. Tiến độ P của môn chỉ tính khi chủ đề đã có nội dung chi tiết.'))
          : h('div',
            h('div.row', h('span.label', { style: { margin: 0 } }, 'Tiến độ P'), h('span.spacer'), h('span.stat', LT.pct(st.P))),
            h('div', { style: { margin: '6px 0 12px' } }, LT.bar(st.P)),
            h('div.mod-stats',
              mstat('Chủ đề', `${st.topics.length}`), mstat('Giờ ước tính', `${st.hours}h`),
              mstat('Đang học', `${st.counts.learning}`, 'st-learning'), mstat('Xong / miễn', `${st.counts.done} / ${st.counts.skip}`, 'st-done'),
              ...actStats)))));

      const draw = h('div');
      // Khi nhiều bậc chung một nhãn rank (Toán: "Tầng A"…), nút nhảy dùng tên bậc cho khỏi trùng
      const rankDup = new Set(content.tiers.map((t) => t.rank)).size < content.tiers.length;
      const tierNav = h('div.row', content.tiers.map((tier) => h('button.btn.small.ghost', { type: 'button', title: tier.name, onclick: () => root.querySelector(`#tier-${tier.key}`)?.scrollIntoView({ behavior: 'smooth' }) }, h('span.rank.' + tier.color, rankDup ? tier.name : tier.rank))));
      const seg = h('div.seg', [['', 'Tất cả'], ['learning', 'Đang học'], ['none', 'Chưa học'], ['done', 'Xong']].map(([k, l]) =>
        h('button' + (filt.status === k ? '.on' : ''), { type: 'button', onclick: (e) => { filt.status = k; [...seg.children].forEach((b) => b.classList.toggle('on', b === e.currentTarget)); paint(); } }, l)));
      function paint() {
        draw.replaceChildren();
        for (const tier of content.tiers) {
          const tTopics = st.topics.filter((t) => t.tier === tier.key)
            .filter((t) => !filt.status || (S.topic(t.id).status || 'none') === filt.status || (filt.status === 'done' && S.topic(t.id).status === 'skip'));
          const tp = P.tierProgress(id, tier.key);
          const head = h('div.tier-head', h('span.rank.' + tier.color, tier.rank), h('h3', tier.name), h('span.dim.mono', { style: { fontSize: '12px' } }, tier.rating),
            h('span.spacer'), tier.locked ? h('span.faint', tier.note || 'chưa soạn nội dung')
              : [h('span.dim.mono', { style: { fontSize: '12px' } }, `${LT.pct(tp)} · ${st.topics.filter((t) => t.tier === tier.key).reduce((a, t) => a + t.hours, 0)}h`), h('div.tier-bar', LT.bar(tp, 'thin'))]);
          let body;
          if (tier.locked) {
            if (filt.status) continue;
            const items = tier.topics || [];
            body = items.some((x) => x && typeof x === 'object')
              ? h('div.outline-list', items.map((x) => (typeof x === 'object' ? outlineItem(x, outline.indexOf(x) + 1, id, byId, paintOl) : h('div.dim', x))))
              : h('ul.locked-list', items.map((x) => h('li', x)));
          }
          else if (!tTopics.length) { if (filt.status) continue; body = h('div.empty', 'Chưa có chủ đề.'); }
          else body = h('div.cards', tTopics.map(topicCard));
          draw.append(h('section.tier', { id: `tier-${tier.key}` }, head, body));
        }
        if (!draw.children.length) draw.append(h('div.empty', 'Không có chủ đề nào khớp bộ lọc.'));
      }
      if (outlineOnly) filt.status = '';
      paint();
      root.append(h('div.filters', outlineOnly ? null : seg, h('span.spacer'), tierNav), draw);
    },
  };
})();
