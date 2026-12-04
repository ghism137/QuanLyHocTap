/* Cây và khu rừng vẽ bằng SVG — dùng ở màn Rừng, Focus, Lịch, Hồ sơ.
 * Màu lấy từ biến CSS (--leaf, --trunk, --grass… và --c1/--c2/--c3 theo nhóm màu .tc-*) nên tự đổi theo theme.
 * Mỗi phiên học là một cây: loài do người học chọn khi bắt đầu Focus (mặc định theo khối học),
 * kích thước theo số phút, phiên bỏ ngang là cây chết.
 * Bộ sưu tập: 7 màu × 3 loài (cây hoặc hoa). Không đổi id loài đã có: phiên cũ lưu id này. */
(function () {
  const LT = window.LT; const s = LT.svg;

  const COLORS = [
    { id: 'green', name: 'Xanh lá' },
    { id: 'red', name: 'Đỏ' },
    { id: 'orange', name: 'Cam' },
    { id: 'yellow', name: 'Vàng' },
    { id: 'pink', name: 'Hồng' },
    { id: 'purple', name: 'Tím' },
    { id: 'blue', name: 'Xanh dương' },
  ];
  // kind: tree | flower. pine/round/cypress/bush là 4 loài của bản đầu (giữ id).
  const TREES = [
    { id: 'round', name: 'Sồi', color: 'green', kind: 'tree' },
    { id: 'pine', name: 'Thông', color: 'green', kind: 'tree' },
    { id: 'cypress', name: 'Bách', color: 'green', kind: 'tree' },
    { id: 'maple', name: 'Phong đỏ', color: 'red', kind: 'tree' },
    { id: 'rose', name: 'Hoa hồng', color: 'red', kind: 'flower' },
    { id: 'tulip', name: 'Tulip', color: 'red', kind: 'flower' },
    { id: 'birch', name: 'Bạch dương thu', color: 'orange', kind: 'tree' },
    { id: 'bush', name: 'Bụi quýt', color: 'orange', kind: 'tree' },
    { id: 'marigold', name: 'Cúc vạn thọ', color: 'orange', kind: 'flower' },
    { id: 'ginkgo', name: 'Bạch quả', color: 'yellow', kind: 'tree' },
    { id: 'mai', name: 'Mai vàng', color: 'yellow', kind: 'tree' },
    { id: 'sunflower', name: 'Hướng dương', color: 'yellow', kind: 'flower' },
    { id: 'sakura', name: 'Anh đào', color: 'pink', kind: 'tree' },
    { id: 'peach', name: 'Hoa đào', color: 'pink', kind: 'tree' },
    { id: 'lotus', name: 'Sen hồng', color: 'pink', kind: 'flower' },
    { id: 'jacaranda', name: 'Phượng tím', color: 'purple', kind: 'tree' },
    { id: 'wisteria', name: 'Tử đằng', color: 'purple', kind: 'tree' },
    { id: 'lavender', name: 'Oải hương', color: 'purple', kind: 'flower' },
    { id: 'spruce', name: 'Vân sam xanh', color: 'blue', kind: 'tree' },
    { id: 'hydrangea', name: 'Cẩm tú cầu', color: 'blue', kind: 'flower' },
    { id: 'forgetmenot', name: 'Lưu ly', color: 'blue', kind: 'flower' },
  ];
  const BY_ID = Object.fromEntries(TREES.map((t) => [t.id, t]));
  const SPECIES = TREES.map((t) => t.id);
  const SPECIES_NAME = Object.fromEntries(TREES.map((t) => [t.id, t.name]));
  const LEGACY = ['pine', 'round', 'cypress', 'bush'];
  const valid = (id) => !!BY_ID[id];

  /** Loài mặc định theo số thứ tự khối (K1 → thông, K2 → sồi, K3 → bách, K4 → bụi quýt, …) — như bản đầu */
  function speciesOf(blockId) {
    const m = /(\d+)/.exec(blockId || '');
    const n = m ? Number(m[1]) - 1 : [...String(blockId || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
    return LEGACY[((n % LEGACY.length) + LEGACY.length) % LEGACY.length];
  }
  /** Loài mặc định của khối: chọn ở Lịch (settings.blocks[].tree), không có thì theo speciesOf */
  function blockTree(blockId) {
    const b = LT.store?.state.settings.blocks.find((x) => x.id === blockId);
    return b && valid(b.tree) ? b.tree : speciesOf(blockId);
  }
  /** Loài của một phiên: phiên mới lưu `tree`; phiên cũ (chưa có) giữ loài như bản đầu (theo số khối),
   *  để đổi cây mặc định của khối ở Lịch không làm đổi các cây đã trồng. */
  const treeOf = (sess) => (sess && valid(sess.tree) ? sess.tree : speciesOf(sess?.block));

  // ---------- hình vẽ ----------
  // Gốc ở (0,0), cao tối đa khoảng 100 đơn vị, hướng lên là y âm, bề ngang trong khoảng ±34.
  // Lớp: tr-c1/tr-c2 = màu của nhóm (sáng/tối), tr-c3 = điểm nhấn (nhuỵ, quả),
  //      tr-leaf/tr-leaf2 = lá xanh, tr-trunk/tr-branch = thân, tr-stem = cuống hoa.
  const C = (tag, cls, a) => s(tag, { class: cls, ...a });
  const trunk = (h, w = 8) => C('rect', 'tr-trunk', { x: -w / 2, y: -h, width: w, height: h });
  const stem = (d) => C('path', 'tr-stem', { d });
  const leafE = (cx, cy, rx, ry, rot, cls = 'tr-leaf') => C('ellipse', cls, { cx, cy, rx, ry, transform: `rotate(${rot} ${cx} ${cy})` });
  /** Hoa 5 cánh nhỏ */
  const blossom = (x, y, r, cls = 'tr-c1') => [
    ...[0, 72, 144, 216, 288].map((a) => C('circle', cls, { cx: +(x + Math.sin(a * Math.PI / 180) * r).toFixed(1), cy: +(y - Math.cos(a * Math.PI / 180) * r).toFixed(1), r: r * 0.85 })),
    C('circle', 'tr-c3', { cx: x, cy: y, r: r * 0.55 }),
  ];
  const ring = (x, y, n, rad, fn) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return fn(+(x + Math.cos(a) * rad).toFixed(1), +(y + Math.sin(a) * rad).toFixed(1), (a * 180) / Math.PI);
  });

  const SHAPES = {
    // ----- xanh lá -----
    pine: () => [trunk(20),
      C('polygon', 'tr-c1', { points: '-30,-17 30,-17 0,-58' }), C('polygon', 'tr-c2', { points: '0,-17 30,-17 0,-58' }),
      C('polygon', 'tr-c1', { points: '-24,-40 24,-40 0,-80' }), C('polygon', 'tr-c2', { points: '0,-40 24,-40 0,-80' }),
      C('polygon', 'tr-c1', { points: '-17,-62 17,-62 0,-100' }), C('polygon', 'tr-c2', { points: '0,-62 17,-62 0,-100' })],
    round: () => [trunk(36),
      C('circle', 'tr-c2', { cx: 0, cy: -62, r: 30 }), C('circle', 'tr-c1', { cx: -7, cy: -68, r: 22 })],
    cypress: () => [trunk(16, 7),
      C('ellipse', 'tr-c2', { cx: 0, cy: -57, rx: 16, ry: 44 }), C('ellipse', 'tr-c1', { cx: -4, cy: -61, rx: 9, ry: 38 })],
    // ----- đỏ -----
    maple: () => [trunk(34),
      C('circle', 'tr-c2', { cx: -17, cy: -56, r: 16 }), C('circle', 'tr-c2', { cx: 17, cy: -56, r: 16 }), C('circle', 'tr-c2', { cx: 0, cy: -72, r: 22 }),
      C('circle', 'tr-c1', { cx: -12, cy: -66, r: 13 }), C('circle', 'tr-c1', { cx: 4, cy: -82, r: 12 }), C('circle', 'tr-c1', { cx: 11, cy: -62, r: 9 })],
    rose: () => [stem('M0 0 V-50'), leafE(-9, -22, 9, 4, -30), leafE(9, -33, 9, 4, 30, 'tr-leaf2'),
      C('circle', 'tr-c2', { cx: 0, cy: -60, r: 15 }), C('circle', 'tr-c1', { cx: -2, cy: -62, r: 11 }),
      C('path', 'tr-swirl', { d: 'M-2 -62 m-5 0 a5 5 0 1 1 5 5 a3 3 0 1 1 3 -3' })],
    tulip: () => [stem('M0 0 V-48'), C('path', 'tr-leaf', { d: 'M0 -2 Q-18 -18 -12 -42 Q-6 -20 0 -10z' }), C('path', 'tr-leaf2', { d: 'M0 -2 Q16 -14 13 -36 Q6 -18 0 -10z' }),
      C('path', 'tr-c1', { d: 'M-13 -50 L-14 -74 L-6 -65 L0 -78 L6 -65 L14 -74 L13 -50 Q0 -42 -13 -50z' }),
      C('path', 'tr-c2', { d: 'M0 -78 L6 -65 L14 -74 L13 -50 Q6 -46 0 -46z' })],
    // ----- cam -----
    birch: () => [C('rect', 'tr-bark', { x: -4, y: -42, width: 8, height: 42 }),
      ...[[-10, 2], [-22, 3], [-33, 2]].map(([y, w]) => C('rect', 'tr-bark-mark', { x: -4, y, width: w + 1, height: 1.6 })),
      C('ellipse', 'tr-c2', { cx: 0, cy: -68, rx: 22, ry: 32 }), C('ellipse', 'tr-c1', { cx: -5, cy: -73, rx: 14, ry: 25 })],
    bush: () => [
      C('circle', 'tr-leaf2', { cx: -14, cy: -16, r: 15 }), C('circle', 'tr-leaf2', { cx: 14, cy: -16, r: 15 }), C('circle', 'tr-leaf', { cx: -1, cy: -30, r: 18 }),
      ...[[-8, -34], [7, -25], [-15, -15], [16, -13], [3, -42], [-4, -20]].map(([cx, cy]) => C('circle', 'tr-c1', { cx, cy, r: 3.6 }))],
    marigold: () => [stem('M0 0 V-46'), leafE(-9, -18, 9, 3.5, -25), leafE(9, -28, 9, 3.5, 25, 'tr-leaf2'),
      ...ring(0, -56, 10, 10, (x, y) => C('circle', 'tr-c2', { cx: x, cy: y, r: 6.5 })),
      ...ring(0, -56, 7, 5.5, (x, y) => C('circle', 'tr-c1', { cx: x, cy: y, r: 5 })),
      C('circle', 'tr-c1', { cx: 0, cy: -56, r: 5 })],
    // ----- vàng -----
    ginkgo: () => [trunk(40, 7),
      C('path', 'tr-c1', { d: 'M0 -38 L-32 -76 A40 40 0 0 1 32 -76 Z' }), C('path', 'tr-c2', { d: 'M0 -38 L0 -96 A40 40 0 0 1 32 -76 Z' }),
      C('path', 'tr-vein', { d: 'M0 -38 L-16 -90 M0 -38 L18 -88' })],
    mai: () => [C('path', 'tr-branch', { d: 'M0 0 V-38 M0 -38 L-18 -60 L-26 -66 M0 -38 L15 -64 L24 -70 M0 -46 L3 -84 M-18 -60 L-22 -78 M15 -64 L12 -86' }),
      ...[[-26, -66], [-22, -78], [-11, -52], [24, -70], [12, -86], [19, -58], [3, -84], [-6, -72], [8, -74]].flatMap(([x, y]) => blossom(x, y, 4.2))],
    sunflower: () => [stem('M0 0 V-60'), leafE(-11, -24, 11, 5, -25), leafE(11, -38, 11, 5, 25, 'tr-leaf2'),
      ...ring(0, -72, 12, 13, (x, y, a) => C('ellipse', 'tr-c1', { cx: x, cy: y, rx: 6.5, ry: 3, transform: `rotate(${a.toFixed(0)} ${x} ${y})` })),
      C('circle', 'tr-c3', { cx: 0, cy: -72, r: 9 })],
    // ----- hồng -----
    sakura: () => [trunk(34),
      C('circle', 'tr-c2', { cx: 0, cy: -62, r: 30 }), C('circle', 'tr-c1', { cx: -8, cy: -69, r: 21 }),
      ...[[-16, -58], [10, -72], [-4, -82], [18, -54], [-20, -74], [4, -50], [12, -88]].map(([cx, cy]) => C('circle', 'tr-c3', { cx, cy, r: 2.4 }))],
    peach: () => [C('path', 'tr-branch', { d: 'M0 0 V-30 Q-4 -40 -14 -50 L-28 -58 M-14 -50 L-12 -76 M0 -30 Q8 -44 20 -54 L28 -62 M20 -54 L16 -80 M2 -36 L0 -92' }),
      ...[[-28, -58], [-21, -54], [-12, -76], [-13, -64], [28, -62], [16, -80], [24, -46], [18, -66], [0, -92], [1, -78], [-2, -62], [8, -50]].flatMap(([x, y]) => blossom(x, y, 4.6))],
    lotus: () => [C('ellipse', 'tr-leaf2', { cx: 0, cy: -3, rx: 30, ry: 7 }), C('path', 'tr-leaf', { d: 'M-30 -3 A30 7 0 0 1 30 -3 L0 -3 Z' }),
      stem('M0 -3 V-18'),
      C('path', 'tr-c2', { d: 'M0 -18 Q-26 -24 -22 -42 Q-8 -34 0 -18z' }), C('path', 'tr-c2', { d: 'M0 -18 Q26 -24 22 -42 Q8 -34 0 -18z' }),
      C('path', 'tr-c1', { d: 'M0 -18 Q-16 -30 -10 -50 Q0 -38 0 -18z' }), C('path', 'tr-c1', { d: 'M0 -18 Q16 -30 10 -50 Q0 -38 0 -18z' }),
      C('path', 'tr-c1', { d: 'M0 -18 Q-8 -36 0 -58 Q8 -36 0 -18z' })],
    // ----- tím -----
    jacaranda: () => [C('path', 'tr-branch', { d: 'M0 0 V-34 L-14 -56 M0 -34 L14 -56 M0 -40 V-58' }),
      C('ellipse', 'tr-c2', { cx: 0, cy: -64, rx: 34, ry: 17 }), C('ellipse', 'tr-c1', { cx: -5, cy: -69, rx: 25, ry: 12 }),
      C('circle', 'tr-c1', { cx: 20, cy: -66, r: 7 }), C('circle', 'tr-c3', { cx: -14, cy: -70, r: 2.2 }), C('circle', 'tr-c3', { cx: 8, cy: -74, r: 2.2 })],
    wisteria: () => [trunk(40, 7),
      C('ellipse', 'tr-leaf2', { cx: 0, cy: -72, rx: 32, ry: 16 }), C('ellipse', 'tr-leaf', { cx: -6, cy: -76, rx: 22, ry: 10 }),
      ...[[-24, 16], [-14, 22], [-4, 18], [8, 24], [18, 18], [27, 13]].flatMap(([x, len], i) => [
        C('path', i % 2 ? 'tr-c2' : 'tr-c1', { d: `M${x - 4} -64 Q${x} ${-64 + len * 1.6} ${x + 4} -64z` })])],
    lavender: () => [C('path', 'tr-leaf2', { d: 'M-12 0 Q-8 -14 -4 -24 L0 0z M12 0 Q8 -14 4 -24 L0 0z' }),
      ...[[-12, -54, -12], [-5, -64, -5], [3, -68, 2], [10, -58, 9]].flatMap(([tx, ty, bx]) => [
        stem(`M${bx * 0.3} 0 L${tx} ${ty + 20}`),
        ...[0, 1, 2, 3, 4, 5].map((k) => C('ellipse', k % 2 ? 'tr-c2' : 'tr-c1', { cx: tx + (k % 2 ? 1.6 : -1.6), cy: ty + 20 - k * 4, rx: 2.8, ry: 3.6 }))])],
    // ----- xanh dương -----
    spruce: () => [trunk(14, 6),
      ...[[-26, -12, -42], [-22, -30, -60], [-18, -48, -78], [-13, -66, -100]].flatMap(([w, y, top]) => [
        C('polygon', 'tr-c1', { points: `${w},${y} ${-w},${y} 0,${top}` }), C('polygon', 'tr-c2', { points: `0,${y} ${-w},${y} 0,${top}` })])],
    hydrangea: () => [
      C('circle', 'tr-leaf2', { cx: -16, cy: -12, r: 12 }), C('circle', 'tr-leaf2', { cx: 16, cy: -12, r: 12 }), C('circle', 'tr-leaf', { cx: 0, cy: -18, r: 14 }),
      ...[[-14, -34, 12], [14, -36, 12], [0, -48, 14]].flatMap(([x, y, r]) => [
        C('circle', 'tr-c2', { cx: x, cy: y, r }),
        ...ring(x - 1, y - 1, 6, r * 0.5, (cx, cy) => C('circle', 'tr-c1', { cx, cy, r: r * 0.32 })),
        C('circle', 'tr-c3', { cx: x - 1, cy: y - 1, r: 1.6 })])],
    forgetmenot: () => [C('path', 'tr-leaf2', { d: 'M0 0 Q-16 -6 -20 -16 Q-6 -12 0 0z M0 0 Q16 -6 20 -16 Q6 -12 0 0z' }),
      stem('M0 0 Q-4 -20 -12 -38'), stem('M0 0 V-50'), stem('M0 0 Q6 -22 14 -34'),
      ...[[-12, -40], [-18, -34], [-7, -46], [0, -52], [6, -58], [-5, -60], [14, -36], [20, -42], [11, -44]].flatMap(([x, y]) => blossom(x, y, 3.2))],
  };

  function shapes(sp) {
    const t = BY_ID[sp] || BY_ID.round;
    return s('g', { class: 'tc-' + t.color }, (SHAPES[t.id] || SHAPES.round)());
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
    return s('g', { class: animate ? 'tree-anim' : null, style: animate ? `animation-delay:${delay}ms` : null },
      s('ellipse', { class: 'tr-shadow', cx: 0, cy: 0, rx: 24 * Math.max(k, scale * 0.6), ry: 7 * Math.max(k, scale * 0.6) }),
      s('g', { transform: `scale(${k.toFixed(3)})` }, dead ? deadTree() : isSprout ? sprout() : shapes(species)));
  }

  /** Một cây đứng riêng trên ụ đất (màn Focus) */
  function treeSvg(opts, width = 240) {
    const label = opts.dead ? 'Cây đã chết' : `${SPECIES_NAME[opts.species] || 'Cây'} đang lớn ${Math.round((opts.growth ?? 1) * 100)}%`;
    return s('svg', { class: 'tree-svg', viewBox: '-80 -122 160 140', width, height: Math.round(width * 140 / 160), role: 'img', 'aria-label': label },
      s('ellipse', { class: 'soil-mound', cx: 0, cy: 2, rx: 66, ry: 13 }),
      treeG({ ...opts, scale: 1 }));
  }

  /** Cây tí hon dùng làm biểu tượng (lịch tháng, chú giải, bộ sưu tập) */
  function miniTree(species, dead = false, size = 14) {
    return s('svg', { viewBox: '-36 -104 72 108', width: size, height: size, 'aria-hidden': 'true' },
      dead ? s('g', null, deadTree()) : shapes(species));
  }

  /** Bảng chọn loài: 7 hàng màu × 3 loài. onPick(id). */
  function picker(selected, onPick) {
    const btns = [];
    const wrap = LT.h('div.tree-pick', { role: 'radiogroup', 'aria-label': 'Chọn loài cây' }, COLORS.map((c) => LT.h('div.tp-row',
      LT.h('span.tp-color', LT.h('i.tp-dot.tc-' + c.id), c.name),
      TREES.filter((t) => t.color === c.id).map((t) => {
        const b = LT.h('button.tp-item' + (t.id === selected ? '.on' : ''), { type: 'button', role: 'radio', 'aria-checked': String(t.id === selected), 'data-tree': t.id, title: t.name,
          onclick: () => { btns.forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); }); onPick(t.id); } },
          miniTree(t.id, false, 34), LT.h('span', t.name));
        btns.push(b); return b;
      }))));
    return wrap;
  }

  /** Dải chọn gọn: 7 nhóm màu × 3 loài, luôn hiện (dùng ở Focus). Tên loài ở tooltip và ở dòng nhãn. */
  function strip(selected, onPick) {
    const btns = [];
    const wrap = LT.h('div.tree-strip', { role: 'radiogroup', 'aria-label': 'Chọn loài cây' }, COLORS.map((c) =>
      LT.h('div.ts-group', { title: c.name }, TREES.filter((t) => t.color === c.id).map((t) => {
        const b = LT.h('button.ts-item' + (t.id === selected ? '.on' : ''), { type: 'button', role: 'radio', 'aria-checked': String(t.id === selected), 'aria-label': t.name, title: `${t.name} · ${t.kind === 'flower' ? 'hoa' : 'cây'} ${c.name.toLowerCase()}`, 'data-tree': t.id,
          onclick: () => { select(t.id); onPick(t.id); } }, miniTree(t.id, false, 30));
        btns.push(b); return b;
      }))));
    function select(id) { btns.forEach((x) => { const on = x.dataset.tree === id; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); }); }
    wrap.select = select;
    return wrap;
  }

  function sessionTitle(sess) {
    const t = new Date(sess.start);
    const topic = sess.topic ? (LT.progress.topicById(sess.topic)?.title || sess.topic) : '';
    const parts = [
      `${LT.dayKey(t).slice(5).split('-').reverse().join('/')} ${t.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`,
      sess.completed ? SPECIES_NAME[treeOf(sess)] : 'cây chết',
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
        treeG({ species: treeOf(sess), dead: !sess.completed, scale, animate: true, delay: Math.min(it.k * 40, 900) }));
      root.append(g);
    }
    return root;
  }

  LT.forest = { COLORS, TREES, SPECIES, SPECIES_NAME, speciesOf, blockTree, treeOf, treeSvg, miniTree, picker, strip, plot, sessionTitle };
})();
