/* Markdown + KaTeX. HTML thô trong markdown bị escape; link chỉ nhận https.
 * Luôn định nghĩa đủ LT.md / mdInline / mdEl / mdInlineEl. Nếu thư viện marked chưa nạp được
 * (mất mạng, CDN bị chặn) thì hiển thị dạng chữ thường thay vì làm hỏng cả trang. */
(function () {
  const LT = window.LT;
  let ready = false;

  const math = {
    name: 'math', level: 'inline',
    start(src) { const i = src.indexOf('$'); return i < 0 ? undefined : i; },
    tokenizer(src) {
      const m = /^\$\$([\s\S]+?)\$\$/.exec(src) || /^\$([^$\n]+?)\$/.exec(src);
      if (m) return { type: 'math', raw: m[0], text: m[1].trim(), display: m[0].startsWith('$$') };
    },
    renderer(tok) {
      if (!window.katex) return `<code>${LT.esc(tok.raw)}</code>`;
      // MathML: trình duyệt tự vẽ, không cần CSS/font KaTeX (font tự host bị chặn khi chạy trên claude.ai)
      try { return window.katex.renderToString(tok.text, { displayMode: tok.display, throwOnError: false, output: 'mathml' }); }
      catch { return LT.esc(tok.raw); }
    },
  };

  function init() {
    if (ready) return true;
    if (!window.marked || typeof window.marked.use !== 'function') return false;
    window.marked.use({
      gfm: true, breaks: false,
      extensions: [math],
      renderer: {
        html(tok) { return LT.esc(tok.text ?? tok.raw ?? ''); },
        link(tok) {
          const href = LT.safeUrl(tok.href);
          const text = this.parser.parseInline(tok.tokens);
          return href ? `<a href="${LT.esc(href)}" target="_blank" rel="noopener noreferrer">${text}</a>` : text;
        },
        image(tok) { return LT.esc(tok.text || ''); },
      },
    });
    ready = true;
    return true;
  }

  // Dự phòng: escape toàn bộ, giữ đoạn văn và xuống dòng.
  const plain = (src) => String(src ?? '').split(/\n{2,}/).map((p) => `<p>${LT.esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const plainInline = (src) => LT.esc(src);

  LT.md = (src) => {
    try { return init() ? window.marked.parse(String(src ?? '')) : plain(src); }
    catch (e) { console.warn('render markdown lỗi', e); return plain(src); }
  };
  LT.mdInline = (src) => {
    try { return init() ? window.marked.parseInline(String(src ?? '')) : plainInline(src); }
    catch (e) { console.warn('render markdown lỗi', e); return plainInline(src); }
  };
  /** Phần tử div.md đã render */
  LT.mdEl = (src, cls = '') => LT.h('div.md' + (cls ? '.' + cls : ''), { html: LT.md(src) });
  LT.mdInlineEl = (src) => LT.h('span', { html: LT.mdInline(src) });
})();
