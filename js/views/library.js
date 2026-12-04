(function () {
  const LT = window.LT; const { h } = LT;
  const SUBJ = { algo: 'Thuật toán', math: 'Toán', prog: 'Lập trình', sys: 'System Design', ml: 'ML/AI' };
  const TYPE = { book: 'Sách', course: 'Khoá học', site: 'Website', problems: 'Bộ bài', video: 'Video' };
  const filt = { q: '', subject: '', type: '', free: '', status: '' };

  LT.views.library = {
    title: 'Tài liệu',
    render(root) {
      const S = LT.store;
      const refs = LT.data.references;
      const tbody = h('tbody');
      const count = h('span.dim');
      const draw = () => {
        const q = filt.q.toLowerCase();
        const rows = refs.filter((r) => (!q || `${r.title} ${r.author} ${r.note}`.toLowerCase().includes(q))
          && (!filt.subject || r.subject.includes(filt.subject)) && (!filt.type || r.type === filt.type)
          && (!filt.free || String(r.free) === filt.free) && (!filt.status || (S.state.library[r.id] || 'none') === filt.status));
        count.textContent = `${rows.length}/${refs.length} tài liệu`;
        tbody.replaceChildren(...rows.map((r) => {
          const st = S.state.library[r.id] || '';
          const sel = h('select', { onchange: (e) => S.setLibrary(r.id, e.target.value || null) },
            [['', '—'], ['reading', 'Đang đọc'], ['done', 'Đã xong']].map(([v, l]) => h('option', { value: v, selected: v === st }, l)));
          return h('tr', h('td', LT.safeUrl(r.url) ? h('a', { href: r.url, target: '_blank', rel: 'noopener' }, r.title) : h('b', r.title), h('div.dim', r.author)),
            h('td', h('span.tag', TYPE[r.type] || r.type)), h('td', r.subject.map((s) => SUBJ[s] || s).join(', ')),
            h('td', r.free ? h('span.green', 'miễn phí') : h('span.dim', 'trả phí')), h('td', r.lang.toUpperCase()), h('td.dim', r.note || ''), h('td', sel));
        }));
      };
      const mk = (key, opts) => h('select', { onchange: (e) => { filt[key] = e.target.value; draw(); } }, opts.map(([v, l]) => h('option', { value: v, selected: filt[key] === v }, l)));
      root.append(h('div.page-head', h('h1', 'Thư viện tài liệu')),
        h('div.row', { style: { marginBottom: '10px' } },
          h('input', { type: 'text', placeholder: 'tìm tên, tác giả…', value: filt.q, oninput: (e) => { filt.q = e.target.value; draw(); } }),
          mk('subject', [['', 'Mọi nhóm'], ...Object.entries(SUBJ)]), mk('type', [['', 'Mọi loại'], ...Object.entries(TYPE)]),
          mk('free', [['', 'Miễn phí & trả phí'], ['true', 'Miễn phí'], ['false', 'Trả phí']]),
          mk('status', [['', 'Mọi trạng thái'], ['none', 'Chưa đọc'], ['reading', 'Đang đọc'], ['done', 'Đã xong']]), h('span.spacer'), count),
        h('div.panel', h('div.table-wrap', h('table', h('thead', h('tr', h('th', 'Tài liệu'), h('th', 'Loại'), h('th', 'Nhóm'), h('th', 'Giá'), h('th', 'Ngôn ngữ'), h('th', 'Dùng cho'), h('th', 'Trạng thái'))), tbody))),
        h('p.faint', 'Danh sách nằm trong content-src/references.yaml; thêm tài liệu bằng cách sửa file đó rồi chạy scripts/build_content.py.'));
      draw();
    },
  };
})();
