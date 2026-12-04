/* Ứng dụng máy tính: trên claude.ai (capability `desktop`), trang cài được thành app riêng từ ứng dụng Claude
 * trên Windows/Mac. App dùng chung kho dữ liệu với bản trên claude.ai nên không cần đồng bộ.
 * Ngoài claude.ai (file://, localhost) mọi hàm ở đây trả về trạng thái 'none'. */
(function () {
  const LT = window.LT;
  const ARTIFACT_URL = 'https://claude.ai/artifact/6kozJbXsbAPp46bBLDSjEK';
  let promise = null;

  function get() {
    if (!window.claude || typeof window.claude.use !== 'function') return Promise.resolve(null);
    if (!promise) promise = window.claude.use('desktop').catch(() => null);
    return promise;
  }

  /** Biểu tượng app 256×256: một cây trên nền tối, kiểu trang Rừng */
  function drawIcon() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#0e1411'; g.beginPath(); g.roundRect(0, 0, 256, 256, 56); g.fill();
    g.fillStyle = '#1b2c20'; g.beginPath(); g.ellipse(128, 206, 92, 24, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8a5a3b'; g.fillRect(118, 130, 20, 78);
    g.fillStyle = '#2e9457'; g.beginPath(); g.arc(128, 102, 70, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4cc77a'; g.beginPath(); g.arc(112, 88, 50, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f5b041'; g.font = 'bold 54px monospace'; g.fillText('❯', 26, 66);
    return c.toDataURL('image/png');
  }

  /** 'none' (không chạy trên claude.ai / không có capability) | 'app' (đang ở trong app đã cài)
   *  | 'available' | 'installed' | 'unavailable' (trình duyệt, điện thoại) */
  async function status() {
    const d = await get();
    if (!d || !d.install) return 'none';
    if (d.window) return 'app';
    try { return await d.install.state(); } catch { return 'unavailable'; }
  }
  /** Gọi trực tiếp từ một cú bấm */
  async function install() { const d = await get(); return d?.install ? d.install.request() : 'unavailable'; }
  async function open() { const d = await get(); return d?.install?.open ? d.install.open() : 'unavailable'; }
  async function canOpen() { const d = await get(); return !!d?.install?.open; }

  get().then((d) => { if (d?.app?.dock) d.app.dock.setIcon(drawIcon()).catch(() => {}); });

  LT.desktop = { ARTIFACT_URL, status, install, open, canOpen };
})();
