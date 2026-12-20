/* Tính tiến độ.
 *  p_t = α·(checkpoint đạt / tổng) + (1−α)·(Σ s_q trên bài cốt lõi / số bài cốt lõi),  s_q = 1 (AC), 0.5 (AC nhờ gợi ý)
 *        (chủ đề không có bài cốt lõi, như chủ đề đề cương, thì p_t = checkpoint đạt / tổng)
 *  P   = Σ h_t p_t / Σ h_t                      (trung bình theo giờ ước tính, chỉ chủ đề chi tiết)
 *  Không có chỉ số nhịp theo lịch: lịch học không đều nên tiến độ đo bằng chủ đề xong và giờ đã học.
 */
(function () {
  const LT = window.LT;
  const S = () => LT.store;

  function subjectContent(id) { return LT.data.content[id] || null; }
  function allTopics(subjectId = 'algo') { return subjectContent(subjectId)?.topics || []; }

  /** 'T1·la-eigen' → 'la-eigen' (id chủ đề là duy nhất giữa các môn nên bỏ mã môn vẫn tra được) */
  const pid = (p) => (p.includes('·') ? p.split('·')[1] : p);

  /** Chủ đề đề cương (bậc `locked`, phần tử `topics` là object) ở dạng chủ đề rút gọn: có tier, 2 checkpoint
   *  sinh từ dòng Làm/Hiểu (id cố định `lam`, `hieu` — bản chi tiết sau này giữ hai id này), không có bài tập. */
  function outlineCheckpoints(x) {
    const cps = [];
    if (x.practice || !x.understand) cps.push({ id: 'lam', text: x.practice || 'Hoàn thành phần thực hành của chủ đề', evidence: 'đầu ra của dòng Làm: link code/notebook, ảnh lời giải, hoặc mô tả trong Ghi chú' });
    if (x.understand) cps.push({ id: 'hieu', text: `Trả lời được các câu Hiểu: ${x.understand}`, evidence: 'câu trả lời tự viết trong Ghi chú, không nhìn tài liệu' });
    return cps;
  }
  let olCache = null;
  function outlineIndex() {
    if (olCache) return olCache;
    olCache = {};
    for (const [sid, c] of Object.entries(LT.data.content)) {
      olCache[sid] = [];
      for (const tier of c.tiers || []) {
        if (!tier.locked) continue;
        for (const x of tier.topics || []) {
          if (!x || typeof x !== 'object') continue;
          olCache[sid].push({ ...x, outline: true, tier: tier.key, title_en: x.title_en || '', hours: x.hours || 1,
            prereqRaw: x.prereq || [], prereq: (x.prereq || []).map(pid), problems: [], checkpoints: outlineCheckpoints(x) });
        }
      }
    }
    return olCache;
  }
  const outlineTopics = (subjectId) => outlineIndex()[subjectId] || [];
  /** Mọi chủ đề học được của một môn: chi tiết trước, rồi đề cương */
  const studyTopics = (subjectId) => [...allTopics(subjectId), ...outlineTopics(subjectId)];

  function topicById(id) {
    for (const sub of Object.values(LT.data.content)) {
      const t = sub.topics.find((x) => x.id === id);
      if (t) return t;
    }
    for (const list of Object.values(outlineIndex())) {
      const t = list.find((x) => x.id === id);
      if (t) return t;
    }
    return null;
  }
  function subjectOfTopic(id) {
    for (const [sid, sub] of Object.entries(LT.data.content)) if (sub.topics.some((x) => x.id === id)) return sid;
    for (const [sid, list] of Object.entries(outlineIndex())) if (list.some((x) => x.id === id)) return sid;
    return null;
  }

  const probScore = (st) => (st === 'ac' ? 1 : st === 'hint' ? 0.5 : 0);

  function topicProgress(t) {
    const st = S().topic(t.id).status;
    if (st === 'done' || st === 'skip') return 1;
    const alpha = S().state.settings.alpha ?? 0.6;
    const cps = t.checkpoints || [];
    const cpDone = cps.filter((c) => S().checkpoint(t.id, c.id).done).length;
    const core = (t.problems || []).filter((p) => p.core);
    const coreScore = core.reduce((a, p) => a + probScore(S().problem(p.pid).status), 0);
    const a = cps.length ? cpDone / cps.length : 0;
    const b = core.length ? coreScore / core.length : 0;
    if (!core.length) return a;
    if (!cps.length) return b;
    return alpha * a + (1 - alpha) * b;
  }

  function weighted(topics) {
    const H = topics.reduce((a, t) => a + (t.hours || 1), 0);
    if (!H) return 0;
    return topics.reduce((a, t) => a + (t.hours || 1) * topicProgress(t), 0) / H;
  }
  const tierProgress = (subjectId, tierKey) => weighted(studyTopics(subjectId).filter((t) => t.tier === tierKey));
  const subjectProgress = (subjectId) => weighted(allTopics(subjectId));

  function isUnlocked(t) {
    return (t.prereq || []).every((p) => ['done', 'skip'].includes(S().topic(pid(p)).status));
  }
  function canMarkDone(t) {
    return (t.checkpoints || []).every((c) => S().checkpoint(t.id, c.id).done);
  }

  /** Các giai đoạn lộ trình: bản đã sửa ở Lịch (settings.phases), không có thì theo nội dung */
  function phases() {
    const own = S().state.settings.phases;
    return Array.isArray(own) && own.length ? own : LT.data.schedule.phases;
  }

  /** Thông tin tuần theo ngày bắt đầu lộ trình. Giai đoạn chọn tay ở Lịch (settings.currentPhase) thắng giai đoạn tính theo ngày. */
  function timeline(now = new Date()) {
    const st = S().state.settings;
    const start = LT.parseDay(st.startDate);
    const days = LT.daysBetween(start, now);
    const week = Math.floor(days / 7) + 1; // tuần thứ mấy (1-based); ≤0 nghĩa là chưa bắt đầu
    const every = st.lightWeekEvery || 0;
    const isLight = week > 0 && every > 0 && week % every === 0;
    const studyWeeks = week <= 0 ? 0 : (week - 1) - (every ? Math.floor((week - 1) / every) : 0) + (isLight ? 0 : ((days % 7) + 1) / 7);
    let acc = 0, phase = null;
    for (const p of phases()) {
      if (week > acc && week <= acc + p.weeks) { phase = { ...p, weekInPhase: week - acc }; break; }
      acc += p.weeks;
    }
    const fixed = st.currentPhase && phases().find((p) => p.id === st.currentPhase);
    if (fixed) phase = { ...fixed, manual: true };
    return { start, days, week, isLight, studyWeeks, phase };
  }

  // ---------- hoạt động học (không phụ thuộc lịch) ----------
  const STARTED = ['learning', 'done', 'skip'];
  /** Phút đã học theo môn từ các phiên có gắn chủ đề: {sid: {min, last}} (last = dayKey phiên gần nhất) */
  function minutesBySubject(list = S().state.sessions) {
    const out = {};
    for (const s of list) {
      if (!s.topic) continue;
      const sid = subjectOfTopic(s.topic); if (!sid) continue;
      const o = out[sid] || (out[sid] = { min: 0, last: null });
      o.min += s.actual || 0;
      const d = LT.dayKey(new Date(s.start)); if (!o.last || d > o.last) o.last = d;
    }
    return out;
  }
  /** Đếm trạng thái chủ đề (chi tiết + đề cương) của một môn hoặc mọi môn */
  function topicCounts(subjectId) {
    const ids = subjectId ? [subjectId] : LT.data.subjects.map((s) => s.id);
    const c = { total: 0, none: 0, learning: 0, done: 0, skip: 0 };
    for (const sid of ids) for (const t of studyTopics(sid)) { c.total++; c[S().topic(t.id).status || 'none']++; }
    return c;
  }
  /** Chủ đề đang học ở mọi môn, mới đụng tới gần nhất trước */
  function learningTopics(filter = () => true) {
    const out = [];
    for (const s of LT.data.subjects) if (filter(s)) for (const t of studyTopics(s.id)) if (S().topic(t.id).status === 'learning') out.push(t);
    return out.sort((a, b) => (S().topic(b.id).at || 0) - (S().topic(a.id).at || 0));
  }
  /** Đề xuất bắt đầu: chủ đề đầu tiên chưa học, đủ tiên quyết của từng môn. Ưu tiên môn đã bắt đầu học;
   *  chưa môn nào bắt đầu thì theo thứ tự môn trong subjects.yaml. */
  function freshTopics(n = 3, filter = () => true) {
    const subs = LT.data.subjects.filter((s) => filter(s) && studyTopics(s.id).length);
    const begun = subs.filter((s) => studyTopics(s.id).some((t) => STARTED.includes(S().topic(t.id).status)));
    const out = [];
    for (const s of begun.length ? begun : subs) {
      const t = studyTopics(s.id).find((x) => (S().topic(x.id).status || 'none') === 'none' && isUnlocked(x));
      if (t) out.push(t);
      if (out.length >= n) break;
    }
    return out;
  }

  /** Ngoại lệ cho riêng một ngày (màn Lịch): {minutes, plan} hoặc null */
  function dayOverride(date = new Date()) {
    return S().state.settings.dayOverrides?.[LT.dayKey(date)] || null;
  }

  /** Phút mục tiêu của một ngày (giảm 50% trong tuần nhẹ; ngoại lệ theo ngày thì dùng đúng số đã đặt) */
  function targetMinutes(date = new Date()) {
    const st = S().state.settings;
    const ov = dayOverride(date);
    if (ov && ov.minutes != null) return Number(ov.minutes) || 0;
    const base = Number(st.dailyMinutes[String(date.getDay())] || 0);
    const tl = timeline(date);
    return tl.isLight ? Math.round(base / 2) : base;
  }

  /** Thứ tự + tập khối học của một ngày: ngoại lệ theo ngày > mẫu theo thứ > mọi khối theo thứ tự mặc định */
  function planFor(date = new Date()) {
    const st = S().state.settings;
    const ids = st.blocks.map((b) => b.id);
    const ov = dayOverride(date);
    const pick = (list) => list.filter((id) => ids.includes(id));
    if (ov?.plan) return { ids: pick(ov.plan), source: 'date' };
    const wk = st.dayPlans?.[String(date.getDay())];
    if (wk) return { ids: pick(wk), source: 'weekday' };
    return { ids, source: 'default' };
  }
  function weekTargetMinutes(date = new Date()) {
    const d0 = LT.addDays(date, -((date.getDay() + 6) % 7)); // thứ Hai
    let sum = 0;
    for (let i = 0; i < 7; i++) sum += targetMinutes(LT.addDays(d0, i));
    return sum;
  }

  /** Chia `total` phút theo trọng số: tổng đúng bằng total, làm tròn bội 5 khi được.
   *  Trọng số đã khớp tổng thì giữ nguyên (phút người dùng tự đặt cho từng khối). */
  function distribute(ws, total) {
    total = Math.round(Number(total) || 0);
    if (!total || !ws.length) return ws.map(() => 0);
    const sum = ws.reduce((a, b) => a + b, 0);
    if (sum === total) return [...ws];
    const w = sum > 0 ? ws : ws.map(() => 1); const W = sum > 0 ? sum : ws.length;
    const unit = total % 5 === 0 ? 5 : 1; const U = total / unit;
    const raw = w.map((x) => (x * U) / W); const out = raw.map(Math.floor);
    let left = U - out.reduce((a, b) => a + b, 0);
    raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
    return out.map((x) => x * unit);
  }

  /** Phút từng khối đã đặt riêng (ngoại lệ ngày > mẫu theo thứ); null = co giãn theo phút mặc định của khối */
  function blockMins(date = new Date()) {
    const st = S().state.settings;
    const ov = dayOverride(date);
    if (ov?.plan && ov.mins) return ov.mins;
    return st.dayMins?.[String(date.getDay())] || null;
  }

  /** Giờ bắt đầu học trong ngày ('HH:MM') hoặc '' */
  function dayStart(date = new Date()) {
    const ov = dayOverride(date);
    if (ov && ov.start != null) return ov.start;
    return S().state.settings.dayStart?.[String(date.getDay())] || '';
  }

  /** Các khối học của một ngày theo thứ tự trong Lịch, co giãn cho khớp số phút mục tiêu */
  function dayBlocks(date = new Date(), target = targetMinutes(date)) {
    const st = S().state.settings;
    const blocks = planFor(date).ids.map((id) => st.blocks.find((b) => b.id === id)).filter(Boolean);
    if (!target || !blocks.length) return [];
    const own = blockMins(date) || {};
    const mins = distribute(blocks.map((b) => Number(own[b.id] ?? b.minutes) || 0), target);
    return blocks.map((b, i) => ({ ...b, minutes: mins[i] }));
  }
  const todayBlocks = dayBlocks;

  /** Bài đến hạn ôn */
  function dueReviews(date = new Date()) {
    const today = LT.dayKey(date);
    const out = [];
    const index = {};
    for (const sub of Object.values(LT.data.content)) for (const t of sub.topics) for (const p of t.problems) index[p.pid] = index[p.pid] || { ...p, topic: t };
    for (const [pid, p] of Object.entries(S().state.problems)) {
      if (p.review && p.review.due <= today && index[pid]) out.push({ ...index[pid], state: p });
    }
    return out;
  }

  /** P_m = w·max(0, t − c)·(1 + d) cho bảng kiểm tra; d lấy từ cột "Nền cho" trong bộ đề */
  const DEPENDS = { t0: 6, t1: 4, t2: 2, t3: 3, t4: 1, t5: 2, algo: 3, a3: 1, p1: 1, p2: 1, p3: 1, p4: 1, s1: 2, s2: 0, s3: 0, m1: 1, m2: 1, m3: 1 };
  const CAREER_W = {
    ai: { s2: 0.5, p4: 0.7 },
    de: { m2: 0.5, m3: 0.5, s3: 0.5, t5: 0.6, a3: 0.5 },
    both: {},
  };
  function priority(subject, c) {
    const st = S().state.settings;
    const w = CAREER_W[st.career]?.[subject.id] ?? 1;
    const d = DEPENDS[subject.id] ?? 0;
    if (c == null || c === '') return null;
    return w * Math.max(0, subject.target - Number(c)) * (1 + d);
  }
  function latestTest(subjectId) {
    const ts = S().state.tests.filter((t) => t.subject === subjectId);
    return ts.length ? ts[ts.length - 1] : null;
  }

  /** Nhịp độ (giữ lại cho Roadmap/Thống kê bản fa09672): P tiến độ, E kỳ vọng theo tuần đã học, ρ = P/E */
  function pace(subjectId = 'algo') {
    const tl = timeline();
    const planned = S().state.settings.plannedWeeks?.[subjectId] || 40;
    const E = LT.clamp((tl.studyWeeks || 0) / planned, 0, 1);
    const P = subjectProgress(subjectId);
    return { P, E, rho: E > 0.005 ? P / E : null };
  }

  LT.progress = { allTopics, outlineTopics, studyTopics, prereqId: pid, topicById, subjectOfTopic, topicProgress, tierProgress, subjectProgress, isUnlocked, canMarkDone, timeline, phases, distribute, blockMins, dayStart, minutesBySubject, topicCounts, learningTopics, freshTopics, targetMinutes, weekTargetMinutes, todayBlocks, dayBlocks, planFor, dayOverride, dueReviews, priority, latestTest, pace, DEPENDS };
})();
