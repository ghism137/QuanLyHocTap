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
        h('div.page-head', h('h1', 'Roadmap'), h('span.dim', `${subjects.length} module · lộ trình ${LT.data.schedule.phases.reduce((a, p) => a + p.weeks, 0)} tuần`)),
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

  function moduleCard(s) {
    const P = LT.progress;
    const has = s.status === 'ready' && LT.data.content[s.id];
    const last = P.latestTest(s.id);
    const lvl = h('span.tag', { title: 'Mức cần đạt' }, `mục tiêu ${LEVEL[s.target] || 'L' + s.target}`);
    const test = last ? h('span.tag', { title: `Kiểm tra gần nhất ${last.date}` }, `c = ${last.c}`) : null;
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
      const pace = P.pace(id);
      const mstat = (l, v, cls = '') => h('div', h('div.label', l), h('div.mono' + (cls ? '.' + cls : ''), { style: { fontSize: '15px', fontWeight: 700 } }, v));
      root.append(crumbs,
        h('div.page-head', h('h1', content.title), h('span.dim', content.title_en)),
        h('div.panel', h('div.mod-hero',
          h('div', LT.mdEl(content.summary)),
          h('div',
            h('div.row', h('span.label', { style: { margin: 0 } }, 'Tiến độ P'), h('span.spacer'), h('span.stat', LT.pct(st.P))),
            h('div', { style: { margin: '6px 0 12px' } }, LT.bar(st.P)),
            h('div.mod-stats',
              mstat('Chủ đề', `${st.topics.length}`), mstat('Giờ ước tính', `${st.hours}h`),
              mstat('Đang học', `${st.counts.learning}`, 'st-learning'), mstat('Xong / miễn', `${st.counts.done} / ${st.counts.skip}`, 'st-done'),
              mstat('Kỳ vọng E', LT.pct(pace.E)), mstat('Nhịp (rho)', pace.rho == null ? '—' : pace.rho.toFixed(2)))))));

      const draw = h('div');
      const tierNav = h('div.row', content.tiers.map((tier) => h('button.btn.small.ghost', { type: 'button', onclick: () => root.querySelector(`#tier-${tier.key}`)?.scrollIntoView({ behavior: 'smooth' }) }, h('span.rank.' + tier.color, tier.rank))));
      const seg = h('div.seg', [['', 'Tất cả'], ['learning', 'Đang học'], ['none', 'Chưa học'], ['done', 'Xong']].map(([k, l]) =>
        h('button' + (filt.status === k ? '.on' : ''), { type: 'button', onclick: (e) => { filt.status = k; [...seg.children].forEach((b) => b.classList.toggle('on', b === e.currentTarget)); paint(); } }, l)));
      function paint() {
        draw.replaceChildren();
        for (const tier of content.tiers) {
          const tTopics = st.topics.filter((t) => t.tier === tier.key)
            .filter((t) => !filt.status || (S.topic(t.id).status || 'none') === filt.status || (filt.status === 'done' && S.topic(t.id).status === 'skip'));
          const tp = P.tierProgress(id, tier.key);
          const head = h('div.tier-head', h('span.rank.' + tier.color, tier.rank), h('h3', tier.name), h('span.dim.mono', { style: { fontSize: '12px' } }, tier.rating),
            h('span.spacer'), tier.locked ? h('span.faint', 'chưa mở — vượt mục tiêu 1900')
              : [h('span.dim.mono', { style: { fontSize: '12px' } }, `${LT.pct(tp)} · ${st.topics.filter((t) => t.tier === tier.key).reduce((a, t) => a + t.hours, 0)}h`), h('div.tier-bar', LT.bar(tp, 'thin'))]);
          let body;
          if (tier.locked) { if (filt.status) continue; body = h('ul.locked-list', tier.topics.map((x) => h('li', x))); }
          else if (!tTopics.length) { if (filt.status) continue; body = h('div.empty', 'Chưa có chủ đề.'); }
          else body = h('div.cards', tTopics.map(topicCard));
          draw.append(h('section.tier', { id: `tier-${tier.key}` }, head, body));
        }
        if (!draw.children.length) draw.append(h('div.empty', 'Không có chủ đề nào khớp bộ lọc.'));
      }
      paint();
      root.append(h('div.filters', seg, h('span.spacer'), tierNav), draw);
    },
  };
})();
