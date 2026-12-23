/* Cây và khu rừng vẽ bằng SVG — dùng ở màn Rừng, Focus, Lịch, Hồ sơ.
 * Màu lấy từ biến CSS (--leaf, --trunk, --grass… và --c1/--c2/--c3 theo nhóm màu .tc-*) nên tự đổi theo theme.
 * Mỗi phiên học là một cây: loài do người học chọn khi bắt đầu Focus (mặc định theo khối học),
 * dạng cây (mầm → thiếu niên → trưởng thành → đại thụ) và số cây theo số phút trồng (groveOf), phiên bỏ ngang là cây chết.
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
    maple: () => [trunk(52),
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

  // ---------- dạng thiếu niên: thân mảnh, tán thưa, hoa còn nụ; cao khoảng 45–60 đơn vị ----------
  const twig = (d) => C('path', 'tr-twig', { d });
  const tiers = (list) => list.flatMap(([w, y, top]) => [
    C('polygon', 'tr-c1', { points: `${-w},${y} ${w},${y} 0,${top}` }), C('polygon', 'tr-c2', { points: `0,${y} ${w},${y} 0,${top}` })]);
  const discs = (cls, list) => list.map(([cx, cy, r]) => C('circle', cls, { cx, cy, r }));
  const bud = (x, y, rx = 5, ry = 8) => [C('ellipse', 'tr-c2', { cx: x, cy: y, rx, ry }), C('ellipse', 'tr-c1', { cx: x - rx * 0.25, cy: y - 1, rx: rx * 0.55, ry: ry * 0.8 }),
    C('path', 'tr-leaf', { d: `M${x - rx} ${y + ry * 0.35} Q${x} ${y + ry * 1.5} ${x + rx} ${y + ry * 0.35} Q${x} ${y + ry * 0.75} ${x - rx} ${y + ry * 0.35}z` })];
  const YOUNG = {
    pine: () => [trunk(12, 4), ...tiers([[15, -10, -34], [10, -26, -52]])],
    spruce: () => [trunk(9, 4), ...tiers([[13, -8, -26], [10, -19, -38], [7, -31, -52]])],
    cypress: () => [trunk(10, 4), C('ellipse', 'tr-c2', { cx: 0, cy: -31, rx: 7, ry: 23 }), C('ellipse', 'tr-c1', { cx: -2, cy: -33, rx: 3.5, ry: 18 })],
    round: () => [twig('M0 0 V-34 M0 -20 L-9 -30 M0 -24 L9 -33'), ...discs('tr-c2', [[-10, -34, 8], [10, -37, 8], [0, -46, 10]]), ...discs('tr-c1', [[-12, -36, 5], [-2, -49, 6]])],
    maple: () => [twig('M0 0 V-34 M0 -18 L-10 -31 M0 -22 L11 -34'), ...discs('tr-c2', [[-12, -33, 7], [12, -36, 7], [0, -44, 8]]), ...discs('tr-c1', [[-13, -35, 4.5], [1, -48, 5]])],
    sakura: () => [twig('M0 0 V-32 M0 -18 L-10 -31 M0 -21 L10 -33'), ...discs('tr-c2', [[-11, -34, 8], [11, -36, 8], [0, -45, 9]]), ...discs('tr-c1', [[-13, -36, 5], [-1, -48, 5.5]]), ...discs('tr-c3', [[-8, -31, 1.6], [9, -39, 1.6], [3, -46, 1.6]])],
    birch: () => [C('rect', 'tr-bark', { x: -2, y: -28, width: 4, height: 28 }), ...[-8, -17].map((y) => C('rect', 'tr-bark-mark', { x: -2, y, width: 2.4, height: 1.3 })),
      C('ellipse', 'tr-c2', { cx: 0, cy: -38, rx: 9, ry: 15 }), C('ellipse', 'tr-c1', { cx: -2.5, cy: -40, rx: 5, ry: 11 })],
    bush: () => [...discs('tr-leaf2', [[-7, -8, 8], [8, -8, 8]]), ...discs('tr-leaf', [[0, -16, 9]]), ...discs('tr-c1', [[4, -15, 2.4]])],
    ginkgo: () => [twig('M0 0 V-30 M0 -16 L-11 -28 M0 -20 L11 -31'),
      ...[[-11, -26, 0.32], [11, -29, 0.32], [0, -28, 0.42]].map(([x, y, k]) => s('g', { transform: `translate(${x} ${y}) scale(${k}) translate(0 38)` },
        C('path', 'tr-c1', { d: 'M0 -38 L-32 -76 A40 40 0 0 1 32 -76 Z' }), C('path', 'tr-c2', { d: 'M0 -38 L0 -96 A40 40 0 0 1 32 -76 Z' })))],
    mai: () => [twig('M0 0 V-24 L-10 -40 M0 -24 L9 -42 M0 -26 L1 -50'), ...[[-10, -40], [9, -42], [1, -51]].flatMap(([x, y]) => blossom(x, y, 3.2))],
    peach: () => [twig('M0 0 Q3 -14 0 -24 L-12 -38 M0 -24 L11 -36 M-6 -31 L-4 -48'), ...[[-13, -39], [12, -37], [-4, -49]].flatMap(([x, y]) => blossom(x, y, 3.4))],
    jacaranda: () => [twig('M0 0 V-24 L-8 -36 M0 -24 L8 -36'), C('ellipse', 'tr-c2', { cx: 0, cy: -40, rx: 17, ry: 8 }), C('ellipse', 'tr-c1', { cx: -3, cy: -43, rx: 11, ry: 5 })],
    wisteria: () => [twig('M0 0 V-34'), C('ellipse', 'tr-leaf2', { cx: 0, cy: -40, rx: 14, ry: 8 }), C('ellipse', 'tr-leaf', { cx: -3, cy: -42, rx: 9, ry: 5 }),
      C('path', 'tr-c1', { d: 'M-11 -36 Q-8 -14 -5 -36z' }), C('path', 'tr-c2', { d: 'M5 -36 Q8 -18 11 -36z' })],
    rose: () => [stem('M0 0 V-32'), leafE(-7, -13, 7, 3, -30), leafE(7, -21, 7, 3, 30, 'tr-leaf2'), ...bud(0, -39)],
    tulip: () => [stem('M0 0 V-30'), C('path', 'tr-leaf', { d: 'M0 -1 Q-12 -12 -8 -28 Q-4 -13 0 -6z' }), C('path', 'tr-leaf2', { d: 'M0 -1 Q11 -10 9 -24 Q4 -12 0 -6z' }), ...bud(0, -38, 5, 10)],
    marigold: () => [stem('M0 0 V-28'), leafE(-7, -11, 7, 3, -25), leafE(7, -18, 7, 3, 25, 'tr-leaf2'), ...bud(0, -34, 7, 6.5)],
    sunflower: () => [stem('M0 0 V-38'), leafE(-9, -16, 9, 4, -25), leafE(9, -26, 9, 4, 25, 'tr-leaf2'),
      C('circle', 'tr-leaf2', { cx: 0, cy: -44, r: 8 }), ...ring(0, -44, 7, 6.5, (x, y, a) => C('ellipse', 'tr-c1', { cx: x, cy: y, rx: 3, ry: 1.8, transform: `rotate(${a.toFixed(0)} ${x} ${y})` })), C('circle', 'tr-leaf', { cx: 0, cy: -44, r: 5 })],
    lotus: () => [C('ellipse', 'tr-leaf2', { cx: 0, cy: -2, rx: 18, ry: 5 }), C('path', 'tr-leaf', { d: 'M-18 -2 A18 5 0 0 1 18 -2 L0 -2 Z' }), stem('M0 -2 V-20'), ...bud(0, -29, 6, 11)],
    lavender: () => [C('path', 'tr-leaf2', { d: 'M-7 0 Q-5 -9 -2 -15 L0 0z M7 0 Q5 -9 2 -15 L0 0z' }),
      ...[[-5, -30], [4, -36]].flatMap(([tx, ty]) => [stem(`M0 0 L${tx} ${ty + 10}`), ...[0, 1, 2].map((k) => C('ellipse', k % 2 ? 'tr-c2' : 'tr-c1', { cx: tx + (k % 2 ? 1.2 : -1.2), cy: ty + 10 - k * 4, rx: 2.3, ry: 3 }))])],
    hydrangea: () => [...discs('tr-leaf2', [[-8, -8, 7], [8, -8, 7]]), ...discs('tr-leaf', [[0, -13, 8]]), ...discs('tr-c2', [[0, -25, 8]]), ...discs('tr-c1', [[-3, -27, 3], [3, -28, 2.6], [0, -22, 2.6]])],
    forgetmenot: () => [C('path', 'tr-leaf2', { d: 'M0 0 Q-10 -4 -13 -10 Q-4 -8 0 0z M0 0 Q10 -4 13 -10 Q4 -8 0 0z' }), stem('M0 0 Q-2 -14 -6 -24'), stem('M0 0 Q3 -14 5 -30'),
      ...[[-6, -26], [5, -32]].flatMap(([x, y]) => blossom(x, y, 2.6))],
  };

  // ---------- dạng đại thụ: gốc xoè rễ, thân to, tán nhiều tầng; hoa thành khóm lớn; cao khoảng 110–135 đơn vị ----------
  const bigTrunk = (h, w, cls = 'tr-trunk') => C('path', cls, { d: `M${-w / 2} ${-h} Q${-w * 0.45} -16 ${-w * 1.35} 1 Q${-w * 0.6} -3 ${-w * 0.3} 2 Q0 -4 ${w * 0.35} 2 Q${w * 0.7} -3 ${w * 1.35} 1 Q${w * 0.45} -16 ${w / 2} ${-h}z` });
  const bough = (d) => C('path', 'tr-bough', { d });
  const at = (x, y, k, rot, kids) => s('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${k})` }, kids);
  const petals = (list) => discs('tr-c1', list.map(([x, y]) => [x, y, 1.7]));
  /** Khóm hoa: hai cây nghiêng hai bên phía sau, một cây cao ở giữa */
  const clump = (id, { side = 0.82, mid = 1.18, dx = 21, rot = 11 } = {}) => () => [at(-dx, 0, side, -rot, SHAPES[id]()), at(dx, 0, side, rot, SHAPES[id]()), at(0, 1, mid, 0, SHAPES[id]())];
  const GIANT = {
    pine: () => [bigTrunk(30, 15), ...tiers([[46, -20, -62], [40, -44, -84], [32, -66, -104], [24, -86, -120], [15, -104, -136]])],
    spruce: () => [bigTrunk(20, 13), ...tiers([[42, -14, -46], [38, -32, -64], [32, -50, -82], [26, -68, -100], [19, -86, -118], [12, -104, -136]]),
      ...discs('tr-c3', [[-24, -20, 2], [16, -38, 2], [-12, -56, 2], [10, -74, 2], [-5, -92, 2]])],
    cypress: () => [bigTrunk(18, 14), C('ellipse', 'tr-c2', { cx: -19, cy: -52, rx: 14, ry: 40 }), C('ellipse', 'tr-c2', { cx: 19, cy: -50, rx: 14, ry: 38 }),
      C('ellipse', 'tr-c1', { cx: -22, cy: -56, rx: 7, ry: 32 }), C('ellipse', 'tr-c2', { cx: 0, cy: -73, rx: 19, ry: 60 }), C('ellipse', 'tr-c1', { cx: -5, cy: -78, rx: 10, ry: 51 })],
    round: () => [bigTrunk(50, 17), bough('M0 -40 L-24 -62 M0 -44 L25 -62'),
      ...discs('tr-c2', [[-29, -66, 22], [29, -66, 22], [0, -70, 28], [-16, -92, 24], [17, -94, 24], [0, -106, 22]]),
      ...discs('tr-c1', [[-33, -72, 14], [-19, -98, 16], [6, -110, 14], [22, -76, 13], [-4, -78, 15]])],
    maple: () => [bigTrunk(48, 16), bough('M0 -38 L-26 -58 M0 -42 L27 -58'),
      ...discs('tr-c2', [[-34, -58, 16], [34, -58, 16], [-22, -80, 20], [22, -80, 20], [0, -68, 20], [0, -102, 21]]),
      ...discs('tr-c1', [[-38, -63, 9], [-26, -87, 13], [16, -87, 12], [35, -64, 8], [-3, -109, 13], [2, -74, 12]]), ...petals([[-34, 3], [-22, 6], [26, 5], [38, 2]])],
    birch: () => [at(0, 0, 1, -7, [C('path', 'tr-bark', { d: 'M-14 0 L-10 -58 H-3 L-3 0z' }), ...[[-12, -10], [-11, -24], [-10, -40]].map(([x, y]) => C('rect', 'tr-bark-mark', { x, y, width: 5, height: 2 }))]),
      C('path', 'tr-bark', { d: 'M-6 1 L-4 -72 H6 L10 1z' }), ...[[-5, -12, 6], [0, -26, 6], [-4, -42, 5], [0, -56, 5]].map(([x, y, w]) => C('rect', 'tr-bark-mark', { x, y, width: w, height: 2.2 })),
      C('ellipse', 'tr-c2', { cx: -24, cy: -76, rx: 19, ry: 29 }), C('ellipse', 'tr-c2', { cx: 23, cy: -74, rx: 18, ry: 27 }), C('ellipse', 'tr-c2', { cx: 2, cy: -94, rx: 25, ry: 37 }),
      C('ellipse', 'tr-c1', { cx: -28, cy: -81, rx: 11, ry: 21 }), C('ellipse', 'tr-c1', { cx: -4, cy: -101, rx: 15, ry: 28 }), C('ellipse', 'tr-c1', { cx: 21, cy: -79, rx: 10, ry: 18 })],
    bush: () => [bigTrunk(34, 13), bough('M0 -24 L-19 -42 M0 -26 L20 -42'),
      ...discs('tr-leaf2', [[-30, -48, 19], [30, -48, 19], [0, -46, 22], [-17, -70, 21], [18, -70, 21]]), ...discs('tr-leaf', [[0, -84, 21], [-24, -58, 14], [18, -56, 15]]),
      ...discs('tr-c1', [[-34, -42, 4.4], [-22, -56, 4.4], [-8, -42, 4.4], [10, -50, 4.4], [27, -40, 4.4], [36, -54, 4.4], [-14, -76, 4.4], [4, -66, 4.4], [20, -74, 4.4], [-2, -92, 4.4], [12, -88, 4.4]]), ...discs('tr-c1', [[-24, 2, 3.6], [29, 3, 3.6]])],
    ginkgo: () => [bigTrunk(54, 15), bough('M0 -40 L-25 -58 M0 -44 L25 -60'),
      ...[[-25, -54, 0.66, -16], [25, -56, 0.66, 16], [0, -52, 1.05, 0]].map(([x, y, k, r]) => at(x, y, k, r, [C('path', 'tr-c1', { d: 'M0 0 L-32 -38 A40 40 0 0 1 32 -38 Z' }), C('path', 'tr-c2', { d: 'M0 0 L0 -58 A40 40 0 0 1 32 -38 Z' }), C('path', 'tr-vein', { d: 'M0 0 L-16 -52 M0 0 L18 -50' })])),
      ...petals([[-30, 3], [-20, 6], [24, 5], [33, 2], [8, 7]])],
    mai: () => [bigTrunk(38, 14), bough('M0 -32 Q-8 -50 -26 -58 L-40 -62 M-20 -55 L-28 -86 M0 -34 Q8 -52 26 -60 L41 -66 M22 -58 L28 -90 M0 -36 Q-3 -70 4 -112 M0 -72 L-13 -96'),
      ...[[-41, -62], [-33, -73], [-28, -88], [-19, -62], [-22, -76], [-13, -98], [-10, -80], [-6, -58], [4, -114], [12, -100], [2, -88], [9, -72], [18, -66], [28, -92], [31, -78], [42, -67], [33, -58], [-2, -104], [20, -82]].flatMap(([x, y]) => blossom(x, y, 4.8)), ...petals([[-28, 4], [22, 5], [34, 2]])],
    sakura: () => [bigTrunk(48, 16), bough('M0 -38 L-28 -58 M0 -42 L28 -60'),
      ...discs('tr-c2', [[-34, -62, 19], [34, -62, 19], [0, -70, 27], [-19, -88, 23], [20, -88, 23], [0, -103, 20]]), ...discs('tr-c1', [[-38, -68, 12], [-23, -95, 14], [15, -95, 14], [35, -68, 10], [-4, -78, 15]]),
      ...discs('tr-c3', [[-40, -56, 2.4], [-26, -72, 2.4], [-12, -62, 2.4], [-14, -98, 2.4], [4, -88, 2.4], [2, -112, 2.4], [14, -70, 2.4], [28, -84, 2.4], [38, -58, 2.4], [24, -102, 2.4]]), ...petals([[-38, 2], [-26, 6], [-14, 3], [18, 6], [29, 3], [40, 5]])],
    peach: () => [bigTrunk(36, 14), bough('M0 -30 Q-6 -46 -22 -54 L-40 -60 M-20 -53 L-22 -88 M0 -32 Q10 -48 26 -58 L41 -66 M24 -57 L20 -92 M0 -34 Q4 -72 -3 -112 M1 -74 L12 -106'),
      ...[[-42, -61], [-32, -70], [-22, -90], [-26, -78], [-15, -62], [-9, -76], [-3, -114], [-10, -100], [3, -92], [12, -108], [8, -80], [5, -58], [20, -94], [29, -80], [18, -68], [42, -68], [34, -56], [-28, -52], [14, -48]].flatMap(([x, y]) => blossom(x, y, 5.1)), ...petals([[-36, 3], [-20, 6], [26, 5], [37, 2]])],
    jacaranda: () => [bigTrunk(48, 14), bough('M0 -38 L-30 -62 M0 -40 L30 -62 M0 -44 L-10 -76 M0 -44 L12 -76'),
      C('ellipse', 'tr-c2', { cx: -26, cy: -68, rx: 25, ry: 14 }), C('ellipse', 'tr-c2', { cx: 27, cy: -68, rx: 25, ry: 14 }), C('ellipse', 'tr-c2', { cx: 0, cy: -86, rx: 38, ry: 20 }),
      C('ellipse', 'tr-c1', { cx: -31, cy: -72, rx: 16, ry: 8 }), C('ellipse', 'tr-c1', { cx: 28, cy: -72, rx: 14, ry: 7 }), C('ellipse', 'tr-c1', { cx: -6, cy: -93, rx: 27, ry: 13 }),
      ...discs('tr-c3', [[-34, -66, 2.3], [-16, -88, 2.3], [6, -99, 2.3], [18, -84, 2.3], [35, -68, 2.3]]), ...petals([[-40, 3], [-28, 6], [-17, 3], [20, 6], [31, 3], [42, 5]])],
    wisteria: () => [bigTrunk(56, 14), bough('M0 -46 L-26 -72 M0 -48 L27 -72'),
      C('ellipse', 'tr-leaf2', { cx: 0, cy: -84, rx: 47, ry: 21 }), C('ellipse', 'tr-leaf', { cx: -8, cy: -92, rx: 33, ry: 14 }),
      ...[[-41, 20], [-32, 30], [-23, 24], [-13, 34], [-3, 20], [8, 32], [18, 24], [28, 33], [38, 22]].map(([x, len], i) => C('path', i % 2 ? 'tr-c2' : 'tr-c1', { d: `M${x - 5} -76 Q${x} ${-76 + len * 1.9} ${x + 5} -76z` }))],
    rose: clump('rose', { mid: 1.35 }), tulip: clump('tulip', { mid: 1.35 }), marigold: clump('marigold', { mid: 1.45 }), sunflower: clump('sunflower', { side: 0.85, mid: 1.32, dx: 20 }),
    lotus: clump('lotus', { side: 0.95, mid: 1.6, dx: 24, rot: 5 }), lavender: clump('lavender', { side: 1.05, mid: 1.5, dx: 20 }),
    hydrangea: clump('hydrangea', { side: 1, mid: 1.45, dx: 21, rot: 8 }), forgetmenot: clump('forgetmenot', { side: 1.05, mid: 1.6, dx: 20 }),
  };
  const sprout = () => [
    s('path', { class: 'tr-stem', d: 'M0 0 V-15' }),
    s('ellipse', { class: 'tr-leaf', cx: -7, cy: -15, rx: 7, ry: 3.5, transform: 'rotate(25 -7 -15)' }),
    s('ellipse', { class: 'tr-leaf2', cx: 7, cy: -18, rx: 7, ry: 3.5, transform: 'rotate(-25 7 -18)' }),
    s('circle', { class: 'tr-c1', cx: 0, cy: -19, r: 2.6 }),
  ];
  const deadTree = () => [s('path', { class: 'tr-dead', d: 'M0 0 V-48 M0 -24 L-14 -38 L-20 -40 M0 -33 L12 -48 L18 -50 M0 -44 L-8 -58' })];

  // ---------- quy tắc lớn theo thời lượng ----------
  const STAGES = { sprout: 'mầm', young: 'thiếu niên', mature: 'trưởng thành', giant: 'đại thụ' };
  /** Mốc phút → các cây trong một phiên. Đủ mốc là tính (60 phút = đại thụ). */
  const MILESTONES = [
    { min: 0, trees: ['young'] },
    { min: 30, trees: ['mature'] },
    { min: 60, trees: ['giant'] },
    { min: 90, trees: ['giant', 'mature'] },
    { min: 120, trees: ['giant', 'giant'] },
    { min: 150, trees: ['giant', 'giant', 'mature'] },
    { min: 180, trees: ['giant', 'giant', 'giant'] },
  ];
  const milestoneIndex = (minutes) => { let i = 0; MILESTONES.forEach((m, k) => { if ((minutes || 0) >= m.min) i = k; }); return i; };
  /** Các dạng cây của một phiên đã xong dài `minutes` phút */
  const groveOf = (minutes) => MILESTONES[milestoneIndex(minutes)].trees;
  /** Khi đồng hồ đang chạy: thêm dạng mầm lúc đầu (10 phút, hoặc 1/3 phiên nếu phiên ngắn) */
  const liveGrove = (elapsed, planned) => (elapsed < Math.min(10, planned / 3) ? ['sprout'] : groveOf(elapsed));
  /** 'cây trưởng thành' | '2 cây đại thụ + 1 cây trưởng thành' */
  function groveLabel(trees) {
    const n = {}; trees.forEach((t) => { n[t] = (n[t] || 0) + 1; });
    const parts = Object.entries(n);
    if (trees.length === 1) return trees[0] === 'sprout' ? 'mầm cây' : 'cây ' + STAGES[trees[0]];
    return parts.map(([t, c]) => `${c} cây ${STAGES[t]}`).join(' + ');
  }
  /** Số cây một phiên trồng được (bỏ ngang: 0) */
  const treeCount = (sess) => (sess.completed ? groveOf(sess.actual).length : 0);

  function shapes(sp, stage = 'mature') {
    const t = BY_ID[sp] || BY_ID.round;
    const fn = stage === 'sprout' ? sprout : ({ young: YOUNG, mature: SHAPES, giant: GIANT }[stage] || SHAPES)[t.id] || SHAPES.round;
    return s('g', { class: 'tc-' + t.color }, fn());
  }
  // Vị trí từng cây trong nhóm (đơn vị hình vẽ), cây phía sau vẽ trước
  const LAYOUT = {
    1: [[0, 0, 1]],
    2: [[-31, -3, 0.8], [33, 4, 0.8]],
    3: [[0, -13, 0.78], [-46, 3, 0.72], [46, 5, 0.72]],
  };
  const SHADOW = { sprout: 9, young: 15, mature: 24, giant: 36 };

  /** <g> chứa các cây của một phiên. trees: danh sách dạng (groveOf / liveGrove). */
  function treeG({ species = 'round', trees = ['mature'], dead = false, scale = 1, animate = false, delay = 0 } = {}) {
    const list = dead ? ['mature'] : trees;
    const spots = LAYOUT[list.length] || LAYOUT[3];
    return s('g', { class: animate ? 'tree-anim' : null, style: animate ? `animation-delay:${delay}ms` : null },
      list.map((stage, i) => { const [x, y, k] = spots[i]; const kk = stage === 'sprout' ? 1.6 : stage === 'young' ? 1.25 : 1;
        return s('g', { class: 'tree-one', 'data-stage': dead ? 'dead' : stage, transform: `translate(${(x * scale).toFixed(1)} ${(y * scale).toFixed(1)}) scale(${(k * scale * kk).toFixed(3)})` },
          s('ellipse', { class: 'tr-shadow', cx: 0, cy: 0, rx: SHADOW[stage] / kk, ry: SHADOW[stage] * 0.28 / kk }), dead ? deadTree() : shapes(species, stage)); }));
  }

  /** Cây đứng trên ụ đất (màn Focus) */
  function treeSvg({ species, trees = ['mature'], dead = false }, width = 240) {
    const label = dead ? 'Cây đã chết' : `${SPECIES_NAME[species] || 'Cây'}: ${groveLabel(trees)}`;
    return s('svg', { class: 'tree-svg', viewBox: '-100 -142 200 166', width, height: Math.round(width * 166 / 200), role: 'img', 'aria-label': label },
      s('ellipse', { class: 'soil-mound', cx: 0, cy: 2, rx: trees.length > 1 && !dead ? 94 : 72, ry: 16 }),
      treeG({ species, trees, dead }));
  }

  /** Cây tí hon dùng làm biểu tượng loài (bộ sưu tập, chú giải) */
  function miniTree(species, dead = false, size = 14) {
    return s('svg', { viewBox: '-36 -104 72 108', width: size, height: size, 'aria-hidden': 'true' },
      dead ? s('g', null, deadTree()) : shapes(species));
  }
  /** Biểu tượng của một phiên: đúng dạng và số cây. compact: chỉ vẽ cây lớn nhất (ô lịch tháng). */
  function miniSession(sess, size = 18, compact = false) {
    if (!sess.completed) return miniTree('round', true, size);
    const trees = compact ? [groveOf(sess.actual)[0]] : groveOf(sess.actual);
    const w = { 1: 100, 2: 150, 3: 190 }[trees.length];
    return s('svg', { viewBox: `${-w / 2} -138 ${w} 150`, width: Math.round(size * Math.max(1, w / 150)), height: size, role: 'img', 'aria-label': groveLabel(trees) },
      treeG({ species: treeOf(sess), trees }));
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
      sess.completed ? `${SPECIES_NAME[treeOf(sess)]}: ${groveLabel(groveOf(sess.actual))}` : 'cây chết',
      sess.block, topic, `${LT.fmtMin(sess.actual || 0)}`,
      sess.completed ? (sess.focus ? `tập trung ${sess.focus}/5` : '') : 'bỏ ngang',
      sess.manual ? 'ghi tay' : '',
    ];
    return parts.filter(Boolean).join(' · ');
  }

  /** Khu rừng isometric: mỗi CÂY một ô (phiên dài có 2–3 cây thì chiếm 2–3 ô cạnh nhau),
   *  xếp từ giữa ra ngoài theo thứ tự thời gian; số ô tự tăng theo số cây. */
  function plot(sessions, { min = 4, label = '' } = {}) {
    const groves = sessions.map((sess) => (sess.completed ? groveOf(sess.actual) : ['dead']));
    const n = groves.reduce((a, g) => a + g.length, 0);
    const N = Math.max(min, Math.ceil(Math.sqrt(n * 1.4)));
    // Nhìn từ trên cao hơn (ô cao/rộng ≈ 0,63) và ô rộng so với cây: cây trước chỉ chạm gốc cây ngay sau nó
    const tw = 98, th = 62, top = 58, depth = 18;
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
    const placed = [];
    sessions.forEach((sess, k) => {
      const first = cells.shift(); // ô trống gần tâm nhất
      groves[k].forEach((stage, t) => {
        let c = first;
        if (t) { // cây tiếp theo của cùng phiên: ô trống gần cây đầu nhất
          let best = 0; const far = (x) => (x.i - first.i) ** 2 + (x.j - first.j) ** 2 + x.d * 0.01;
          cells.forEach((x, q) => { if (far(x) < far(cells[best])) best = q; });
          c = cells.splice(best, 1)[0];
        }
        placed.push({ sess, k, stage, i: c.i, j: c.j });
      });
    });
    placed.sort((a, b) => a.i + a.j - (b.i + b.j) || a.i - b.i); // ô phía sau vẽ trước
    for (const it of placed) {
      const [cx, cy] = center(it.i, it.j);
      const dead = it.stage === 'dead';
      const g = s('g', { class: 'tree-cell', 'data-session': it.sess.id, transform: `translate(${cx.toFixed(1)} ${(cy + 2).toFixed(1)})` },
        s('title', null, sessionTitle(it.sess)),
        treeG({ species: treeOf(it.sess), trees: [dead ? 'mature' : it.stage], dead, scale: 0.48, animate: true, delay: Math.min(it.k * 40, 900) }));
      // rê chuột vào một cây: sáng cả nhóm cây của phiên đó
      g.addEventListener('mouseenter', () => root.querySelectorAll('.tree-cell').forEach((x) => x.classList.toggle('same', x.dataset.session === g.dataset.session)));
      g.addEventListener('mouseleave', () => root.querySelectorAll('.tree-cell.same').forEach((x) => x.classList.remove('same')));
      root.append(g);
    }
    return root;
  }

  LT.forest = { COLORS, TREES, SPECIES, SPECIES_NAME, speciesOf, blockTree, treeOf, STAGES, MILESTONES, milestoneIndex, groveOf, liveGrove, groveLabel, treeCount, treeSvg, miniTree, miniSession, picker, strip, plot, sessionTitle };
})();
