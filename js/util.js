/* Tiện ích dùng chung. Mọi module gắn vào window.LT (script cổ điển để mở được bằng file://). */
(function () {
  const LT = (window.LT = window.LT || {});
  LT.data = window.__LT_DATA__;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** h('div.cls#id', {attrs}, ...children) — tạo DOM an toàn; chuỗi con luôn là textContent. */
  function h(tag, attrs, ...kids) {
    const m = tag.match(/^([a-z0-9]+)((?:[.#][\w-]+)*)$/i);
    const el = document.createElement(m ? m[1] : 'div');
    if (m && m[2]) for (const part of m[2].match(/[.#][\w-]+/g)) {
      if (part[0] === '.') el.classList.add(part.slice(1)); else el.id = part.slice(1);
    }
    if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v; // chỉ dùng với HTML đã tự sinh / đã làm sạch
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k in el && typeof v !== 'string') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    const add = (c) => {
      if (c == null || c === false) return;
      if (Array.isArray(c)) c.forEach(add);
      else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    kids.forEach(add);
    return el;
  }

  const pad = (n) => String(n).padStart(2, '0');
  /** Khoá ngày theo giờ địa phương: YYYY-MM-DD */
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDay = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const daysBetween = (a, b) => Math.round((parseDay(dayKey(b)) - parseDay(dayKey(a))) / 864e5);
  const fmtMin = (m) => { m = Math.round(m); const hh = Math.floor(m / 60), mm = m % 60; return hh ? `${hh}h${mm ? pad(mm) : ''}` : `${mm}'`; };
  const fmtClock = (sec) => { sec = Math.max(0, Math.round(sec)); return `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`; };
  const stars = (n) => '★'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));
  const pct = (x) => `${Math.round((x || 0) * 100)}%`;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  function bar(frac, cls = '') {
    return h('div.bar' + (cls ? '.' + cls : ''), h('span', { style: { width: `${clamp(frac || 0, 0, 1) * 100}%` } }));
  }
  function asciiBar(frac, width = 20) {
    const n = Math.round(clamp(frac || 0, 0, 1) * width);
    return '█'.repeat(n) + '░'.repeat(width - n);
  }

  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function debounce(fn, ms) {
    let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  }

  const safeUrl = (u) => (typeof u === 'string' && /^https:\/\//.test(u) ? u : null);

  /** Nút xác nhận bằng hai lần bấm (confirm() bị chặn trong khung artifact của claude.ai). */
  function confirmButton(label, armedLabel, action, cls = 'btn') {
    let timer = null;
    const b = h('button.' + cls, { type: 'button' }, label);
    b.addEventListener('click', () => {
      if (b.dataset.armed) { clearTimeout(timer); delete b.dataset.armed; b.textContent = label; action(); return; }
      b.dataset.armed = '1'; b.textContent = armedLabel;
      timer = setTimeout(() => { delete b.dataset.armed; b.textContent = label; }, 4000);
    });
    return b;
  }

  // ---------- SVG ----------
  const SVG_NS = 'http://www.w3.org/2000/svg';
  /** svg('rect', {attrs}, ...children) — như h() nhưng cho SVG */
  function svg(tag, attrs = {}, ...kids) {
    const e = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) e.setAttribute(k, v);
    const add = (c) => { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(add); else e.append(c instanceof Node ? c : document.createTextNode(String(c))); };
    kids.forEach(add);
    return e;
  }

  /** Icon nét mảnh 24×24 (vẽ tay, không phụ thuộc thư viện) */
  const ICONS = {
    forest: 'M7 21v-4M17 21v-6M7 17l-4 0 4-7-3 0 3-6 3 6-3 0 4 7zM17 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21h20',
    map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
    timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 2M9.5 2h5M12 2v3',
    calendar: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M8 14h2M14 14h2M8 17h2',
    chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8M20 16v-3',
    check: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9',
    book: 'M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
    more: 'M4 7h16M4 12h16M4 17h16',
    moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
    sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    left: 'M15 18l-6-6 6-6', right: 'M9 18l6-6-6-6',
    play: 'M7 4l13 8-13 8z',
    up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6',
    plus: 'M12 5v14M5 12h14', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
    layers: 'M12 3 2 8l10 5 10-5-10-5zM2 13l10 5 10-5M2 18l10 5 10-5',
  };
  function icon(name, cls = '') {
    return svg('svg', { class: 'ico' + (cls ? ' ' + cls : ''), viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d: ICONS[name] || '' }));
  }

  /** Vòng tiến độ (0..1) */
  function ring(frac, size = 64) {
    const r = 26, c = 2 * Math.PI * r;
    return svg('svg', { class: 'ring', viewBox: '0 0 64 64', width: size, height: size, 'aria-hidden': 'true' },
      svg('circle', { class: 'bg', cx: 32, cy: 32, r }),
      svg('circle', { class: 'fg', cx: 32, cy: 32, r, 'stroke-dasharray': c, 'stroke-dashoffset': c * (1 - clamp(frac || 0, 0, 1)), transform: 'rotate(-90 32 32)' }));
  }

  /** Kéo thả sắp xếp các con có data-key trong container. onDrop(keys mới). Dùng HTML5 DnD (chuột);
   *  trên cảm ứng hãy cung cấp thêm nút ↑↓. */
  function sortable(container, onDrop) {
    let dragEl = null;
    const clear = () => container.querySelectorAll('.drop-before,.drop-after').forEach((x) => x.classList.remove('drop-before', 'drop-after'));
    container.addEventListener('dragstart', (e) => {
      const it = e.target.closest('[data-key]'); if (!it || it.parentNode !== container) return;
      dragEl = it; it.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', it.dataset.key); } catch { /* bỏ qua */ }
    });
    container.addEventListener('dragover', (e) => {
      if (!dragEl) return;
      e.preventDefault();
      const it = e.target.closest('[data-key]'); clear();
      if (!it || it === dragEl || it.parentNode !== container) return;
      const r = it.getBoundingClientRect();
      it.classList.add(e.clientY < r.top + r.height / 2 ? 'drop-before' : 'drop-after');
    });
    container.addEventListener('drop', (e) => {
      if (!dragEl) return;
      e.preventDefault();
      const it = container.querySelector('.drop-before,.drop-after');
      if (it) it.classList.contains('drop-before') ? it.before(dragEl) : it.after(dragEl);
      clear();
      const keys = [...container.children].filter((x) => x.dataset.key).map((x) => x.dataset.key);
      dragEl.classList.remove('dragging'); dragEl = null;
      onDrop(keys);
    });
    container.addEventListener('dragend', () => { if (dragEl) dragEl.classList.remove('dragging'); dragEl = null; clear(); });
  }

  // Ngôn ngữ cài đặt: `languages` của chủ đề (nếu có) ghi đè `languages` của môn; mặc định C++ và Python.
  const LANGS = { cpp: 'C++', py: 'Python', go: 'Go' };
  const langsOf = (sub, t) => {
    const ls = t?.languages?.length ? t.languages : sub?.languages?.length ? sub.languages : ['cpp', 'py'];
    return ls.filter((l) => LANGS[l]);
  };

  Object.assign(LT, { LANGS, langsOf, svg, icon, ring, sortable, confirmButton, esc, h, dayKey, parseDay, addDays, daysBetween, fmtMin, fmtClock, stars, pct, clamp, bar, asciiBar, toast, debounce, safeUrl, WEEKDAYS });
})();
