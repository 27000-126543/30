import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { api } from '../../lib/api';
import { useStore } from '../../lib/store';

export default function StudentQuiz() {
  const { chapterId } = useParams();
  const navigate = useNavigate();
  const user = useStore(s => s.user);
  const [chapter, setChapter] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState<any[]>([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    api.courses.list({ published: 'true' }).then(r => {
      if (!r.success) return;
      for (const c of r.data) {
        const ch = c.chapters.find((x: any) => x.id === chapterId);
        if (ch) { setChapter({ ...ch, courseId: c.id, courseTitle: c.title }); return; }
      }
    });
  }, [chapterId]);

  if (!chapter) return <div>加载中...</div>;
  const questions = chapter.quiz?.questions || [];
  const q = questions[idx];

  const toggleAnswer = (qid: string, optIdx: number, type: string) => {
    if (submitted) return;
    if (type === 'single' || type === 'judge') {
      setAnswers({ ...answers, [qid]: [optIdx] });
    } else {
      const cur = answers[qid] || [];
      setAnswers({ ...answers, [qid]: cur.includes(optIdx) ? cur.filter(x => x !== optIdx) : [...cur, optIdx] });
    }
  };

  const handleSubmit = async () => {
    let correct = 0;
    const wrongList: any[] = [];
    questions.forEach((question: any) => {
      const ua = answers[question.id] || [];
      const ca = question.correctAnswer;
      const ok = ua.length === ca.length && ua.every(a => ca.includes(a));
      if (ok) correct++;
      else wrongList.push({ qid: question.id, userAnswer: ua });
    });
    const s = Math.round((correct / questions.length) * 100);
    setScore(s);
    setWrongAnswers(wrongList);
    setSubmitted(true);

    if (user) {
      const myEnrollments = await api.enrollments.list(user.id);
      const enrollment = myEnrollments.data?.find((e: any) => e.courseId === chapter.courseId);
      if (enrollment && s >= chapter.quiz.passingScore) {
        await api.enrollments.completeChapter(enrollment.id, chapterId, s, wrongList);
        useStore.getState().loadMessages();
      }
    }
  };

  const ua = answers[q?.id] || [];
  const ca = q?.correctAnswer || [];
  const passed = score >= chapter.quiz?.passingScore;

  return (
    <div className="space-y-5 animate-fade-in max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-xl hover:bg-white flex items-center justify-center">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-serif font-bold">章节测验</h1>
          <p className="text-slate2 text-sm mt-0.5">{chapter.title} · 共 {questions.length} 题</p>
        </div>
      </div>

      <div className="card p-6">
        {!submitted ? (
          <>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-stone-100">
              <div className="text-sm text-slate2">第 {idx + 1} / {questions.length} 题</div>
              <div className="flex gap-1">
                {questions.map((_: any, i: number) => {
                  const answered = (answers[questions[i].id] || []).length > 0;
                  return (
                    <div key={i} onClick={() => setIdx(i)}
                      className={`w-8 h-8 rounded-lg text-xs font-medium flex items-center justify-center cursor-pointer transition-all ${
                        i === idx ? 'bg-accent-500 text-white shadow-glow' : answered ? 'bg-primary-100 text-primary-700' : 'bg-stone-100 text-slate2 hover:bg-stone-200'
                      }`}>
                      {i + 1}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-start gap-3 mb-5">
                <span className={`badge ${q.type === 'single' ? 'bg-blue-100 text-blue-700' : q.type === 'multiple' ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-700'}`}>
                  {q.type === 'single' ? '单选' : q.type === 'multiple' ? '多选' : '判断'}
                </span>
                <div className="font-medium text-lg flex-1">{q.content}</div>
              </div>

              <div className="space-y-3">
                {q.options.map((opt: string, i: number) => {
                  const selected = ua.includes(i);
                  return (
                    <div key={i} onClick={() => toggleAnswer(q.id, i, q.type)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-4 ${
                        selected ? 'border-accent-500 bg-accent-50' : 'border-stone-200 hover:border-primary-300 hover:bg-primary-50/30'
                      }`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                        selected ? 'bg-accent-500 text-white' : 'bg-stone-100 text-slate2'
                      }`}>
                        {String.fromCharCode(65 + i)}
                      </div>
                      <span className="flex-1">{opt}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-stone-100">
              <button onClick={() => setIdx(Math.max(0, idx - 1))} disabled={idx === 0}
                className="btn-secondary disabled:opacity-40 flex items-center gap-1.5">
                <ChevronLeft size={16} /> 上一题
              </button>
              {idx < questions.length - 1 ? (
                <button onClick={() => setIdx(idx + 1)} className="btn-primary flex items-center gap-1.5">
                  下一题 <ChevronRight size={16} />
                </button>
              ) : (
                <button onClick={handleSubmit} className="btn-success flex items-center gap-1.5">
                  <Send size={16} /> 提交答卷
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-6">
            <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-glow ${
              passed ? 'bg-gradient-to-br from-emerald-400 to-emerald-600' : 'bg-gradient-to-br from-rose-400 to-rose-600'
            }`}>
              {score}
            </div>
            <h2 className="font-serif text-2xl font-bold mt-4">
              {passed ? '🎉 测验通过！' : '测验未通过'}
            </h2>
            <p className="text-slate2 mt-1">
              {passed ? `恭喜你，得分 ${score} 分（及格线 ${chapter.quiz?.passingScore} 分）` :
                `得分 ${score} 分，未达到 ${chapter.quiz?.passingScore} 分及格线，请重新学习后再试`}
            </p>

            {wrongAnswers.length > 0 && (
              <div className="mt-8 text-left">
                <div className="font-bold mb-4 flex items-center gap-2">
                  <XCircle size={20} className="text-danger" /> 错题解析（{wrongAnswers.length}题）
                </div>
                <div className="space-y-4">
                  {wrongAnswers.map((w, i) => {
                    const wq = questions.find((qq: any) => qq.id === w.qid);
                    if (!wq) return null;
                    return (
                      <div key={i} className="p-4 bg-rose-50 rounded-xl text-left">
                        <div className="font-medium mb-2">{wq.content}</div>
                        <div className="text-sm space-y-1">
                          <div className="flex items-center gap-2 text-danger">
                            <XCircle size={14} /> 你的答案：{w.userAnswer.map((x: number) => String.fromCharCode(65 + x)).join('、') || '未作答'}
                          </div>
                          <div className="flex items-center gap-2 text-emerald-600">
                            <CheckCircle2 size={14} /> 正确答案：{wq.correctAnswer.map((x: number) => String.fromCharCode(65 + x)).join('、')}
                          </div>
                          <div className="text-slate2 mt-2 p-2 bg-white rounded-lg">💡 {wq.explanation}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center justify-center gap-3">
              <button onClick={() => navigate(-1)} className="btn-secondary">返回学习</button>
              {!passed && <button onClick={() => { setSubmitted(false); setAnswers({}); setIdx(0); setScore(0); }} className="btn-primary">重新测验</button>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
