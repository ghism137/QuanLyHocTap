/* Tính tiến độ.
 *  p_t = α·(checkpoint đạt / tổng) + (1−α)·(Σ s_q trên bài cốt lõi / số bài cốt lõi),  s_q = 1 (AC), 0.5 (AC nhờ gợi ý)
 *  P   = Σ h_t p_t / Σ h_t                      (trung bình theo giờ ước tính)
 *  ρ   = P / E,  E = tuần đã học / tuần dự kiến   (bỏ tuần nhẹ)
 */
(function () {
  const LT = window.LT;
  const S = () => LT.store;

  function subjectContent(id) { return LT.data.content[id] || null; }
  function allTopics(subjectId = 'algo') { return subjectContent(subjectId)?.topics || []; }
  function topicById(id) {
    for (const sub of Object.values(LT.data.content)) {
      const t = sub.topics.find((x) => x.id === id);
      if (t) return t;
    }
    return null;
  }
  function subjectOfTopic(id) {
    for (const [sid, sub] of Object.entries(LT.data.content)) if (sub.topics.some((x) => x.id === id)) return sid;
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
    return alpha * a + (1 - alpha) * b;
  }

  function weighted(topics) {
    const H = topics.reduce((a, t) => a + (t.hours || 1), 0);
    if (!H) return 0;
    return topics.reduce((a, t) => a + (t.hours || 1) * topicProgress(t), 0) / H;
  }
  const tierProgress = (subjectId, tierKey) => weighted(allTopics(subjectId).filter((t) => t.tier === tierKey));
  const subjectProgress = (subjectId) => weighted(allTopics(subjectId));

  function isUnlocked(t) {
    return (t.prereq || []).every((p) => ['done', 'skip'].includes(S().topic(p).status));
  }
  function canMarkDone(t) {
    return (t.checkpoints || []).every((c) => S().checkpoint(t.id, c.id).done);
  }

  /** Thông tin tuần theo ngày bắt đầu lộ trình */
  function timeline(now = new Date()) {
    const st = S().state.settings;
    const start = LT.parseDay(st.startDate);
    const days = LT.daysBetween(start, now);
    const week = Math.floor(days / 7) + 1; // tuần thứ mấy (1-based); ≤0 nghĩa là chưa bắt đầu
    const every = st.lightWeekEvery || 0;
    const isLight = week > 0 && every > 0 && week % every === 0;
    const studyWeeks = week <= 0 ? 0 : (week - 1) - (every ? Math.floor((week - 1) / every) : 0) + (isLight ? 0 : ((days % 7) + 1) / 7);
    let acc = 0, phase = null;
    for (const p of LT.data.schedule.phases) {
      if (week > acc && week <= acc + p.weeks) { phase = { ...p, weekInPhase: week - acc }; break; }
      acc += p.weeks;
    }
    return { start, days, week, isLight, studyWeeks, phase };
  }

  function pace(subjectId = 'algo') {
    const tl = timeline();
    const planned = S().state.settings.plannedWeeks?.[subjectId] || 40;
    const E = LT.clamp(tl.studyWeeks / planned, 0, 1);
    const P = subjectProgress(subjectId);
    return { P, E, rho: E > 0.005 ? P / E : null };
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

  /** Các khối học của một ngày theo thứ tự trong Lịch, co giãn theo số phút mục tiêu */
  function dayBlocks(date = new Date(), target = targetMinutes(date)) {
    const st = S().state.settings;
    const blocks = planFor(date).ids.map((id) => st.blocks.find((b) => b.id === id)).filter(Boolean);
    const full = blocks.reduce((a, b) => a + Number(b.minutes || 0), 0) || 1;
    if (!target || !blocks.length) return [];
    const scale = target / full;
    return blocks.map((b) => ({ ...b, minutes: Math.max(10, Math.round((b.minutes * scale) / 5) * 5) }));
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

  LT.progress = { allTopics, topicById, subjectOfTopic, topicProgress, tierProgress, subjectProgress, isUnlocked, canMarkDone, timeline, pace, targetMinutes, weekTargetMinutes, todayBlocks, dayBlocks, planFor, dayOverride, dueReviews, priority, latestTest, DEPENDS };
})();
