(function () {
  const LT = window.LT; const { h } = LT;

  const STATUS = { none: 'Chưa học', learning: 'Đang học', done: 'Xong', skip: 'Miễn' };

  LT.views.roadmap = {
    title: 'Roadmap',
    render(root) {
      const P = LT.progress, S = LT.store;
      const subjects = LT.data.subjects;
      const active = S.state.settings.activeSubject || 'algo';
      const content = LT.data.content[active];

      const picker = h('select', { onchange: (e) => { S.setSetting('activeSubject', e.target.value); LT.app.render(); } },
        subjects.map((s) => h('option', { value: s.id, selected: s.id === active, disabled: s.status !== 'ready' }, `${s.code} · ${s.name}${s.status !== 'ready' ? ' (đang soạn)' : ''}`)));

      root.append(h('div.row', h('h1', 'Roadmap'), h('span.spacer'), picker));
      if (!content) { root.append(h('div.empty', 'Môn này chưa có nội dung chi tiết.')); return; }

      const P_sub = P.subjectProgress(active);
      const topics = P.allTopics(active);
      const counts = { none: 0, learning: 0, done: 0, skip: 0 };
      topics.forEach((t) => counts[S.topic(t.id).status || 'none']++);
      const H = topics.reduce((a, t) => a + t.hours, 0);
      root.append(h('div.panel', h('div.row', h('b', content.title), h('span.dim', content.title_en)),
        LT.mdEl(content.summary),
        h('div.row', h('span', `Tiến độ P = ${LT.pct(P_sub)}`), h('span.dim', `${topics.length} chủ đề · ${H} giờ ước tính`),
          h('span.st-learning', `${counts.learning} đang học`), h('span.st-done', `${counts.done} xong`), h('span.st-skip', `${counts.skip} miễn`)),
        h('div.asciibar', LT.asciiBar(P_sub, 50))), h('div', { style: { height: '14px' } }));

      for (const tier of content.tiers) {
        const tTopics = topics.filter((t) => t.tier === tier.key);
        const head = h('div.tier-head', h('span.rank.' + tier.color, tier.rank), h('h3', { style: { margin: 0 } }, tier.name), h('span.dim', tier.rating),
          h('span.spacer'), tier.locked ? h('span.faint', 'chưa mở — vượt mục tiêu 1900') : h('span.dim', `${LT.pct(P.tierProgress(active, tier.key))} · ${tTopics.reduce((a, t) => a + t.hours, 0)}h`));
        const body = tier.locked
          ? h('ul.locked-list', tier.topics.map((x) => h('li', x)))
          : h('div.cards', tTopics.map((t) => {
            const st = S.topic(t.id).status || 'none';
            const unlocked = P.isUnlocked(t);
            const pr = P.topicProgress(t);
            const missing = (t.prereq || []).filter((p) => !['done', 'skip'].includes(S.topic(p).status)).map((p) => P.topicById(p)?.title || p);
            return h('div.card.' + st + (unlocked || st !== 'none' ? '' : '.locked'), { onclick: () => { location.hash = `#/topic/${t.id}`; }, title: missing.length ? 'Cần học trước: ' + missing.join(', ') : '' },
              h('div.row', h('span.t', t.title), h('span.spacer'), h('span.stars', LT.stars(t.stars))),
              h('div.en', t.title_en),
              h('div.row', h('span.st-' + st, STATUS[st]), h('span.spacer'), h('span.dim', `${t.hours}h · ${t.problems.length} bài`)),
              LT.bar(pr, st === 'learning' ? 'amber' : ''));
          }));
        root.append(h('div.tier', head, body));
      }
    },
  };
})();
