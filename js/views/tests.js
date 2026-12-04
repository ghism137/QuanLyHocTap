/* Bảng kiểm tra năng lực: nhập c_m bất kỳ lúc nào (không gò vào Chủ nhật), tự tính P_m. */
(function () {
  const LT = window.LT; const { h } = LT;

  LT.views.tests = {
    title: 'Kiểm tra',
    render(root) {
      const P = LT.progress, S = LT.store;
      const subjects = LT.data.subjects;
      const rows = subjects.map((s) => {
        const last = P.latestTest(s.id);
        return { s, last, pr: last ? P.priority(s, last.c) : null };
      });
      const ranked = rows.filter((r) => r.pr != null).sort((a, b) => b.pr - a.pr);

      root.append(h('div.page-head', h('h1', 'Kiểm tra năng lực')),
        h('p.dim', 'Làm bài kiểm tra bất cứ lúc nào bạn thấy cần (sau khi xong một chủ đề, hoặc định kỳ). Nhờ Claude ra đề và chấm trong tab Hỏi Claude của từng chủ đề, rồi nhập mức đạt c (0–3) ở đây.'),
        h('div.panel', h('div.kv', h('span.k', 'Công thức'), LT.mdInlineEl('$P_m = w_m \\cdot \\max(0,\\, t_m - c_m) \\cdot (1 + d_m)$ — môn hổng sâu, quan trọng và nằm ở gốc được học trước.'),
          h('span.k', 'Hướng nghề'), h('span', { ai: 'AI Engineer', de: 'Data Engineer', both: 'Chưa chọn (trọng số đều)' }[S.state.settings.career] + ' — đổi trong Hồ sơ'))),
        h('div', { style: { height: '12px' } }));

      if (ranked.length) root.append(h('div.panel', h('h2', 'Ưu tiên học tiếp'), h('ol', ranked.slice(0, 5).map((r) => h('li', h('b', r.s.code), ` ${r.s.name} — P = ${r.pr.toFixed(1)}`)))), h('div', { style: { height: '12px' } }));

      const tbody = h('tbody', rows.map(({ s, last, pr }) => {
        const c = h('input', { type: 'number', min: 0, max: 3, step: 0.1, style: { width: '64px' }, placeholder: 'c' });
        const date = h('input', { type: 'date', value: LT.dayKey() });
        const note = h('input', { type: 'text', placeholder: 'câu yếu / ghi chú', style: { width: '100%' } });
        const add = () => {
          const v = Number(c.value);
          if (c.value === '' || isNaN(v) || v < 0 || v > 3) return LT.toast('c phải trong khoảng 0–3');
          S.addTest({ subject: s.id, date: date.value, c: v, note: note.value.trim() });
          LT.toast(`Đã lưu điểm ${s.code}`); LT.app.render();
        };
        const hist = S.state.tests.filter((t) => t.subject === s.id).slice(-4).map((t) => `${t.date.slice(5)}: ${t.c}`).join(' · ');
        return h('tr', h('td', h('b', s.code)), h('td', s.name, s.status === 'ready' ? h('span.tag', { style: { marginLeft: '6px' } }, 'có nội dung') : null),
          h('td.num', s.target), h('td.num', last ? last.c : '—'), h('td.num', pr != null ? pr.toFixed(1) : '—'), h('td.dim', hist || '—'),
          h('td', h('div.row', c, date, h('button.btn.small', { onclick: add }, 'Lưu'))), h('td', note));
      }));
      root.append(h('div.panel', h('div.table-wrap', h('table', h('thead', h('tr', h('th', 'Mã'), h('th', 'Môn'), h('th.num', 't'), h('th.num', 'c gần nhất'), h('th.num', 'P'), h('th', 'Lịch sử'), h('th', 'Nhập điểm mới'), h('th', 'Ghi chú'))), tbody))));
    },
  };
})();
