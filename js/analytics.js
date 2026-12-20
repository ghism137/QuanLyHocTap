/* Phân tích thời lượng và chất lượng học.
 *  H      = Σ phút / 60 (mọi phiên, kể cả bỏ ngang — tính theo phút thực tế)
 *  H_eff  = Σ_{phiên hoàn thành} (phút/60) · (q/5),  q = mức tập trung tự chấm 1..5
 *  Hiệu suất = H_eff / H ;  Tỉ lệ hoàn thành = số phiên xong / số phiên bắt đầu (không tính phiên nhập tay)
 */
(function () {
  const LT = window.LT;
  const S = () => LT.store;

  function sessionsBetween(from, to) {
    const a = +from, b = +to;
    return S().state.sessions.filter((s) => s.start >= a && s.start < b);
  }
  function lastDays(n, now = new Date()) {
    const end = LT.addDays(LT.parseDay(LT.dayKey(now)), 1);
    return sessionsBetween(LT.addDays(end, -n), end);
  }

  function metrics(list) {
    const H = list.reduce((a, s) => a + (s.actual || 0), 0) / 60;
    const done = list.filter((s) => s.completed);
    const rated = done.filter((s) => s.focus);
    const Heff = rated.reduce((a, s) => a + ((s.actual || 0) / 60) * (s.focus / 5), 0)
      + done.filter((s) => !s.focus).reduce((a, s) => a + ((s.actual || 0) / 60) * 0.6, 0); // chưa chấm: coi như 3/5
    const timed = list.filter((s) => !s.manual);
    const completion = timed.length ? timed.filter((s) => s.completed).length / timed.length : null;
    const avgFocus = rated.length ? rated.reduce((a, s) => a + s.focus, 0) / rated.length : null;
    const avgDistr = done.length ? done.reduce((a, s) => a + (Number(s.distractions) || 0), 0) / done.length : null;
    return { H, Heff, eff: H > 0 ? Heff / H : null, completion, avgFocus, avgDistr, count: list.length };
  }

  /** Phút học theo ngày (map dayKey -> phút) */
  function minutesByDay(list = S().state.sessions) {
    const m = {};
    for (const s of list) { const k = LT.dayKey(new Date(s.start)); m[k] = (m[k] || 0) + (s.actual || 0); }
    return m;
  }

  const BUCKETS = [
    { id: 'sáng', from: 5, to: 11 }, { id: 'chiều', from: 11, to: 17 }, { id: 'tối', from: 17, to: 22 }, { id: 'đêm', from: 22, to: 29 },
  ];
  function bucketOf(ts) { let hr = new Date(ts).getHours(); if (hr < 5) hr += 24; return BUCKETS.find((b) => hr >= b.from && hr < b.to)?.id || 'đêm'; }
  function groupFocus(list, keyFn) {
    const g = {};
    for (const s of list) {
      if (!s.completed || !s.focus) continue;
      const k = keyFn(s); (g[k] = g[k] || []).push(s.focus);
    }
    return Object.fromEntries(Object.entries(g).map(([k, v]) => [k, { avg: v.reduce((a, b) => a + b, 0) / v.length, n: v.length }]));
  }
  const durationBucket = (s) => (s.planned <= 30 ? '≤30\'' : s.planned <= 55 ? '31–55\'' : '>55\'');

  /** Gợi ý điều chỉnh kế hoạch / phương pháp từ 14 ngày gần nhất */
  function suggestions(now = new Date()) {
    const out = [];
    const list = lastDays(14, now);
    const m = metrics(list);
    const weekList = lastDays(7, now);
    const wm = metrics(weekList);
    const weekTarget = LT.progress.weekTargetMinutes(now) / 60;
    if (list.length < 4) {
      out.push({ kind: 'info', text: 'Chưa đủ dữ liệu (cần ít nhất 4 phiên trong 14 ngày) để đưa ra gợi ý về chất lượng học.' });
      return out;
    }
    if (m.eff != null && m.eff < 0.6) out.push({ kind: 'bad', text: `Hiệu suất ${LT.pct(m.eff)} (dưới 60%): mỗi giờ ngồi bàn chỉ đáng ${Math.round(m.eff * 60)} phút. Thử rút ngắn phiên xuống 25–50 phút hoặc đổi sang khung giờ bạn tập trung tốt hơn.` });
    else if (m.eff != null && m.eff >= 0.8) out.push({ kind: 'good', text: `Hiệu suất ${LT.pct(m.eff)}: chất lượng tốt, có thể tăng dần thời lượng phiên.` });
    if (m.completion != null && m.completion < 0.7) out.push({ kind: 'bad', text: `Chỉ ${LT.pct(m.completion)} phiên được hoàn thành. Thời lượng mặc định đang quá dài so với sức tập trung hiện tại: giảm một mức.` });
    if (m.avgDistr != null && m.avgDistr >= 3) out.push({ kind: 'bad', text: `Trung bình ${m.avgDistr.toFixed(1)} lần phân tâm mỗi phiên. Để điện thoại ngoài tầm tay, tắt thông báo, đóng tab không liên quan.` });
    const byB = groupFocus(list, (s) => bucketOf(s.start));
    const bs = Object.entries(byB).filter(([, v]) => v.n >= 2).sort((a, b) => b[1].avg - a[1].avg);
    if (bs.length >= 2 && bs[0][1].avg - bs.at(-1)[1].avg >= 1) out.push({ kind: 'info', text: `Bạn tập trung tốt nhất buổi ${bs[0][0]} (${bs[0][1].avg.toFixed(1)}/5) và kém nhất buổi ${bs.at(-1)[0]} (${bs.at(-1)[1].avg.toFixed(1)}/5). Xếp khối Toán/lý thuyết (K1) vào buổi ${bs[0][0]}.` });
    const byD = groupFocus(list, durationBucket);
    const ds = Object.entries(byD).filter(([, v]) => v.n >= 2).sort((a, b) => b[1].avg - a[1].avg);
    if (ds.length >= 2 && ds[0][1].avg - ds.at(-1)[1].avg >= 0.8) out.push({ kind: 'info', text: `Phiên ${ds[0][0]} cho mức tập trung cao nhất (${ds[0][1].avg.toFixed(1)}/5), phiên ${ds.at(-1)[0]} thấp nhất. Ưu tiên độ dài ${ds[0][0]}.` });
    if (weekTarget > 0 && wm.H < 0.7 * weekTarget) out.push({ kind: 'bad', text: `7 ngày qua học ${wm.H.toFixed(1)}h / mục tiêu ${weekTarget.toFixed(0)}h. Thiếu hụt kéo dài thì giảm mục tiêu trong Lịch hoặc giảm phạm vi, đừng học dồn.` });
    const byBlock = groupFocus(list, (s) => s.block || '—');
    for (const [k, v] of Object.entries(byBlock)) if (v.n >= 3 && v.avg < 2.5) out.push({ kind: 'bad', text: `Khối ${k} có mức tập trung trung bình ${v.avg.toFixed(1)}/5. Xem lại cách học khối này: đọc chủ động (tự viết lại), chia nhỏ mục tiêu mỗi phiên.` });
    if (!out.length) out.push({ kind: 'good', text: 'Không có tín hiệu bất thường trong 14 ngày gần nhất. Giữ nhịp hiện tại.' });
    return out;
  }

  function previousDays(n, now = new Date()) {
    const end = LT.addDays(LT.parseDay(LT.dayKey(now)), 1);
    const prevEnd = LT.addDays(end, -n);
    return sessionsBetween(LT.addDays(prevEnd, -n), prevEnd);
  }

  function streaks(byDay = minutesByDay(), now = new Date()) {
    const today = LT.parseDay(LT.dayKey(now));
    const keys = Object.keys(byDay).filter((k) => (byDay[k] || 0) > 0).sort();
    let best = 0, run = 0, prev = null;
    for (const k of keys) {
      const d = LT.parseDay(k);
      if (prev && LT.daysBetween(prev, d) === 1) run += 1;
      else run = 1;
      if (run > best) best = run;
      prev = d;
    }
    let current = 0;
    let cursor = (byDay[LT.dayKey(today)] || 0) > 0 ? today : LT.addDays(today, -1);
    while ((byDay[LT.dayKey(cursor)] || 0) > 0) {
      current += 1;
      cursor = LT.addDays(cursor, -1);
    }
    return { current, best, activeDays: keys.length };
  }

  LT.analytics = { sessionsBetween, lastDays, previousDays, metrics, minutesByDay, streaks, groupFocus, bucketOf, durationBucket, suggestions };
})();
