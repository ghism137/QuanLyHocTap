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

  Object.assign(LT, { confirmButton, esc, h, dayKey, parseDay, addDays, daysBetween, fmtMin, fmtClock, stars, pct, clamp, bar, asciiBar, toast, debounce, safeUrl, WEEKDAYS });
})();
