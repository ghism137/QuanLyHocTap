/* Lưu trữ dữ liệu cá nhân.
 * - Luôn có bản sao trong localStorage (mở bằng file:// hoặc host tĩnh vẫn chạy).
 * - Khi chạy trên claude.ai có capability `db`, dữ liệu đồng bộ vào data/users/<uid>/ (riêng tư theo tài khoản).
 * Tài liệu (document) lưu:  core | notes | sessions-YYYY-MM
 */
(function () {
  const LT = window.LT;
  const PREFIX = 'lt:';
  const sched = LT.data.schedule;

  const defaults = () => ({
    settings: {
      startDate: sched.start_date,
      dailyMinutes: { ...sched.daily_minutes },
      blocks: sched.blocks.map((b) => ({ ...b })),
      focusPresets: [...sched.focus_presets],
      lightWeekEvery: sched.light_week_every,
      plannedWeeks: { algo: 40 },
      career: 'ai', // ai | de | both
      theme: 'dark',
      activeSubject: 'algo',
      alpha: 0.6,
      // Thêm ở bản giao diện 2 (dữ liệu cũ không có thì dùng mặc định này):
      name: 'ghism',     // tên hiển thị ở Hồ sơ và thanh trên
      dayPlans: {},      // '0'..'6' -> [id khối theo thứ tự] (mẫu lịch theo thứ; thiếu = mọi khối)
      dayOverrides: {},  // 'YYYY-MM-DD' -> {minutes, plan:[id khối], mins?:{id: phút}, start?:'HH:MM'} (ngoại lệ cho riêng một ngày)
      // Thêm ở bản Lịch 3 (thiếu = như cũ):
      dayMins: {},       // '0'..'6' -> {id khối: phút} (phút từng khối đặt riêng cho thứ đó; thiếu = co giãn theo blocks[].minutes)
      dayStart: {},      // '0'..'6' -> 'HH:MM' (giờ bắt đầu học, để hiện khung giờ từng khối)
      phases: null,      // [{id, name, weeks}] giai đoạn lộ trình đã sửa; null = theo nội dung (schedule.yaml)
      // Thêm ở bản đề cương có trang chủ đề (thiếu = như cũ):
      currentPhase: null, // id giai đoạn chọn tay ở Lịch (lịch học không đều); null = tính theo ngày bắt đầu
      customGroups: [],  // [{id, name, desc, color, subjectIds, note, createdAt}] nhóm môn học tự tạo
    },
    topics: {},      // topicId -> {status, startedAt, doneAt}
    problems: {},    // pid -> {status, wa, link, note, updatedAt, review:{stage, due}}
    checkpoints: {}, // "topicId/CPx" -> {done, date, evidence}
    library: {},     // refId -> 'reading' | 'done'
    tests: [],       // {id, subject, date, c, note}
    dataLog: [],     // nhật ký dữ liệu: {at, action: export|merge|import|restore, where, note} (mới nhất ở cuối, giữ 100 dòng)
    notes: {},       // topicId -> markdown
    removed: [],     // phiên đã xoá {id, m}: để khi gộp với nơi khác không hiện lại
    sessions: [],    // {id, start, end, planned, actual, block, tree, topic, completed, focus, energy, distractions, leaves, result, manual}
  });

  const state = defaults();
  const listeners = new Set();
  let mode = 'local';
  let remoteCol = null;
  const dirty = new Set();
  // So sánh theo nội dung, không phụ thuộc thứ tự khoá (db có thể trả khoá theo thứ tự khác)
  const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object'
    ? Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => [k, canon(v[k])])) : v);
  const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
  const forced = new Set(); // document vừa nhập/ghi đè/xoá: ghi thẳng lên db, không gộp với bản trên db
  const BACKUP_KEY = PREFIX + 'backup'; // bản sao trước lần nhập/gộp gần nhất (chỉ trên thiết bị này)

  // ---------- (de)serialise theo document ----------
  const monthOf = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
  // Dấu thời gian sửa đổi cuối của từng document: dùng để chọn bản mới hơn giữa local và db.
  const docTs = {};
  function docBody(name) {
    const _ts = docTs[name] || 0;
    if (name === 'core') {
      const { settings, topics, problems, checkpoints, library, tests, dataLog } = state;
      return { v: 1, _ts, settings, topics, problems, checkpoints, library, tests, dataLog };
    }
    if (name === 'notes') return { v: 1, _ts, notes: state.notes };
    if (name.startsWith('sessions-')) {
      const m = name.slice(9);
      return { v: 1, _ts, month: m, sessions: state.sessions.filter((s) => monthOf(s.start) === m), removed: (state.removed || []).filter((r) => r.m === m).map((r) => r.id) };
    }
    return null;
  }
  function applyDoc(name, body) {
    if (!body) return;
    if (name === 'core') {
      const d = defaults();
      state.settings = { ...d.settings, ...(body.settings || {}) };
      for (const k of ['topics', 'problems', 'checkpoints', 'library']) state[k] = body[k] || {};
      state.tests = body.tests || [];
      state.dataLog = body.dataLog || []; // dữ liệu cũ chưa có nhật ký
    } else if (name === 'notes') {
      state.notes = body.notes || {};
    } else if (name.startsWith('sessions-')) {
      const m = name.slice(9);
      state.sessions = state.sessions.filter((s) => monthOf(s.start) !== m).concat(body.sessions || []);
      const have = new Set((state.removed || []).map((r) => r.id));
      state.removed = [...(state.removed || []), ...(body.removed || []).filter((id) => !have.has(id)).map((id) => ({ id, m }))];
    }
  }
  const allDocNames = () => ['core', 'notes', ...new Set(state.sessions.map((s) => 'sessions-' + monthOf(s.start)))];

  // ---------- local ----------
  function loadLocal() {
    const names = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX) && k !== PREFIX + 'active' && k !== BACKUP_KEY) names.push(k.slice(PREFIX.length));
    }
    names.sort(); // core, notes, sessions-… (thứ tự không quan trọng ngoài core trước)
    for (const n of names) {
      try {
        const body = JSON.parse(localStorage.getItem(PREFIX + n));
        applyDoc(n, body); docTs[n] = body?._ts || 0;
      } catch (e) { console.warn('local doc lỗi', n, e); }
    }
    state.sessions.sort((a, b) => a.start - b.start);
    return names.length > 0;
  }
  function saveLocal(name) {
    try { localStorage.setItem(PREFIX + name, JSON.stringify(docBody(name))); }
    catch (e) { console.warn('localStorage đầy hoặc bị chặn', e); }
  }

  // ---------- gộp hai bản của một document ----------
  // Nhiều nơi cùng mở (khung bên cạnh chat, tab riêng, app máy tính) đều ghi cả document; nếu chỉ "bản mới hơn thắng"
  // thì nơi này ghi đè thay đổi của nơi kia. Vì vậy gộp theo từng khoá: mục nào sửa sau thì thắng.
  const keyTs = (v) => (v && typeof v === 'object' ? v.at || v.updatedAt || 0 : 0);
  function mergeMap(a = {}, b = {}, bNewer) {
    const out = { ...a };
    for (const [k, v] of Object.entries(b)) {
      if (!(k in out)) { out[k] = v; continue; }
      const ta = keyTs(out[k]), tb = keyTs(v);
      if (tb > ta || (tb === ta && bNewer)) out[k] = v;
    }
    return out;
  }
  const unionBy = (a = [], b = [], key) => { const seen = new Set(a.map(key)); return [...a, ...b.filter((x) => x && !seen.has(key(x)))]; };
  /** Gộp body `r` (db) vào body `l` (đang có). Trả body mới. */
  function mergeBodies(name, l, r) {
    const rNewer = (r._ts || 0) > (l._ts || 0);
    const _ts = Math.max(l._ts || 0, r._ts || 0);
    if (name === 'core') {
      const out = { v: 1, _ts, settings: rNewer ? r.settings || l.settings : l.settings || r.settings };
      for (const k of ['topics', 'problems', 'checkpoints', 'library']) out[k] = mergeMap(l[k], r[k], rNewer);
      out.tests = unionBy(l.tests, r.tests, (t) => t.id);
      out.dataLog = unionBy(l.dataLog, r.dataLog, (e) => e.at + e.action).sort((a, b) => a.at - b.at).slice(-100);
      return out;
    }
    if (name === 'notes') {
      const notes = { ...(l.notes || {}) };
      for (const [k, v] of Object.entries(r.notes || {})) if (!(k in notes) || (rNewer && notes[k] !== v)) notes[k] = v;
      return { v: 1, _ts, notes };
    }
    if (name.startsWith('sessions-')) {
      const removed = [...new Set([...(l.removed || []), ...(r.removed || [])])];
      const gone = new Set(removed);
      const byId = new Map();
      for (const s of [...(rNewer ? l.sessions : r.sessions) || [], ...(rNewer ? r.sessions : l.sessions) || []]) if (s && !gone.has(s.id)) byId.set(s.id, s);
      return { v: 1, _ts, month: name.slice(9), sessions: [...byId.values()].sort((a, b) => a.start - b.start), removed };
    }
    return rNewer ? r : l;
  }

  // ---------- remote (claude.ai db) ----------
  let synced = false;           // đã đọc db ít nhất một lần: chỉ ghi lên db sau mốc này (tránh ghi đè bằng dữ liệu cũ)
  let lastError = '';
  const statusFns = new Set();
  function setMode(m, err) { mode = m; if (err !== undefined) lastError = err; statusFns.forEach((fn) => fn(mode, lastError)); }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /** Đọc db và gộp vào dữ liệu đang có. Trả danh sách document thay đổi ở máy này. */
  async function pull() {
    const snap = await remoteCol.get();
    const changed = [];
    const remoteNames = new Set();
    for (const d of snap.docs) {
      if (!d.exists) continue;
      remoteNames.add(d.id);
      if (forced.has(d.id)) { dirty.add(d.id); continue; }
      const r = d.data() || {};
      const l = docBody(d.id);
      if (!l) continue;
      const m = mergeBodies(d.id, l, r);
      if (!same(m, l)) { applyDoc(d.id, m); saveLocal(d.id); changed.push(d.id); }
      docTs[d.id] = m._ts || 0;
      if (!same(stripTs(m), stripTs(r))) dirty.add(d.id); // máy này có thứ db chưa có
    }
    for (const n of allDocNames()) if (!remoteNames.has(n) && docTs[n]) dirty.add(n);
    state.sessions.sort((a, b) => a.start - b.start);
    return changed;
  }
  const stripTs = (b) => { const { _ts, ...rest } = b || {}; return rest; };

  let backend = 'local';   // 'claude' | 'firebase' | 'local'
  let connecting = null;

  /** Kho dữ liệu dùng được: kho của claude.ai nếu đang chạy trên claude.ai, Firebase nếu đã cấu hình và đăng nhập */
  async function openRemote() {
    if (window.claude && typeof window.claude.use === 'function') {
      try {
        const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
        if (!db || !user) return null;
        const uid = await user.id();
        if (!uid) return null;
        backend = 'claude';
        return db.collection('data/users/' + uid);
      } catch (e) {
        console.warn('Không dùng được db, chạy chế độ local:', e && (e.code || e.message));
        return null;
      }
    }
    if (LT.cloud && LT.cloud.configured && (await LT.cloud.init())) {
      const col = LT.cloud.collection();
      if (col) { backend = 'firebase'; return col; }
    }
    return null;
  }

  function connect() {
    if (!connecting) connecting = connectOnce().finally(() => { connecting = null; });
    return connecting;
  }

  async function connectOnce() {
    remoteCol = await openRemote();
    if (!remoteCol) { backend = 'local'; synced = false; setMode('local'); return false; }
    const col = remoteCol;
    setMode('connecting');
    // db có thể chậm: không bỏ cuộc sau một lần chờ, thử lại với khoảng chờ tăng dần
    for (let i = 0; ; i++) {
      try {
        const changed = await pull();
        synced = true; setMode('sync', '');
        if (dirty.size) flush();
        if (changed.length) listeners.forEach((fn) => fn(changed, { remote: true }));
        return true;
      } catch (e) {
        if (remoteCol !== col) return false; // đã đăng xuất / đổi tài khoản trong lúc chờ
        console.warn('đọc db lỗi, thử lại', e);
        setMode('connecting', String(e && (e.message || e.code) || e));
        await sleep(Math.min(30000, 2000 * 2 ** i));
      }
    }
  }

  // ---------- ghi ----------
  let flushing = false;
  const flush = LT.debounce(async () => {
    if (!remoteCol || !synced) return;           // chưa đọc được db: giữ nguyên hàng đợi, ghi khi kết nối xong
    if (flushing) { flush(); return; }
    flushing = true;
    try {
      // đọc lại db ngay trước khi ghi để không đè thay đổi từ nơi khác đang mở
      try {
        const changed = await pull();
        if (changed.length) listeners.forEach((fn) => fn(changed, { remote: true }));
      } catch (e) { console.warn('đọc db trước khi ghi lỗi', e); }
      const names = [...dirty]; dirty.clear();
      for (const n of names) {
        try { await remoteCol.doc(n).set(docBody(n)); forced.delete(n); }
        catch (e) {
          console.warn('ghi db lỗi', n, e);
          dirty.add(n);
          setMode('error', 'ghi ' + n + ': ' + (e && (e.message || e.code) || e));
          if (e && e.code === 'quota_exceeded') { LT.toast('Kho dữ liệu đã đầy: hãy xuất JSON và xoá bớt phiên học cũ.'); dirty.delete(n); }
        }
      }
      if (!dirty.size && mode !== 'sync') setMode('sync', '');
    } finally { flushing = false; }
    if (dirty.size) setTimeout(flush, 5000);
  }, 800);

  // Lấy thay đổi từ nơi khác khi quay lại trang và định kỳ
  async function refresh() {
    if (!remoteCol || !synced || flushing) return;
    try {
      const changed = await pull();
      if (changed.length) listeners.forEach((fn) => fn(changed, { remote: true }));
      if (dirty.size) flush();
    } catch (e) { console.warn('đọc db lỗi', e); }
  }
  // Đăng nhập / đăng xuất Firebase: kết nối lại (đăng xuất thì về LOCAL, dữ liệu trên máy giữ nguyên)
  if (LT.cloud && LT.cloud.configured) LT.cloud.onUser(() => { remoteCol = null; synced = false; connect(); });

  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(); });
  window.addEventListener('focus', refresh);
  setInterval(refresh, 60000);

  function touch(...names) {
    const now = Date.now();
    for (const n of names) { docTs[n] = now; saveLocal(n); dirty.add(n); } // local ghi ngay, db ghi trễ (gộp)
    flush();
    listeners.forEach((fn) => fn(names, { remote: false }));
  }
  const touchSession = (s) => touch('sessions-' + monthOf(s.start));

  // ---------- nhật ký, sao lưu, gộp ----------
  const where = () => (mode === 'sync' ? 'claude.ai' : location.protocol === 'file:' ? 'máy (file)' : 'máy (' + location.host + ')');
  function pushLog(action, note) {
    state.dataLog = [...(state.dataLog || []), { at: Date.now(), action, where: where(), note }].slice(-100);
  }
  function backup(reason) {
    try { localStorage.setItem(BACKUP_KEY, JSON.stringify({ at: Date.now(), reason, json: exportText() })); return true; }
    catch (e) { console.warn('không lưu được bản sao lưu', e); return false; }
  }
  function parseExport(text) {
    const obj = JSON.parse(text);
    if (!obj || obj.app !== 'QuanLyHocTap' || !obj.docs) throw new Error('File không đúng định dạng xuất của QuanLyHocTap');
    const sessions = [];
    for (const [n, b] of Object.entries(obj.docs)) if (n.startsWith('sessions-') && b && Array.isArray(b.sessions)) sessions.push(...b.sessions);
    return { exportedAt: obj.exportedAt, from: obj.from, core: obj.docs.core || {}, notes: obj.docs.notes || {}, sessions };
  }

  /** Tính kết quả gộp `inc` vào dữ liệu hiện tại. Không đổi state; trả {stats, result}.
   *  Quy tắc: phiên học và kiểm tra gộp theo id (trùng thì giữ bản đang có); chủ đề/bài/checkpoint/tài liệu
   *  gộp theo khoá, trùng khoá thì bản sửa sau thắng (bài tập theo updatedAt, còn lại theo thời điểm sửa của cả gói);
   *  cài đặt lấy của gói sửa sau (lịch riêng theo ngày thì gộp); ghi chú khác nhau thì nối cả hai. */
  function planMerge(inc) {
    const incNewer = (inc.core._ts || 0) > (docTs.core || 0);
    const stats = { sessions: 0, trees: 0, sessionsDup: 0, tests: 0, notes: 0, added: 0, updated: 0, settings: false };
    const have = new Set(state.sessions.map((s) => s.id));
    const newSessions = [];
    for (const s of inc.sessions) {
      if (!s || !s.start) continue;
      const id = s.id || `${s.start}-${s.block || ''}`;
      if (have.has(id)) { stats.sessionsDup++; continue; }
      have.add(id); newSessions.push({ ...s, id });
      stats.sessions++; if (s.completed) stats.trees++;
    }
    const maps = {};
    for (const k of ['topics', 'problems', 'checkpoints', 'library']) {
      const cur = { ...state[k] }; const other = inc.core[k] || {};
      for (const [key, v] of Object.entries(other)) {
        if (!(key in cur)) { cur[key] = v; stats.added++; continue; }
        if (same(cur[key], v)) continue;
        const takeInc = k === 'problems' && cur[key]?.updatedAt && v?.updatedAt ? v.updatedAt > cur[key].updatedAt : incNewer;
        if (takeInc) { cur[key] = v; stats.updated++; }
      }
      maps[k] = cur;
    }
    const testIds = new Set(state.tests.map((t) => t.id));
    const tests = [...state.tests];
    for (const t of inc.core.tests || []) if (t && !testIds.has(t.id)) { tests.push(t); testIds.add(t.id); stats.tests++; }
    let settings = state.settings;
    if (incNewer && inc.core.settings && !same(inc.core.settings, state.settings)) {
      settings = { ...defaults().settings, ...inc.core.settings, dayOverrides: { ...(state.settings.dayOverrides || {}), ...(inc.core.settings.dayOverrides || {}) } };
      stats.settings = true;
    }
    const notes = { ...state.notes };
    for (const [k, v] of Object.entries(inc.notes.notes || {})) {
      const c = notes[k];
      if (!v || c === v) continue;
      if (!c || v.includes(c)) notes[k] = v;
      else if (c.includes(v)) continue;
      else notes[k] = c + '\n\n---\n*(gộp từ bản khác)*\n\n' + v;
      stats.notes++;
    }
    const logAt = new Set((state.dataLog || []).map((e) => e.at + e.action));
    const dataLog = [...(state.dataLog || []), ...(inc.core.dataLog || []).filter((e) => e && !logAt.has(e.at + e.action))].sort((a, b) => a.at - b.at).slice(-100);
    return { stats, result: { newSessions, maps, tests, settings, notes, dataLog } };
  }
  function summary(st) {
    const parts = [`+${st.sessions} phiên (${st.trees} cây)`];
    if (st.sessionsDup) parts.push(`${st.sessionsDup} phiên trùng bỏ qua`);
    if (st.added || st.updated) parts.push(`tiến độ +${st.added} mục, ${st.updated} mục cập nhật`);
    if (st.tests) parts.push(`+${st.tests} lần kiểm tra`);
    if (st.notes) parts.push(`${st.notes} ghi chú gộp`);
    if (st.settings) parts.push('cài đặt theo bản mới hơn');
    return parts.join(' · ');
  }
  const exportText = () => JSON.stringify({ app: 'QuanLyHocTap', exportedAt: new Date().toISOString(), from: where(), docs: Object.fromEntries(allDocNames().map((n) => [n, docBody(n)])) }, null, 1);

  // ---------- API nghiệp vụ ----------
  const S = {
    state,
    get mode() { return mode; },
    get lastError() { return lastError; },
    get backend() { return backend; },
    onStatus: (fn) => { statusFns.add(fn); return () => statusFns.delete(fn); },
    refresh,
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    touch,

    topic: (id) => state.topics[id] || { status: 'none' },
    setTopicStatus(id, status) {
      const cur = state.topics[id] || {};
      const now = LT.dayKey();
      state.topics[id] = { ...cur, at: Date.now(), status, startedAt: cur.startedAt || (status !== 'none' ? now : undefined), doneAt: status === 'done' || status === 'skip' ? now : undefined };
      touch('core');
    },
    problem: (pid) => state.problems[pid] || { status: 'todo', wa: 0 },
    setProblem(pid, patch) {
      const cur = state.problems[pid] || { status: 'todo', wa: 0 };
      const next = { ...cur, ...patch, updatedAt: Date.now() };
      // Ôn tập ngắt quãng: 3 → 7 → 21 ngày
      if (patch.status === 'redo' || patch.status === 'hint') next.review = { stage: 0, due: LT.dayKey(LT.addDays(new Date(), 3)) };
      if (patch.status === 'ac' && cur.review) next.review = null;
      state.problems[pid] = next;
      touch('core');
    },
    reviewResult(pid, ok) {
      const p = state.problems[pid]; if (!p) return;
      const gaps = [3, 7, 21];
      const stage = ok ? (p.review?.stage ?? 0) + 1 : 0;
      p.review = stage >= gaps.length ? null : { stage, due: LT.dayKey(LT.addDays(new Date(), gaps[stage])) };
      if (!p.review && ok) p.status = p.status === 'hint' ? 'hint' : 'ac';
      touch('core');
    },
    checkpoint: (tid, cid) => state.checkpoints[`${tid}/${cid}`] || { done: false },
    setCheckpoint(tid, cid, patch) {
      const k = `${tid}/${cid}`;
      const cur = state.checkpoints[k] || { done: false };
      state.checkpoints[k] = { ...cur, ...patch, at: Date.now(), date: patch.done ? cur.date || LT.dayKey() : patch.done === false ? null : cur.date };
      touch('core');
    },
    note: (tid) => state.notes[tid] || '',
    setNote(tid, text) { state.notes[tid] = text; touch('notes'); },
    appendNote(tid, text) { state.notes[tid] = (state.notes[tid] ? state.notes[tid] + '\n\n' : '') + text; touch('notes'); },

    addSession(s) {
      s.id = s.id || `${s.start}-${Math.random().toString(36).slice(2, 7)}`;
      state.sessions.push(s); state.sessions.sort((a, b) => a.start - b.start);
      touchSession(s);
    },
    updateSession(id, patch) {
      const s = state.sessions.find((x) => x.id === id); if (!s) return;
      Object.assign(s, patch); touchSession(s);
    },
    deleteSession(id) {
      const s = state.sessions.find((x) => x.id === id); if (!s) return;
      state.sessions = state.sessions.filter((x) => x.id !== id);
      state.removed = [...(state.removed || []), { id, m: monthOf(s.start) }];
      touchSession(s);
    },
    addTest(t) { t.id = t.id || String(Date.now()); state.tests.push(t); touch('core'); },
    setSetting(k, v) { state.settings[k] = v; touch('core'); },
    setLibrary(id, st) { if (st) state.library[id] = st; else delete state.library[id]; touch('core'); },

    // ----- timer đang chạy: chỉ lưu trên thiết bị này -----
    getActive() { try { return JSON.parse(localStorage.getItem(PREFIX + 'active')); } catch { return null; } },
    setActive(a) { if (a) localStorage.setItem(PREFIX + 'active', JSON.stringify(a)); else localStorage.removeItem(PREFIX + 'active'); },

    /** Xuất toàn bộ dữ liệu. log=true ghi một dòng nhật ký (nút Tải/Sao chép). */
    exportJSON(log = false) {
      if (log) { pushLog('export', `${state.sessions.length} phiên`); touch('core'); }
      return exportText();
    },
    get syncPending() { return dirty.size > 0 || flushing; },
    /** Xem trước kết quả gộp, không đổi dữ liệu */
    previewMerge(text) { const inc = parseExport(text); const { stats } = planMerge(inc); return { stats, summary: summary(stats), exportedAt: inc.exportedAt, from: inc.from }; },
    /** Gộp gói JSON vào dữ liệu hiện tại; sao lưu trước; trên claude.ai thì tự gửi lên db. */
    mergeJSON(text) {
      const inc = parseExport(text);
      const { stats, result } = planMerge(inc);
      backup('trước khi gộp');
      const months = new Set(result.newSessions.map((s) => 'sessions-' + monthOf(s.start)));
      state.sessions.push(...result.newSessions); state.sessions.sort((a, b) => a.start - b.start);
      Object.assign(state, result.maps);
      state.tests = result.tests; state.settings = result.settings; state.dataLog = result.dataLog;
      const notesChanged = !same(state.notes, result.notes); state.notes = result.notes;
      pushLog('merge', `từ ${inc.from || 'bản xuất'}${inc.exportedAt ? ' ' + new Date(inc.exportedAt).toLocaleString('vi-VN') : ''}: ${summary(stats)}`);
      touch('core', ...(notesChanged ? ['notes'] : []), ...months);
      return { stats, summary: summary(stats) };
    },
    backupInfo() { try { const b = JSON.parse(localStorage.getItem(BACKUP_KEY)); return b ? { at: b.at, reason: b.reason } : null; } catch { return null; } },
    restoreBackup() {
      const b = JSON.parse(localStorage.getItem(BACKUP_KEY) || 'null'); if (!b) throw new Error('Không có bản sao lưu');
      S.importJSON(b.json, { noBackup: true, action: 'restore', note: `khôi phục bản ${b.reason} (${new Date(b.at).toLocaleString('vi-VN')})` });
      localStorage.removeItem(BACKUP_KEY);
    },
    importJSON(text, { noBackup = false, action = 'import', note = 'ghi đè toàn bộ' } = {}) {
      const obj = JSON.parse(text);
      if (!obj || obj.app !== 'QuanLyHocTap' || !obj.docs) throw new Error('File không đúng định dạng xuất của QuanLyHocTap');
      if (!noBackup) backup('trước khi ' + (action === 'reset' ? 'xoá dữ liệu' : 'ghi đè'));
      const keepLog = state.dataLog || [];
      const before = allDocNames(); // các tháng cũ cũng phải được ghi lại (thành rỗng nếu không còn)
      Object.assign(state, defaults());
      for (const [n, b] of Object.entries(obj.docs)) applyDoc(n, b);
      state.sessions.sort((a, b) => a.start - b.start);
      // Nhật ký giữ lại qua lần ghi đè (gộp với nhật ký của gói nhập)
      const seen = new Set((state.dataLog || []).map((e) => e.at + e.action));
      state.dataLog = [...(state.dataLog || []), ...keepLog.filter((e) => !seen.has(e.at + e.action))].sort((a, b) => a.at - b.at);
      pushLog(action, note);
      const names = [...new Set([...before, ...allDocNames()])];
      names.forEach((n) => forced.add(n));
      touch(...names);
    },

    /** Đọc local ngay (đồng bộ), rồi kết nối db ở nền. Promise trả true khi đã đọc được db. */
    init() {
      try { loadLocal(); } catch (e) { console.warn('không đọc được localStorage', e); }
      return connect();
    },
  };
  LT.store = S;
})();
