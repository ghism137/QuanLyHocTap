(function () {
  const LT = window.LT; const { h } = LT;

  LT.views.config = {
    title: 'Cài đặt',
    render(root) {
      const S = LT.store; const st = S.state.settings;

      // Lịch theo ngày
      const order = [1, 2, 3, 4, 5, 6, 0];
      const total = h('b');
      const calcTotal = () => { total.textContent = LT.fmtMin(order.reduce((a, d) => a + Number(st.dailyMinutes[String(d)] || 0), 0)); };
      const dayInputs = order.map((d) => h('div', h('div.label', LT.WEEKDAYS[d]),
        h('input', { type: 'number', min: 0, max: 720, step: 15, value: st.dailyMinutes[String(d)] || 0, style: { width: '76px' },
          onchange: (e) => { st.dailyMinutes[String(d)] = Math.max(0, Number(e.target.value) || 0); S.touch('core'); calcTotal(); } })));
      calcTotal();

      const blockRows = st.blocks.map((b, i) => h('tr', h('td', h('b', b.id)),
        h('td', h('input', { type: 'text', value: b.name, onchange: (e) => { st.blocks[i].name = e.target.value; S.touch('core'); } })),
        h('td', h('input', { type: 'number', min: 5, max: 240, value: b.minutes, style: { width: '76px' }, onchange: (e) => { st.blocks[i].minutes = Number(e.target.value) || b.minutes; S.touch('core'); } }))));

      const presets = h('input', { type: 'text', value: st.focusPresets.join(', '), onchange: (e) => {
        const v = e.target.value.split(',').map((x) => Number(x.trim())).filter((x) => x >= 5 && x <= 180);
        if (v.length) S.setSetting('focusPresets', v); else LT.toast('Danh sách không hợp lệ');
      } });

      const fileIn = h('input', { type: 'file', accept: 'application/json', style: { display: 'none' }, onchange: async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try { S.importJSON(await f.text()); LT.toast('Đã nhập dữ liệu'); LT.app.render(); }
        catch (err) { LT.toast('Không nhập được: ' + err.message); }
      } });
      // Tải file bị chặn trong khung artifact của claude.ai → luôn có thêm nút sao chép và ô hiển thị JSON.
      const exportBox = h('textarea', { readonly: true, style: { display: 'none', minHeight: '120px', marginTop: '8px' } });
      const exportBtn = h('button.btn', { onclick: () => {
        try {
          const blob = new Blob([S.exportJSON()], { type: 'application/json' });
          const a = h('a', { href: URL.createObjectURL(blob), download: `quanlyhoctap-${LT.dayKey()}.json` });
          document.body.append(a); a.click(); a.remove();
        } catch { /* bị chặn: dùng nút sao chép */ }
      } }, '⇩ Tải JSON');
      const copyBtn = h('button.btn', { onclick: async () => {
        const text = S.exportJSON();
        exportBox.value = text; exportBox.style.display = 'block';
        try { await navigator.clipboard.writeText(text); LT.toast('Đã sao chép JSON — dán vào một file .json để lưu'); }
        catch { exportBox.select(); LT.toast('Không sao chép tự động được: chọn nội dung trong ô và sao chép tay'); }
      } }, '⧉ Sao chép JSON');

      root.append(h('h1', 'Cài đặt'),
        h('div.grid.g2',
          h('div.panel', h('h2', 'Lịch học'),
            h('div.row', h('div', h('div.label', 'Ngày bắt đầu lộ trình'), h('input', { type: 'date', value: st.startDate, onchange: (e) => { S.setSetting('startDate', e.target.value); } })),
              h('div', h('div.label', 'Tuần nhẹ (50%) mỗi … tuần'), h('input', { type: 'number', min: 0, max: 12, value: st.lightWeekEvery, style: { width: '70px' }, onchange: (e) => S.setSetting('lightWeekEvery', Number(e.target.value) || 0) })),
              h('div', h('div.label', 'Số tuần dự kiến cho Thuật toán'), h('input', { type: 'number', min: 4, max: 200, value: st.plannedWeeks?.algo || 40, style: { width: '70px' }, onchange: (e) => S.setSetting('plannedWeeks', { ...st.plannedWeeks, algo: Number(e.target.value) || 40 }) }))),
            h('hr'), h('div.label', 'Số phút mục tiêu mỗi ngày (0 = nghỉ)'), h('div.row', dayInputs), h('p', 'Tổng mỗi tuần: ', total),
            h('p.faint', 'Học suốt đời, không gò vào một ngày kiểm tra cố định: chỉnh số phút theo sức của từng giai đoạn.')),
          h('div.panel', h('h2', 'Khối học & timer'),
            h('table', h('thead', h('tr', h('th', 'Khối'), h('th', 'Tên'), h('th', 'Phút (ngày đầy đủ)'))), h('tbody', blockRows)),
            h('p.dim', 'Trang Hôm nay co giãn các khối theo số phút mục tiêu của ngày.'),
            h('div.label', 'Thời lượng gợi ý cho Focus (phút, cách nhau bởi dấu phẩy)'), presets,
            h('div', { style: { height: '10px' } }),
            h('div.label', 'Trọng số α giữa checkpoint và bài tập trong tiến độ chủ đề'),
            h('input', { type: 'number', min: 0, max: 1, step: 0.05, value: st.alpha ?? 0.6, style: { width: '76px' }, onchange: (e) => S.setSetting('alpha', LT.clamp(Number(e.target.value), 0, 1)) }))),
        h('div', { style: { height: '12px' } }),
        h('div.grid.g2',
          h('div.panel', h('h2', 'Hướng nghề'),
            h('select', { onchange: (e) => S.setSetting('career', e.target.value) }, [['both', 'Chưa chọn — trọng số đều'], ['ai', 'AI Engineer'], ['de', 'Data Engineer']].map(([v, l]) => h('option', { value: v, selected: st.career === v }, l))),
            h('p.dim', 'Ảnh hưởng tới trọng số w_m khi tính độ ưu tiên ở màn Kiểm tra.'),
            h('h2', 'Giao diện'),
            h('select', { onchange: (e) => { S.setSetting('theme', e.target.value); LT.app.applyTheme(); } }, [['dark', 'Tối'], ['light', 'Sáng']].map(([v, l]) => h('option', { value: v, selected: st.theme === v }, l)))),
          h('div.panel', h('h2', 'Dữ liệu'),
            h('p', 'Đang lưu: ', S.mode === 'sync' ? h('b.green', 'đồng bộ theo tài khoản claude.ai') : h('b.amber', 'chỉ trong trình duyệt này (localStorage)')),
            h('p.dim', 'Nên xuất JSON định kỳ để sao lưu. Nhập JSON sẽ ghi đè toàn bộ dữ liệu hiện tại.'),
            h('div.row', exportBtn, copyBtn, h('button.btn', { onclick: () => fileIn.click() }, '⇧ Nhập JSON'), fileIn), exportBox,
            h('hr'),
            LT.confirmButton('Xoá toàn bộ dữ liệu', 'Bấm lần nữa để xoá vĩnh viễn', () => { S.importJSON(JSON.stringify({ app: 'QuanLyHocTap', docs: { core: {}, notes: {} } })); LT.toast('Đã xoá dữ liệu'); LT.app.render(); }, 'btn.danger'))));
    },
  };
})();
