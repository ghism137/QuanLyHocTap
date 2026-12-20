(function () {
  const LT = window.LT; const { h } = LT;

  const PSTATUS = [
    ['todo', 'Chưa làm'], ['doing', 'Đang làm'], ['ac', 'AC'], ['hint', 'AC nhờ gợi ý'], ['redo', 'Cần làm lại'], ['skip', 'Bỏ qua'],
  ];
  const PCLASS = { todo: 'st-none', doing: 'st-learning', ac: 'st-done', hint: 'amber', redo: 'red', skip: 'st-skip' };
  let lastTab = {};

  /** Tiên quyết thành link; chủ đề ở môn khác ghi kèm mã môn */
  function prereqLinks(t) {
    const P = LT.progress;
    const own = P.subjectOfTopic(t.id);
    return (t.prereq || []).map((raw) => {
      const id = P.prereqId(raw); const x = P.topicById(id);
      if (!x) return raw;
      const sid = P.subjectOfTopic(id);
      const code = sid !== own ? LT.data.subjects.find((s) => s.id === sid)?.code : null;
      return h('a', { href: `#topic-${id}` }, code ? `${code} · ${x.title}` : x.title);
    });
  }

  /** Tổng quan của chủ đề đề cương: nguồn, tiên quyết, dòng Làm và Hiểu */
  function outlineOverview(t, sub) {
    const prereq = prereqLinks(t);
    const row = (label, ...v) => h('div.ol-row', h('span.label', label), h('div', ...v));
    return h('div',
      h('div.panel', { style: { marginBottom: '12px' } }, h('p', { style: { margin: 0 } }, 'Chủ đề này mới có ', h('b', 'đề cương'),
        ': chưa có phần kiến thức, dạng bài và bài tập chi tiết. Vẫn theo dõi được: tick hai checkpoint (Làm, Hiểu) kèm bằng chứng, viết ghi chú, gắn phiên Focus và hỏi Claude. Khi chủ đề có nội dung chi tiết, trạng thái, checkpoint và ghi chú vẫn giữ nguyên.')),
      h('div.ol-body',
        t.src ? row('Nguồn', t.src) : null,
        row('Tiên quyết', prereq.length ? prereq.flatMap((x, i) => (i ? [', ', x] : [x])) : h('span.dim', 'không')),
        t.languages?.length ? row('Ngôn ngữ', langLabel(sub, t)) : null,
        t.practice ? row('Làm', LT.mdEl(t.practice)) : null,
        t.understand ? row('Hiểu', LT.mdEl(t.understand)) : null));
  }

  function overview(t) {
    const prereq = prereqLinks(t);
    return h('div',
      prereq.length ? h('p.dim', 'Tiên quyết: ', prereq.flatMap((x, i) => (i ? [', ', x] : [x]))) : null,
      h('h2', 'Mục tiêu'), h('ol.md', (t.goals || []).map((g) => h('li', LT.mdInlineEl(g)))),
      h('h2.prose-h', 'Kiến thức'), LT.mdEl(t.knowledge),
      t.tips?.length ? [h('h2.prose-h', 'Gợi ý học'), h('ul.md', t.tips.map((x) => h('li', LT.mdInlineEl(x))))] : null,
      t.insights?.length ? [h('h2.prose-h', 'Insight & lỗi hay gặp'), h('ul.md', t.insights.map((x) => h('li', LT.mdInlineEl(x))))] : null,
      t.refs?.length ? [h('h2.prose-h', 'Tài liệu'), h('ul.md', t.refs.map((r) => h('li', LT.safeUrl(r.url) ? h('a', { href: r.url, target: '_blank', rel: 'noopener' }, r.title) : r.title)))] : null);
  }

  function problemRow(p, onChange) {
    const S = LT.store;
    const st = S.problem(p.pid);
    const sel = h('select', { onchange: (e) => { S.setProblem(p.pid, { status: e.target.value }); onChange(); } },
      PSTATUS.map(([v, l]) => h('option', { value: v, selected: (st.status || 'todo') === v }, l)));
    sel.className = PCLASS[st.status || 'todo'];
    const wa = h('input', { type: 'number', min: 0, value: st.wa || 0, style: { width: '56px' }, title: 'Số lần nộp sai',
      onchange: (e) => S.setProblem(p.pid, { wa: Number(e.target.value) || 0 }) });
    const link = h('input', { type: 'url', placeholder: 'link submission', value: st.link || '', style: { width: '100%' },
      onchange: (e) => S.setProblem(p.pid, { link: e.target.value.trim() }) });
    const name = LT.safeUrl(p.url) ? h('a', { href: p.url, target: '_blank', rel: 'noopener' }, p.name) : p.name;
    return h('tr', h('td', p.core ? h('b', { title: 'Bài cốt lõi' }, '● ') : '  ', name), h('td', h('span.tag.src', p.src)), h('td', p.pattern || ''),
      h('td.stars', LT.stars(p.stars).slice(0, 5)), h('td', sel), h('td', wa), h('td', { style: { minWidth: '160px' } }, link),
      st.review ? h('td.dim', `ôn ${st.review.due}`) : h('td'));
  }

  function problemsTab(t, refresh, sub) {
    return h('div',
      h('p.dim', '● = bài cốt lõi (tính vào tiến độ). Trạng thái lưu theo bài: cùng một bài ở nhiều chủ đề dùng chung trạng thái. "AC nhờ gợi ý" và "Cần làm lại" tự vào hàng ôn sau 3 ngày.'),
      h('div.table-wrap', h('table', h('thead', h('tr', h('th', 'Bài'), h('th', 'Nguồn'), h('th', 'Dạng'), h('th', 'Độ khó'), h('th', 'Trạng thái'), h('th', 'WA'), h('th', 'Submission'), h('th', ''))),
        h('tbody', t.problems.map((p) => problemRow(p, refresh))))),
      h('p.faint', sub?.stars_note || 'Độ khó là ước lượng theo thang ★ của lộ trình (★★ ≈ 1200–1599, ★★★ ≈ 1600–1999).'));
  }

  function patternsTab(t) {
    if (!t.patterns?.length) return h('div.empty', 'Chủ đề này không chia dạng bài.');
    return h('div', t.patterns.map((p) => {
      const probs = t.problems.filter((x) => x.pattern === p.id);
      return h('div.pattern', h('div', h('span.pid', p.id), h('b', p.name)),
        h('div.kv', h('span.k', 'Dấu hiệu'), LT.mdInlineEl(p.signs), h('span.k', 'Hướng giải'), LT.mdInlineEl(p.approach),
          h('span.k', 'Bài'), h('span', probs.length ? probs.flatMap((x, i) => [i ? ', ' : '', LT.safeUrl(x.url) ? h('a', { href: x.url, target: '_blank', rel: 'noopener' }, x.name) : x.name]) : h('span.dim', '—'))));
    }));
  }

  function checkpointsTab(t, refresh) {
    const S = LT.store;
    return h('div',
      h('p.dim', 'Chỉ tick khi đã có đầu ra kiểm chứng được. Ghi bằng chứng (link, ảnh, ghi chú) vào ô bên dưới.'),
      t.checkpoints.map((c) => {
        const st = S.checkpoint(t.id, c.id);
        return h('div.cp' + (st.done ? '.done' : ''),
          h('input', { type: 'checkbox', checked: !!st.done, onchange: (e) => { S.setCheckpoint(t.id, c.id, { done: e.target.checked }); refresh(); } }),
          h('div', h('div.cp-text', h('b', c.id + ' · '), LT.mdInlineEl(c.text)),
            h('div.cp-meta', h('span.dim', `Bằng chứng: ${c.evidence || ''}`), st.date ? h('span.green', `✓ ${st.date}`) : null),
            h('div.cp-meta', h('input', { type: 'text', placeholder: 'link / mô tả bằng chứng', value: st.evidence || '', onchange: (e) => S.setCheckpoint(t.id, c.id, { evidence: e.target.value }) }))));
      }));
  }

  // Ngôn ngữ lấy từ `languages` của chủ đề, nếu không có thì của môn (LT.langsOf, js/util.js)
  const LANG_NAME = LT.LANGS;
  const langLabel = (sub, t) => LT.langsOf(sub, t).map((l) => LANG_NAME[l]).join(' / ');

  function langTab(t, sub) {
    const langs = LT.langsOf(sub, t);
    return h('div',
      t.implement?.length ? [h('h2', `Cài đặt tay (${langs.map((l) => LANG_NAME[l]).join(' và ')})`), h('ul.md', t.implement.map((x) => h('li', LT.mdInlineEl(x))))] : null,
      h('div.grid' + (langs.length > 1 ? '.g2' : ''),
        langs.map((l) => h('div.panel', h('h3', LANG_NAME[l]), t.lang?.[l] ? LT.mdEl(t.lang[l]) : h('div.dim', '—')))));
  }

  function notesTab(t) {
    const S = LT.store;
    const preview = LT.mdEl(S.note(t.id) || '*Chưa có ghi chú.*');
    const save = LT.debounce((v) => { S.setNote(t.id, v); preview.innerHTML = LT.md(v || '*Chưa có ghi chú.*'); }, 700);
    const ta = h('textarea', { placeholder: 'Ghi chú Markdown + LaTeX ($...$). Tự lưu.', oninput: (e) => save(e.target.value) });
    ta.value = S.note(t.id);
    return h('div.grid.g2', h('div', h('div.label', 'Soạn'), ta), h('div', h('div.label', 'Xem trước'), h('div.panel', preview)));
  }

  function askTab(t) {
    const out = h('div.ask-out.md', h('span.dim', 'Câu trả lời hiện ở đây.'));
    let lastText = '';
    let ctrl = null;
    const input = h('textarea', { placeholder: 'Đoạn cần giải thích / lời giải của bạn / tên bài cần gợi ý', style: { minHeight: '110px' } });
    const probSel = h('select', t.problems.map((p) => h('option', { value: p.name }, p.name)));
    const status = h('span.dim');
    const saveBtn = h('button.btn.small', { disabled: true, onclick: () => { LT.store.appendNote(t.id, `---\n**Claude (${new Date().toLocaleString('vi-VN')})**\n\n${lastText}`); LT.toast('Đã lưu vào ghi chú'); } }, 'Lưu vào ghi chú');

    async function run(kind, extra, level) {
      if (ctrl) ctrl.abort();
      ctrl = new AbortController();
      out.innerHTML = ''; out.append(h('span.dim', 'Đang hỏi Claude…'));
      saveBtn.disabled = true; status.textContent = '';
      try {
        const text = await LT.claude.ask(kind, t, extra, level, (txt) => { lastText = txt; out.innerHTML = LT.md(txt); }, ctrl.signal);
        lastText = text; out.innerHTML = LT.md(text); saveBtn.disabled = false;
      } catch (e) {
        out.innerHTML = '';
        out.append(h('span.red', e?.code === 'not_available' || e?.code === 'not_granted' ? 'Hỏi Claude chỉ chạy khi mở trang trên claude.ai và đã cấp quyền.' : e?.code === 'rate_limited' ? 'Đang bị giới hạn tần suất, thử lại sau ít phút.' : `Lỗi: ${e?.message || e}`));
      }
    }
    LT.claude.getSample().then((s) => { if (!s) status.textContent = 'Không khả dụng ở chế độ local (cần mở trên claude.ai).'; });

    return h('div',
      h('p.dim', 'Mỗi nút gửi kèm nội dung chủ đề và thang L0–L3. Gợi ý chia 3 cấp để không lộ lời giải ngay.'), status,
      h('div.row', { style: { margin: '8px 0' } },
        h('button.btn', { onclick: () => run('explain', input.value.trim()) }, 'Giải thích lại'),
        h('button.btn', { onclick: () => run('quiz') }, 'Ra đề kiểm tra'),
        h('button.btn', { onclick: () => { if (!input.value.trim()) return LT.toast('Dán lời giải vào ô trước'); run('grade', input.value.trim()); } }, 'Chấm lời giải (L0–L3)')),
      t.problems.length ? h('div.row', { style: { margin: '8px 0' } }, h('span.dim', 'Gợi ý cho bài'), probSel,
        [1, 2, 3].map((lv) => h('button.btn.small', { onclick: () => run('hint', input.value.trim() || probSel.value, lv) }, `cấp ${lv}`)))
        : h('div.row', { style: { margin: '8px 0' } }, h('span.dim', 'Gợi ý cho phần Làm (hoặc đoạn trong ô)'),
          [1, 2, 3].map((lv) => h('button.btn.small', { onclick: () => run('hint', input.value.trim() || t.practice || t.title, lv) }, `cấp ${lv}`))),
      input, out, h('div.row', { style: { marginTop: '8px' } }, saveBtn));
  }

  LT.views.topic = {
    title: 'Chủ đề',
    render(root, params) {
      const P = LT.progress, S = LT.store;
      const t = P.topicById(params.id);
      if (!t) { root.append(h('div.empty', 'Không tìm thấy chủ đề.')); return; }
      const sub = LT.data.content[P.subjectOfTopic(t.id)];
      const tier = sub.tiers.find((x) => x.key === t.tier);
      const st = S.topic(t.id).status || 'none';

      const prog = h('span');
      const progBar = h('div');
      const statusSel = h('select');
      const refreshHead = () => {
        const p = P.topicProgress(t);
        prog.textContent = `p = ${LT.pct(p)}`;
        progBar.replaceChildren(LT.bar(p));
        const cur = S.topic(t.id).status || 'none';
        statusSel.replaceChildren(...[['none', 'Chưa học'], ['learning', 'Đang học'], ['done', 'Xong'], ['skip', 'Miễn']].map(([v, l]) =>
          h('option', { value: v, selected: v === cur, disabled: v === 'done' && !P.canMarkDone(t) && cur !== 'done' }, l + (v === 'done' && !P.canMarkDone(t) ? ' (cần tick hết checkpoint)' : ''))));
      };
      statusSel.addEventListener('change', (e) => { S.setTopicStatus(t.id, e.target.value); refreshHead(); });
      refreshHead();

      const sid = P.subjectOfTopic(t.id);
      const subj = LT.data.subjects.find((x) => x.id === sid);
      this.title = t.title;
      prog.className = 'mono';
      root.append(
        h('div.crumbs', h('a', { href: '#roadmap' }, 'Roadmap'), h('span.sep', '/'), h('a', { href: `#module-${sid}` }, subj ? subj.name : sub.title),
          h('span.sep', '/'), h('a', { href: `#module-${sid}`, onclick: () => setTimeout(() => document.getElementById(`tier-${tier.key}`)?.scrollIntoView(), 50) }, tier.name)),
        h('div.topic-head',
          h('div.title', h('div.row', h('span.rank.' + tier.color, tier.rank), h('span.stars', { title: `Độ khó ${t.stars}/5` }, LT.stars(t.stars))),
            h('h1', t.title), h('div.dim', t.outline ? `Đề cương · chưa soạn nội dung chi tiết · ${t.checkpoints.length} checkpoint` : [t.title_en, ` · ${t.hours} giờ ước tính · ${t.problems.length} bài · ${t.checkpoints.length} checkpoint`])),
          h('div.topic-actions', prog, statusSel, h('button.btn.cta', { onclick: () => LT.app.go('focus', { topic: t.id, block: 'K2' }) }, LT.icon('play'), 'Focus chủ đề này'))),
        progBar);
      if (st === 'none' && !P.isUnlocked(t)) root.append(h('p.amber', 'Chưa đủ tiên quyết — vẫn xem và học được, nhưng nên học các chủ đề tiên quyết trước.'));

      const TABS = t.outline ? [['overview', 'Tổng quan'], ['checkpoints', 'Checkpoint'], ['notes', 'Ghi chú'], ['ask', 'Hỏi Claude']]
        : [['overview', 'Tổng quan'], ['patterns', 'Dạng bài'], ['problems', 'Bài tập'], ['checkpoints', 'Checkpoint'], ['lang', langLabel(sub, t)], ['notes', 'Ghi chú'], ['ask', 'Hỏi Claude']];
      const body = h('div');
      const tabBar = h('div.tabs');
      const show = (key) => {
        lastTab[t.id] = key;
        [...tabBar.children].forEach((b) => b.classList.toggle('active', b.dataset.k === key));
        const refresh = () => { refreshHead(); show(key); };
        const builders = { overview: () => (t.outline ? outlineOverview(t, sub) : overview(t)), patterns: () => patternsTab(t), problems: () => problemsTab(t, refresh, sub), checkpoints: () => checkpointsTab(t, refresh), lang: () => langTab(t, sub), notes: () => notesTab(t), ask: () => askTab(t) };
        body.replaceChildren(builders[key]());
      };
      TABS.forEach(([k, l]) => tabBar.append(h('button', { 'data-k': k, onclick: () => show(k) }, l)));
      root.append(tabBar, body);
      show(TABS.some(([k]) => k === lastTab[t.id]) ? lastTab[t.id] : 'overview');
    },
  };
})();
