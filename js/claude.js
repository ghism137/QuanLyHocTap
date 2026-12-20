/* Hỏi Claude — chỉ hoạt động khi trang chạy trên claude.ai với capability `sample`. */
(function () {
  const LT = window.LT;
  let samplePromise = null;
  function getSample() {
    if (!window.claude || typeof window.claude.use !== 'function') return Promise.resolve(null);
    if (!samplePromise) samplePromise = window.claude.use('sample').catch(() => null);
    return samplePromise;
  }

  const RUBRIC = `Thang chấm L0–L3:
L0 = không làm được hoặc chỉ nhớ tên khái niệm.
L1 = đúng hướng nhưng có lỗi bản chất, hoặc chỉ làm được khi có gợi ý.
L2 = đúng và đủ, nhưng thiếu chặt chẽ ở một bước hoặc không giải thích được vì sao.
L3 = đúng, chặt chẽ, giải thích được vì sao và trả lời được câu mở rộng.`;

  function topicContext(t) {
    if (t.outline) {
      return `CHỦ ĐỀ: ${t.title}, độ khó ${t.stars}/5. Chủ đề mới có đề cương, chưa có nội dung chi tiết: dựa vào nguồn và hai dòng dưới, và kiến thức chuẩn của chủ đề.
NGUỒN: ${t.src || '—'}
LÀM (đầu ra kiểm chứng được): ${t.practice || '—'}
HIỂU (câu hỏi tự kiểm): ${t.understand || '—'}`;
    }
    const pats = (t.patterns || []).map((p) => `- ${p.id} ${p.name}: dấu hiệu: ${p.signs}; hướng: ${p.approach}`).join('\n');
    const probs = (t.problems || []).map((p) => `- [${p.pid}] ${p.name} (${p.src}, ${p.pattern || ''})`).join('\n');
    return `CHỦ ĐỀ: ${t.title} (${t.title_en}), độ khó ${t.stars}/5.
MỤC TIÊU:\n${(t.goals || []).map((g) => '- ' + g).join('\n')}
KIẾN THỨC (markdown):\n${t.knowledge}
DẠNG BÀI:\n${pats}
BÀI TẬP:\n${probs}`;
  }

  // Vai trò gia sư và mẫu đề lấy theo môn (`tutor`, `quiz_format` trong _subject.yaml); môn không khai báo dùng mẫu của Thuật toán.
  const DEFAULT_TUTOR = 'gia sư thuật toán/toán';
  const DEFAULT_QUIZ = '2 bài lập trình mới (không trùng danh sách bài tập, mô tả đầy đủ input/output/ràng buộc và 1 ví dụ) và 1 câu chứng minh.';
  const OUTLINE_QUIZ = '3 câu hỏi kiểm tra hiểu bám dòng HIỂU (ít nhất một câu về giả thiết hoặc phản ví dụ) và 1 bài tập ngắn bám dòng LÀM, có tiêu chí tự kiểm.';
  function subjectOf(t) {
    const sid = LT.progress?.subjectOfTopic(t.id);
    return (sid && LT.data.content[sid]) || {};
  }

  const langNames = (t) => LT.langsOf(subjectOf(t), t).map((l) => LT.LANGS[l]).join(' và ');
  const system = (t) => `Bạn là ${subjectOf(t).tutor || DEFAULT_TUTOR} cho một sinh viên Data Science & AI người Việt đang luyện lại code tay sau hơn 1 năm (chủ đề này cài đặt bằng ${langNames(t)}).
Trả lời bằng tiếng Việt, được xen thuật ngữ tiếng Anh. Dùng Markdown; công thức viết LaTeX trong $...$ hoặc $$...$$.
Trực tiếp, không khen sáo rỗng. Không dùng HTML.`;

  const PROMPTS = {
    explain: (t, extra) => `${system(t)}\n\n${topicContext(t)}\n\nYÊU CẦU: Giải thích lại phần sau một cách chặt chẽ, có định nghĩa hình thức, công thức và một ví dụ nhỏ chạy tay:\n"""${extra || 'Toàn bộ ý chính của chủ đề'}"""`,
    hint: (t, extra, level) => `${system(t)}\n\n${topicContext(t)}\n\nYÊU CẦU: Cho GỢI Ý CẤP ${level} cho bài: "${extra}". Quy ước: cấp 1 = chỉ hướng nhìn (dạng bài, tiêu chí cần nghĩ tới), cấp 2 = nhận xét then chốt, cấp 3 = phác thảo thuật toán và độ phức tạp. TUYỆT ĐỐI không đưa code và không vượt quá cấp được yêu cầu.`,
    quiz: (t) => `${system(t)}\n\n${topicContext(t)}\n\n${RUBRIC}\n\nYÊU CẦU: Ra một bài kiểm tra mới cho chủ đề này gồm: ${subjectOf(t).quiz_format || (t.outline ? OUTLINE_QUIZ : DEFAULT_QUIZ)} Với mỗi câu, ghi tiêu chí "thế nào là L2" và "thế nào là L3". KHÔNG đưa lời giải.`,
    grade: (t, extra) => `${system(t)}\n\n${topicContext(t)}\n\n${RUBRIC}\n\nYÊU CẦU: Chấm lời giải dưới đây theo thang L0–L3. Trả về: mức đạt (L0–L3) cho từng phần, lỗi cụ thể, phần còn thiếu để lên mức tiếp theo, và 1 câu hỏi mở rộng. Không viết lại toàn bộ lời giải.\n\nLỜI GIẢI CỦA TÔI:\n"""${extra}"""`,
  };

  async function ask(kind, topic, extra, level, onText, signal) {
    const sample = await getSample();
    if (!sample) throw { code: 'not_available', message: 'Hỏi Claude chỉ chạy khi mở trang trên claude.ai.' };
    const prompt = PROMPTS[kind](topic, extra, level);
    const res = await sample(prompt, { onText: ({ text }) => onText && onText(text), signal, cache: false, modelTier: kind === 'grade' || kind === 'quiz' ? 'complex' : 'default' });
    return res.text;
  }

  LT.claude = { getSample, ask, prompt: (kind, topic, extra, level) => PROMPTS[kind](topic, extra, level) };
})();
