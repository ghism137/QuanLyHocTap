/* Cây và khu rừng vẽ bằng SVG — dùng ở màn Rừng và Focus.
 * Màu lấy từ biến CSS (--leaf, --trunk, --grass…) nên tự đổi theo theme sáng/tối.
 * Mỗi phiên học là một cây: loài theo khối học, kích thước theo số phút, phiên bỏ ngang là cây chết. */
(function () {
  const LT = window.LT; const s = LT.svg;

  const SPECIES = ['pine', 'round', 'cypress', 'bush'];
  const SPECIES_NAME = { pine: 'Thông', round: 'Sồi', cypress: 'Bách', bush: 'Bụi quả' };

  /** Loài cây cố định theo id khối (K1 → thông, K2 → sồi, K3 → bách, K4 → bụi quả, …) */
  function speciesOf(blockId) {
    const m = /(\d+)/.exec(blockId || '');
    const n = m ? Number(m[1]) - 1 : [...String(blockId || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
    return SPECIES[((n % SPECIES.length) + SPECIES.length) % SPECIES.length];
  }

  // Hình cây: gốc ở (0,0), cao khoảng 100 đơn vị, hướng lên là y âm. Nửa phải tối hơn để có khối.
  function shapes(sp) {
    if (sp === 'pine') return [
      s('rect', { class: 'tr-trunk', x: -4, y: -20, width: 8, height: 20 }),
      s('polygon', { class: 'tr-leaf', points: '-30,-17 30,-17 0,-58' }), s('polygon', { class: 'tr-leaf2', points: '0,-17 30,-17 0,-58' }),
      s('polygon', { class: 'tr-leaf', points: '-24,-40 24,-40 0,-80' }), s('polygon', { class: 'tr-leaf2', points: '0,-40 24,-40 0,-80' }),
      s('polygon', { class: 'tr-leaf', points: '-17,-62 17,-62 0,-100' }), s('polygon', { class: 'tr-leaf2', points: '0,-62 17,-62 0,-100' }),
    ];
    if (sp === 'round') return [
      s('rect', { class: 'tr-trunk', x: -4, y: -36, width: 8, height: 36 }),
      s('circle', { class: 'tr-leaf2', cx: 0, cy: -62, r: 30 }),
      s('circle', { class: 'tr-leaf', cx: -7, cy: -68, r: 22 }),
    ];
    if (sp === 'cypress') return [
      s('rect', { class: 'tr-trunk', x: -3.5, y: -16, width: 7, height: 16 }),
      s('ellipse', { class: 'tr-leaf2', cx: 0, cy: -57, rx: 16, ry: 44 }),
      s('ellipse', { class: 'tr-leaf', cx: -4, cy: -61, rx: 9, ry: 38 }),
    ];
    return [ // bush
      s('circle', { class: 'tr-leaf2', cx: -14, cy: -16, r: 15 }), s('circle', { class: 'tr-leaf2', cx: 14, cy: -16, r: 15 }),
      s('circle', { class: 'tr-leaf', cx: -1, cy: -30, r: 18 }),
      ...[[-8, -34], [7, -25], [-15, -15], [16, -13], [3, -42]].map(([cx, cy]) => s('circle', { class: 'tr-fruit', cx, cy, r: 2.8 })),
    ];
  }
  const sprout = () => [
    s('path', { class: 'tr-stem', d: 'M0 0 V-15' }),
    s('ellipse', { class: 'tr-leaf', cx: -7, cy: -15, rx: 7, ry: 3.5, transform: 'rotate(-25 -7 -15)' }),
    s('ellipse', { class: 'tr-leaf2', cx: 7, cy: -18, rx: 7, ry: 3.5, transform: 'rotate(25 7 -18)' }),
  ];
  const deadTree = () => [s('path', { class: 'tr-dead', d: 'M0 0 V-48 M0 -24 L-14 -38 L-20 -40 M0 -33 L12 -48 L18 -50 M0 -44 L-8 -58' })];

  /** <g> chứa một cây. growth 0..1 (Focus), scale để đặt vào ô đất. */
  function treeG({ species = 'round', growth = 1, dead = false, scale = 1, animate = false, delay = 0 } = {}) {
    const isSprout = !dead && growth < 0.12;
    const k = dead ? scale : isSprout ? scale * 1.7 : scale * (0.32 + 0.68 * Math.min(1, growth));
    const inner = s('g', { class: animate ? 'tree-anim' : null, style: animate ? `animation-delay:${delay}ms` : null },
      s('ellipse', { class: 'tr-shadow', cx: 0, cy: 0, rx: 24 * Math.max(k, scale * 0.6), ry: 7 * Math.max(k, scale * 0.6) }),
      s('g', { transform: `scale(${k.toFixed(3)})` }, dead ? deadTree() : isSprout ? sprout() : shapes(species)));
    return inner;
  }

  /** Một cây đứng riêng trên ụ đất (màn Focus) */
  function treeSvg(opts, width = 240) {
    const label = opts.dead ? 'Cây đã chết' : `Cây ${SPECIES_NAME[opts.species] || ''} đang lớn ${Math.round((opts.growth ?? 1) * 100)}%`;
    return s('svg', { class: 'tree-svg', viewBox: '-80 -122 160 140', width, height: Math.round(width * 140 / 160), role: 'img', 'aria-label': label },
      s('ellipse', { class: 'soil-mound', cx: 0, cy: 2, rx: 66, ry: 13 }),
      treeG({ ...opts, scale: 1 }));
  }

  /** Cây tí hon dùng làm biểu tượng (lịch tháng, chú giải) */
  function miniTree(species, dead = false, size = 14) {
    return s('svg', { viewBox: '-34 -104 68 108', width: size, height: size, 'aria-hidden': 'true' },
      s('g', null, dead ? deadTree() : shapes(species)));
  }

  function sessionTitle(sess) {
    const t = new Date(sess.start);
    const topic = sess.topic ? (LT.progress.topicById(sess.topic)?.title || sess.topic) : '';
    const parts = [
      `${LT.dayKey(t).slice(5).split('-').reverse().join('/')} ${t.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`,
      sess.block, topic, `${LT.fmtMin(sess.actual || 0)}`,
      sess.completed ? (sess.focus ? `tập trung ${sess.focus}/5` : '') : 'bỏ ngang',
      sess.manual ? 'ghi tay' : '',
    ];
    return parts.filter(Boolean).join(' · ');
  }

  /** Khu rừng isometric: mỗi phiên một cây, xếp từ giữa ra ngoài theo thứ tự thời gian. */
  function plot(sessions, { min = 4, label = '' } = {}) {
    const n = sessions.length;
    const N = Math.max(min, Math.ceil(Math.sqrt(n * 1.15)));
    const tw = 64, th = 32, top = 76, depth = 16;
    const W = N * tw + 10, H = top + N * th + depth + 8;
    const x0 = W / 2, y0 = top;
    const center = (i, j) => [x0 + ((i - j) * tw) / 2, y0 + ((i + j + 1) * th) / 2];
    const p = (...xy) => xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

    const root = s('svg', { class: 'forest-plot', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': label || `Khu rừng ${n} cây` });
    const L = [x0 - (N * tw) / 2, y0 + (N * th) / 2], B = [x0, y0 + N * th], R = [x0 + (N * tw) / 2, y0 + (N * th) / 2];
    root.append(
      s('polygon', { class: 'soil-l', points: p(L, B, [B[0], B[1] + depth], [L[0], L[1] + depth]) }),
      s('polygon', { class: 'soil-r', points: p(B, R, [R[0], R[1] + depth], [B[0], B[1] + depth]) }));
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const [cx, cy] = center(i, j);
      root.append(s('polygon', { class: 'grass' + ((i + j) % 2 ? ' alt' : ''), points: p([cx, cy - th / 2], [cx + tw / 2, cy], [cx, cy + th / 2], [cx - tw / 2, cy]) }));
    }

    // Ô gần tâm được trồng trước; nhiễu nhỏ cố định để rừng trông tự nhiên
    const mid = (N - 1) / 2;
    const cells = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) cells.push({ i, j, d: (i - mid) ** 2 + (j - mid) ** 2 + ((i * 7 + j * 13) % 5) * 0.07 });
    cells.sort((a, b) => a.d - b.d);
    const placed = sessions.map((sess, k) => ({ sess, k, ...cells[k] })).sort((a, b) => a.i + a.j - (b.i + b.j) || a.i - b.i);
    for (const it of placed) {
      const [cx, cy] = center(it.i, it.j);
      const sess = it.sess;
      const scale = LT.clamp(0.4 + (sess.actual || 0) / 240, 0.42, 0.8);
      const g = s('g', { class: 'tree-cell', transform: `translate(${cx.toFixed(1)} ${(cy + 2).toFixed(1)})` },
        s('title', null, sessionTitle(sess)),
        treeG({ species: speciesOf(sess.block), dead: !sess.completed, scale, animate: true, delay: Math.min(it.k * 40, 900) }));
      root.append(g);
    }
    return root;
  }

  LT.forest = { SPECIES, SPECIES_NAME, speciesOf, treeSvg, miniTree, plot, sessionTitle };
})();
