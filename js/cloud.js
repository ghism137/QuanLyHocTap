/* Đồng bộ qua Firebase (Firestore + đăng nhập Google) khi trang chạy ngoài claude.ai.
 * Dữ liệu: quanlyhoctap/{uid}/docs/{core | notes | sessions-YYYY-MM}, cùng dạng document như kho của claude.ai,
 * nên store.js dùng chung logic gộp. SDK chỉ được tải khi đã điền js/firebase-config.js. */
(function () {
  const LT = window.LT;
  const cfg = window.LT_FIREBASE_CONFIG;
  const onClaude = !!(window.claude && typeof window.claude.use === 'function');
  // Nhánh riêng trong Firestore để dùng chung project với app khác mà không đụng dữ liệu của nó
  const ROOT = 'quanlyhoctap';
  const SDK = 'https://www.gstatic.com/firebasejs/10.14.1/';
  let auth = null, fs = null, user = null, ready = null, lastError = '';
  const fns = new Set();
  const fire = () => fns.forEach((fn) => { try { fn(user); } catch (e) { console.warn(e); } });

  const load = (src) => new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => rej(new Error('không tải được ' + src));
    document.head.append(s);
  });

  /** Tải SDK, khởi tạo, chờ biết trạng thái đăng nhập. Trả true nếu dùng được Firebase. */
  function init() {
    if (!cfg || onClaude) return Promise.resolve(false);
    if (ready) return ready;
    ready = (async () => {
      try {
        await load(SDK + 'firebase-app-compat.js');
        await Promise.all([load(SDK + 'firebase-auth-compat.js'), load(SDK + 'firebase-firestore-compat.js')]);
        window.firebase.initializeApp(cfg);
        auth = window.firebase.auth();
        fs = window.firebase.firestore();
        await new Promise((res) => { const off = auth.onAuthStateChanged((u) => { user = u; off(); res(); }); });
        auth.onAuthStateChanged((u) => { const changed = (u && u.uid) !== (user && user.uid); user = u; if (changed) fire(); });
        // Quay về sau đăng nhập kiểu chuyển trang (khi popup bị chặn)
        auth.getRedirectResult().catch((e) => { lastError = e.code || e.message; fire(); });
        return true;
      } catch (e) {
        lastError = e.message || String(e);
        console.warn('Firebase không khởi tạo được', e);
        return false;
      }
    })();
    return ready;
  }

  /** Bộ chuyển đổi có cùng giao diện với db của claude.ai mà store.js đang dùng: get() và doc(n).set(body) */
  function collection() {
    if (!fs || !user) return null;
    const col = fs.collection(ROOT).doc(user.uid).collection('docs');
    return {
      async get() {
        const snap = await col.get();
        return { docs: snap.docs.map((d) => ({ id: d.id, exists: d.exists, data: () => d.data() })) };
      },
      // Firestore từ chối giá trị undefined: làm sạch bằng JSON trước khi ghi
      doc: (n) => ({ set: (body) => col.doc(n).set(JSON.parse(JSON.stringify(body))) }),
    };
  }

  async function signIn() {
    if (!(await init())) throw new Error(lastError || 'chưa cấu hình Firebase');
    const provider = new window.firebase.auth.GoogleAuthProvider();
    try { await auth.signInWithPopup(provider); }
    catch (e) {
      if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) return auth.signInWithRedirect(provider);
      lastError = e.code || e.message; throw e;
    }
  }
  async function signOut() { if (auth) await auth.signOut(); }

  LT.cloud = {
    configured: !!cfg && !onClaude,
    init, collection, signIn, signOut,
    get user() { return user; },
    get lastError() { return lastError; },
    onUser: (fn) => { fns.add(fn); return () => fns.delete(fn); },
  };
})();
