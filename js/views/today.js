(function () {
  const LT = window.LT; const { h } = LT;
  LT.views = LT.views || {};

  function topicLink(t) { return h('a', { href: `#/topic/${t.id}` }, t.title); }

  LT.views.today = {
    title: 'Hôm nay',
    render(root) {
      const P = LT.progress, A = LT.analytics, S = LT.store;
      const now = new Date();
      const tl = P.timeline(now);
      const target = P.targetMinutes(now);
      const todayList = A.lastDays(1, now);
      const doneMin = todayList.reduce((a, s) => a + (s.actual || 0), 0);
      const wk = A.metrics(A.lastDays(7, now));
      const weekTarget = P.weekTargetMinutes(now);
      const pace = P.pace('algo');

      const head = h('div.row', h('h1', `${LT.WEEKDAYS[now.getDay()]} ${now.toLocaleDateString('vi-VN')}`),
        h('span.tag', tl.week > 0 ? `Tuần ${tl.week}` : `Còn ${-tl.days} ngày tới ngày bắt đầu`),
        tl.phase ? h('span.tag', `${tl.phase.id} · ${tl.phase.name}`) : null,
        tl.isLight ? h('span.tag.amber', 'Tuần nhẹ · 50%') : null);

      const kpi = (label, value, sub, frac, cls) => h('div.panel', h('div.label', label), h('div.stat', value, sub ? h('small', ' ' + sub) : null), frac != null ? LT.bar(frac, cls) : null);
      const rhoTxt = pace.rho == null ? '—' : pace.rho.toFixed(2);
      const rhoCls = pace.rho == null ? '' : pace.rho >= 0.9 ? '' : pace.rho >= 0.7 ? 'amber' : 'red';
      const kpis = h('div.grid.g4',
        kpi('Hôm nay', LT.fmtMin(doneMin), `/ ${LT.fmtMin(target)}`, target ? doneMin / target : 0),
        kpi('7 ngày', `${wk.H.toFixed(1)}h`, `/ ${(weekTarget / 60).toFixed(0)}h`, weekTarget ? (wk.H * 60) / weekTarget : 0),
        kpi('Giờ hiệu dụng 7 ngày', `${wk.Heff.toFixed(1)}h`, wk.eff != null ? `hiệu suất ${LT.pct(wk.eff)}` : '', wk.eff, wk.eff != null && wk.eff < 0.6 ? 'red' : ''),
        kpi('Nhịp độ Thuật toán (rho)', rhoTxt, `P ${LT.pct(pace.P)} · kỳ vọng ${LT.pct(pace.E)}`, pace.rho != null ? Math.min(1, pace.rho) : null, rhoCls));

      // Chủ đề đang học / đề xuất
      const topics = P.allTopics('algo');
      const learning = topics.filter((t) => S.topic(t.id).status === 'learning');
      const next = topics.filter((t) => S.topic(t.id).status === 'none' && P.isUnlocked(t)).slice(0, 3);
      const focusTopic = learning[0] || next[0];

      // Khối học
      const blocks = P.todayBlocks(now);
      const blockDone = {};
      for (const s of todayList) blockDone[s.block] = (blockDone[s.block] || 0) + (s.actual || 0);
      const blockRows = blocks.length ? blocks.map((b) => {
        const d = blockDone[b.id] || 0;
        let suggestion;
        if (b.id === 'K1') suggestion = h('span.dim', 'Toán — theo checklist (nội dung web đang soạn)');
        else if (b.id === 'K4') suggestion = h('span.dim', 'Ôn bài đến hạn + ghi nhật ký lỗi');
        else suggestion = focusTopic ? topicLink(focusTopic) : h('span.dim', '—');
        const q = new URLSearchParams({ block: b.id, min: String(b.minutes) });
        if (focusTopic && b.id !== 'K1' && b.id !== 'K4') q.set('topic', focusTopic.id);
        return h('tr', h('td', h('b', b.id)), h('td', b.name), h('td', suggestion), h('td.num', `${LT.fmtMin(d)} / ${LT.fmtMin(b.minutes)}`),
          h('td', h('a.btn.small.primary', { href: `#/focus?${q}` }, '▶ Focus')));
      }) : [h('tr', h('td', { colspan: 5 }, h('span.dim', 'Hôm nay không có mục tiêu học (chỉnh trong Cài đặt).')))];
      const blockPanel = h('div.panel', h('div.panel-head', h('h2', 'Các khối hôm nay'), h('a.dim', { href: '#/settings' }, 'chỉnh lịch')),
        h('table', h('thead', h('tr', h('th', 'Khối'), h('th', 'Nội dung'), h('th', 'Gợi ý'), h('th.num', 'Đã / mục tiêu'), h('th', ''))), h('tbody', blockRows)));

      const learnPanel = h('div.panel', h('h2', learning.length ? 'Đang học' : 'Đề xuất bắt đầu'),
        (learning.length ? learning : next).map((t) => h('div', { style: { marginBottom: '10px' } },
          h('div.row', topicLink(t), h('span.stars', LT.stars(t.stars)), h('span.spacer'), h('span.dim', LT.pct(P.topicProgress(t)))),
          LT.bar(P.topicProgress(t)))),
        !learning.length && !next.length ? h('div.empty', 'Không còn chủ đề nào mở khoá.') : null);

      // Ôn tập đến hạn
      const due = P.dueReviews(now);
      const duePanel = h('div.panel', h('h2', `Ôn đến hạn (${due.length})`),
        due.length ? h('table', h('tbody', due.map((p) => h('tr',
          h('td', LT.safeUrl(p.url) ? h('a', { href: p.url, target: '_blank', rel: 'noopener' }, p.name) : p.name), h('td', h('a.dim', { href: `#/topic/${p.topic.id}` }, p.topic.title)),
          h('td', h('button.btn.small.primary', { onclick: () => { S.reviewResult(p.pid, true); LT.toast('Đã lên mốc ôn tiếp theo'); } }, '✓ giải lại được'), ' ',
            h('button.btn.small.danger', { onclick: () => { S.reviewResult(p.pid, false); LT.toast('Hẹn ôn lại sau 3 ngày'); } }, '✗ chưa'))))))
          : h('div.dim', 'Không có bài nào đến hạn.'));

      const sug = A.suggestions(now).slice(0, 3);
      const sugPanel = h('div.panel', h('div.panel-head', h('h2', 'Gợi ý điều chỉnh'), h('a.dim', { href: '#/stats' }, 'xem thống kê')),
        sug.map((s) => h('div.suggest.' + s.kind, s.text)));

      const sessPanel = h('div.panel', h('h2', 'Phiên hôm nay'),
        todayList.length ? h('table', h('tbody', todayList.map((s) => h('tr',
          h('td', new Date(s.start).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })), h('td', s.block || ''),
          h('td', s.topic ? (LT.progress.topicById(s.topic)?.title || s.topic) : ''), h('td.num', LT.fmtMin(s.actual || 0)),
          h('td', s.completed ? h('span.green', `🌳 ${s.focus ? s.focus + '/5' : ''}`) : h('span.red', '🥀 bỏ ngang')))))) : h('div.dim', 'Chưa có phiên nào. Bấm ▶ Focus để bắt đầu.'));

      root.append(head, kpis, h('div', { style: { height: '12px' } }), blockPanel, h('div', { style: { height: '12px' } }),
        h('div.grid.g2', learnPanel, duePanel), h('div', { style: { height: '12px' } }), h('div.grid.g2', sugPanel, sessPanel));
    },
  };
})();
