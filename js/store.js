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
      dayOverrides: {},  // 'YYYY-MM-DD' -> {minutes, plan:[id khối]} (ngoại lệ cho riêng một ngày)
    },
    topics: {},      // topicId -> {status, startedAt, doneAt}
    problems: {},    // pid -> {status, wa, link, note, updatedAt, review:{stage, due}}
    checkpoints: {}, // "topicId/CPx" -> {done, date, evidence}
    library: {},     // refId -> 'reading' | 'done'
    tests: [],       // {id, subject, date, c, note}
    notes: {},       // topicId -> markdown
    sessions: [],    // {id, start, end, planned, actual, block, topic, completed, focus, energy, distractions, leaves, result, manual}
  });

  const state = defaults();
  const listeners = new Set();
  let mode = 'local';
  let remoteCol = null;
  const dirty = new Set();

  // ---------- (de)serialise theo document ----------
  const monthOf = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
  // Dấu thời gian sửa đổi cuối của từng document: dùng để chọn bản mới hơn giữa local và db.
  const docTs = {};
  function docBody(name) {
    const _ts = docTs[name] || 0;
    if (name === 'core') {
      const { settings, topics, problems, checkpoints, library, tests } = state;
      return { v: 1, _ts, settings, topics, problems, checkpoints, library, tests };
    }
    if (name === 'notes') return { v: 1, _ts, notes: state.notes };
    if (name.startsWith('sessions-')) {
      const m = name.slice(9);
      return { v: 1, _ts, month: m, sessions: state.sessions.filter((s) => monthOf(s.start) === m) };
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
    } else if (name === 'notes') {
      state.notes = body.notes || {};
    } else if (name.startsWith('sessions-')) {
      const m = name.slice(9);
      state.sessions = state.sessions.filter((s) => monthOf(s.start) !== m).concat(body.sessions || []);
    }
  }
  const allDocNames = () => ['core', 'notes', ...new Set(state.sessions.map((s) => 'sessions-' + monthOf(s.start)))];

  // ---------- local ----------
  function loadLocal() {
    const names = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX) && k !== PREFIX + 'active') names.push(k.slice(PREFIX.length));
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

  // ---------- remote (claude.ai db) ----------
  function withTimeout(p, ms) {
    return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  }
  async function tryRemote() {
    if (!window.claude || typeof window.claude.use !== 'function') return false;
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return false;
      const uid = await user.id();
      if (!uid) return false;
      remoteCol = db.collection('data/users/' + uid);
      const snap = await withTimeout(remoteCol.get(), 10000);
      // Với từng document: bản nào sửa sau thì thắng. Bản local mới hơn (hoặc db chưa có) được đẩy lên.
      const remoteNames = new Set();
      const docs = [...snap.docs].sort((a, b) => (a.id === 'core' ? -1 : b.id === 'core' ? 1 : 0));
      for (const d of docs) {
        if (!d.exists) continue;
        remoteNames.add(d.id);
        const body = d.data();
        const rts = body?._ts || 0;
        if ((docTs[d.id] || 0) > rts) { dirty.add(d.id); continue; }
        applyDoc(d.id, body); docTs[d.id] = rts; saveLocal(d.id);
      }
      for (const n of allDocNames()) if (!remoteNames.has(n) && docTs[n]) dirty.add(n);
      state.sessions.sort((a, b) => a.start - b.start);
      if (dirty.size) flush();
      mode = 'sync';
      return true;
    } catch (e) {
      console.warn('Không dùng được db, chạy chế độ local:', e && (e.code || e.message));
      remoteCol = null;
      return false;
    }
  }

  // ---------- ghi ----------
  let flushing = false;
  const flush = LT.debounce(async () => {
    if (flushing) { flush(); return; }
    flushing = true;
    const names = [...dirty]; dirty.clear();
    for (const n of names) {
      if (remoteCol) {
        try { await remoteCol.doc(n).set(docBody(n)); }
        catch (e) {
          console.warn('ghi db lỗi', n, e);
          if (e && e.code === 'unavailable') { dirty.add(n); }
          else if (e && e.code === 'quota_exceeded') LT.toast('Kho dữ liệu đã đầy: hãy xuất JSON và xoá bớt phiên học cũ.');
        }
      }
    }
    flushing = false;
    if (dirty.size) flush();
  }, 800);

  function touch(...names) {
    const now = Date.now();
    for (const n of names) { docTs[n] = now; saveLocal(n); dirty.add(n); } // local ghi ngay, db ghi trễ (gộp)
    flush();
    listeners.forEach((fn) => fn(names));
  }
  const touchSession = (s) => touch('sessions-' + monthOf(s.start));

  // ---------- API nghiệp vụ ----------
  const S = {
    state,
    get mode() { return mode; },
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    touch,

    topic: (id) => state.topics[id] || { status: 'none' },
    setTopicStatus(id, status) {
      const cur = state.topics[id] || {};
      const now = LT.dayKey();
      state.topics[id] = { ...cur, status, startedAt: cur.startedAt || (status !== 'none' ? now : undefined), doneAt: status === 'done' || status === 'skip' ? now : undefined };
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
      state.checkpoints[k] = { ...cur, ...patch, date: patch.done ? cur.date || LT.dayKey() : patch.done === false ? null : cur.date };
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
      state.sessions = state.sessions.filter((x) => x.id !== id); touchSession(s);
    },
    addTest(t) { t.id = t.id || String(Date.now()); state.tests.push(t); touch('core'); },
    setSetting(k, v) { state.settings[k] = v; touch('core'); },
    setLibrary(id, st) { if (st) state.library[id] = st; else delete state.library[id]; touch('core'); },

    // ----- timer đang chạy: chỉ lưu trên thiết bị này -----
    getActive() { try { return JSON.parse(localStorage.getItem(PREFIX + 'active')); } catch { return null; } },
    setActive(a) { if (a) localStorage.setItem(PREFIX + 'active', JSON.stringify(a)); else localStorage.removeItem(PREFIX + 'active'); },

    exportJSON() {
      return JSON.stringify({ app: 'QuanLyHocTap', exportedAt: new Date().toISOString(), docs: Object.fromEntries(allDocNames().map((n) => [n, docBody(n)])) }, null, 1);
    },
    importJSON(text) {
      const obj = JSON.parse(text);
      if (!obj || obj.app !== 'QuanLyHocTap' || !obj.docs) throw new Error('File không đúng định dạng xuất của QuanLyHocTap');
      const before = allDocNames(); // các tháng cũ cũng phải được ghi lại (thành rỗng nếu không còn)
      Object.assign(state, defaults());
      for (const [n, b] of Object.entries(obj.docs)) applyDoc(n, b);
      state.sessions.sort((a, b) => a.start - b.start);
      touch(...new Set([...before, ...allDocNames()]));
    },

    async init() {
      loadLocal();
      const ok = await tryRemote();
      return ok;
    },
  };
  LT.store = S;
})();
