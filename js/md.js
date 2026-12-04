/* Markdown + KaTeX. HTML thô trong markdown bị escape; link chỉ nhận https. */
(function () {
  const LT = window.LT;
  if (!window.marked) { LT.md = (s) => LT.esc(s); return; }
  const { marked } = window;

  const math = {
    name: 'math', level: 'inline',
    start(src) { const i = src.indexOf('$'); return i < 0 ? undefined : i; },
    tokenizer(src) {
      const m = /^\$\$([\s\S]+?)\$\$/.exec(src) || /^\$([^$\n]+?)\$/.exec(src);
      if (m) return { type: 'math', raw: m[0], text: m[1].trim(), display: m[0].startsWith('$$') };
    },
    renderer(tok) {
      if (!window.katex) return LT.esc(tok.raw);
      // MathML: trình duyệt tự vẽ, không cần CSS/font KaTeX (font tự host bị chặn khi chạy trên claude.ai)
      try { return window.katex.renderToString(tok.text, { displayMode: tok.display, throwOnError: false, output: 'mathml' }); }
      catch { return LT.esc(tok.raw); }
    },
  };

  marked.use({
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

  LT.md = (src) => marked.parse(String(src ?? ''));
  LT.mdInline = (src) => marked.parseInline(String(src ?? ''));
  /** Phần tử div.md đã render */
  LT.mdEl = (src, cls = '') => LT.h('div.md' + (cls ? '.' + cls : ''), { html: LT.md(src) });
  LT.mdInlineEl = (src) => LT.h('span', { html: LT.mdInline(src) });
})();
