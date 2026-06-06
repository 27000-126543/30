import { useEffect, useState } from 'react';
import { FileCheck, CheckCircle2, XCircle, RotateCcw, BookOpen } from 'lucide-react';
import { useStore } from '../../lib/store';
import { api } from '../../lib/api';

export default function StudentWrongBook() {
  const user = useStore(s => s.user);
  const [wrongs, setWrongs] = useState<any[]>([]);
  const [reviewing, setReviewing] = useState<any>(null);
  const [myAnswer, setMyAnswer] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.enrollments.wrongQuestions(user.id).then(r => r.success && setWrongs(r.data));
  }, [user]);

  const startReview = (w: any) => {
    setReviewing(w);
    setMyAnswer([]);
    setShowResult(false);
  };

  const toggleAnswer = (i: number) => {
    if (!reviewing) return;
    const type = reviewing.question.type;
    if (type === 'single' || type === 'judge') {
      setMyAnswer([i]);
    } else {
      setMyAnswer(myAnswer.includes(i) ? myAnswer.filter(x => x !== i) : [...myAnswer, i]);
    }
  };

  const byCourse = wrongs.reduce((acc, w) => {
    if (!acc[w.courseId]) acc[w.courseId] = { title: w.courseTitle, items: [] };
    acc[w.courseId].items.push(w);
    return acc;
  }, {} as Record<string, any>);

  if (reviewing) {
    const q = reviewing.question;
    const isCorrect = myAnswer.length === q.correctAnswer.length && myAnswer.every(a => q.correctAnswer.includes(a));
    return (
      <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
        <button onClick={() => setReviewing(null)} className="text-slate2 hover:text-primary-600 text-sm">← 返回错题本</button>
        <div className="card p-6">
          <div className="mb-2 flex items-center gap-2">
            <span className="badge bg-rose-100 text-rose-700">错题重做</span>
            <span className="text-sm text-slate2">{reviewing.courseTitle} · {reviewing.chapterTitle}</span>
          </div>
          <h2 className="font-serif text-xl font-bold mb-6">{q.content}</h2>

          <div className="space-y-3 mb-6">
            {q.options.map((opt: string, i: number) => {
              const sel = myAnswer.includes(i);
              const isCorrectOpt = q.correctAnswer.includes(i);
              let cls = 'border-stone-200 hover:border-primary-300 hover:bg-primary-50/30';
              if (showResult) {
                if (isCorrectOpt) cls = 'border-emerald-500 bg-emerald-50';
                else if (sel && !isCorrectOpt) cls = 'border-rose-500 bg-rose-50';
              } else if (sel) {
                cls = 'border-accent-500 bg-accent-50';
              }
              return (
                <div key={i} onClick={() => !showResult && toggleAnswer(i)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-4 ${cls}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                    showResult ? (isCorrectOpt ? 'bg-emerald-500 text-white' : sel ? 'bg-rose-500 text-white' : 'bg-stone-100 text-slate2')
                      : sel ? 'bg-accent-500 text-white' : 'bg-stone-100 text-slate2'
                  }`}>{String.fromCharCode(65 + i)}</div>
                  <span className="flex-1">{opt}</span>
                  {showResult && isCorrectOpt && <CheckCircle2 size={20} className="text-emerald-500" />}
                  {showResult && sel && !isCorrectOpt && <XCircle size={20} className="text-rose-500" />}
                </div>
              );
            })}
          </div>

          {!showResult ? (
            <button onClick={() => setShowResult(true)} disabled={myAnswer.length === 0}
              className="btn-primary w-full disabled:opacity-50">提交答案</button>
          ) : (
            <div className={`p-5 rounded-xl ${isCorrect ? 'bg-emerald-50' : 'bg-rose-50'}`}>
              <div className={`font-bold text-lg flex items-center gap-2 ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                {isCorrect ? <CheckCircle2 size={22} /> : <XCircle size={22} />}
                {isCorrect ? '回答正确！' : '回答错误'}
              </div>
              <div className="text-sm mt-2 p-3 bg-white rounded-lg">💡 {q.explanation}</div>
              <div className="flex gap-3 mt-4">
                <button onClick={() => setReviewing(null)} className="btn-secondary flex-1">返回列表</button>
                <button onClick={() => { setMyAnswer([]); setShowResult(false); }} className="btn-primary flex-1 flex items-center justify-center gap-1.5">
                  <RotateCcw size={16} /> 再试一次
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold flex items-center gap-2">
            <FileCheck size={24} className="text-rose-500" /> 错题本
          </h1>
          <p className="text-slate2 mt-1">共 {wrongs.length} 道错题，及时复习巩固</p>
        </div>
      </div>

      {wrongs.length === 0 ? (
        <div className="card p-16 text-center">
          <BookOpen size={64} className="mx-auto text-stone-300 mb-4" />
          <div className="text-lg text-slate2">太棒了！暂无错题记录</div>
          <div className="text-sm text-stone-400 mt-2">继续保持，认真完成每一次测验</div>
        </div>
      ) : (
        Object.entries(byCourse).map(([cid, data]) => (
          <div key={cid} className="card overflow-hidden">
            <div className="p-5 border-b border-stone-100 bg-primary-50/30 flex items-center justify-between">
              <div>
                <div className="font-bold">{data.title}</div>
                <div className="text-sm text-slate2 mt-0.5">{data.items.length} 道错题</div>
              </div>
            </div>
            <div className="divide-y divide-stone-50">
              {data.items.map((w: any) => (
                <div key={w.id} className="p-5 flex items-start gap-4 hover:bg-stone-50 transition-colors cursor-pointer"
                  onClick={() => startReview(w)}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${w.reviewed ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                    {w.reviewed ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium line-clamp-2">{w.question?.content || '题目内容'}</div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate2">
                      <span>{w.chapterTitle}</span>
                      <span>·</span>
                      <span>错误答案：{w.userAnswer.map((x: number) => String.fromCharCode(65 + x)).join('、') || '未作答'}</span>
                    </div>
                  </div>
                  <button className="btn-secondary text-sm py-1.5">重做</button>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
