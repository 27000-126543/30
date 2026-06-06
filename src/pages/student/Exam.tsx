import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, Send, Clock, CheckCircle2, Award, ArrowLeft } from 'lucide-react';
import { api } from '../../lib/api';
import { useStore } from '../../lib/store';

export default function StudentExam() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const user = useStore(s => s.user);
  const [started, setStarted] = useState(false);
  const [exam, setExam] = useState<any>(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const timerRef = useRef<any>(null);

  const startExam = async () => {
    if (!user || !courseId) return;
    const res = await api.exams.start(user.id, courseId);
    if (res.success) {
      setExam(res.data);
      setStarted(true);
      setTimeLeft(res.data.duration * 60);
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            handleSubmit();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
  };

  const handleSubmit = async () => {
    if (!exam) return;
    clearInterval(timerRef.current);
    const res = await api.exams.submit(exam.id, answers);
    if (res.success) {
      setExam({ ...exam, ...res.data });
      setSubmitted(true);
      useStore.getState().loadMessages();
    }
  };

  const toggleAnswer = (qid: string, optIdx: number, type: string) => {
    if (type === 'single' || type === 'judge') {
      setAnswers({ ...answers, [qid]: [optIdx] });
    } else {
      const cur = answers[qid] || [];
      setAnswers({ ...answers, [qid]: cur.includes(optIdx) ? cur.filter(x => x !== optIdx) : [...cur, optIdx] });
    }
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  if (!started) {
    return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        <button onClick={() => navigate(-1)} className="text-slate2 hover:text-primary-600 text-sm mb-5 flex items-center gap-1">
          <ArrowLeft size={14} /> 返回
        </button>
        <div className="card p-10 text-center">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-accent-400 to-accent-600 text-white flex items-center justify-center mb-6 shadow-glow">
            <Clock size={36} />
          </div>
          <h1 className="font-serif text-3xl font-bold mb-3">结业考试</h1>
          <p className="text-slate2 mb-8">请仔细阅读考试须知，准备好后开始答题</p>

          <div className="text-left space-y-3 bg-primary-50 rounded-xl p-5 mb-8">
            <div className="flex items-start gap-3">
              <AlertTriangle size={18} className="text-warning shrink-0 mt-0.5" />
              <div className="text-sm text-primary-700">
                <div className="font-medium mb-1">考试须知</div>
                <ul className="space-y-1 text-slate2">
                  <li>• 考试共 20 道题，满分 100 分，60 分及格</li>
                  <li>• 答题时间 60 分钟，超时将自动提交</li>
                  <li>• 考试过程中请勿切换页面，系统会自动记录</li>
                  <li>• 考试通过后将自动颁发电子证书</li>
                </ul>
              </div>
            </div>
          </div>

          <button onClick={startExam} className="btn-primary text-lg px-10 py-3">开始考试</button>
        </div>
      </div>
    );
  }

  if (submitted) {
    const passed = exam.passed;
    return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="card p-10 text-center">
          <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-glow mb-6 ${
            passed ? 'bg-gradient-to-br from-emerald-400 to-emerald-600' : 'bg-gradient-to-br from-rose-400 to-rose-600'
          }`}>
            {passed ? <Award size={48} /> : exam.score}
          </div>
          <h1 className="font-serif text-3xl font-bold mb-2">
            {passed ? '🎉 恭喜通过考试！' : '考试未通过'}
          </h1>
          <p className="text-slate2 text-lg mb-6">成绩：{exam.score} 分（及格线 60 分）</p>

          {passed && (
            <div className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-200 mb-6">
              <div className="flex items-center justify-center gap-3 mb-3">
                <Award size={28} className="text-amber-600" />
                <span className="font-serif text-xl font-bold text-amber-800">电子证书已颁发</span>
              </div>
              <div className="text-sm text-amber-700">证书编号：{exam.certificateId ? 'EDU-CERT-' + exam.certificateId.slice(-8).toUpperCase() : '生成中...'}</div>
              <button onClick={() => navigate('/student/certificates')} className="mt-4 btn-secondary text-sm">查看我的证书</button>
            </div>
          )}

          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate('/student/my-courses')} className="btn-secondary">返回我的课程</button>
            {!passed && <button onClick={() => { setStarted(false); setAnswers({}); setIdx(0); }} className="btn-primary">重新考试</button>}
          </div>
        </div>
      </div>
    );
  }

  const q = exam?.questions?.[idx];
  const mm = Math.floor(timeLeft / 60), ss = timeLeft % 60;
  const timeWarning = timeLeft < 300;

  return (
    <div className="space-y-5 animate-fade-in max-w-5xl mx-auto">
      <div className={`p-4 rounded-2xl flex items-center justify-between ${timeWarning ? 'bg-rose-50 border border-rose-200' : 'bg-primary-50 border border-primary-200'}`}>
        <div className="flex items-center gap-3">
          <AlertTriangle size={20} className={timeWarning ? 'text-rose-500 animate-pulse' : 'text-primary-500'} />
          <span className="font-medium">正在进行结业考试 · 题目由系统随机生成</span>
        </div>
        <div className={`flex items-center gap-2 font-mono text-xl font-bold ${timeWarning ? 'text-rose-600' : 'text-primary-700'}`}>
          <Clock size={20} /> {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-stone-100">
          <div className="text-sm text-slate2">第 {idx + 1} / {exam?.questions?.length || 0} 题</div>
          <div className="flex gap-1.5 flex-wrap max-w-xl">
            {exam?.questions?.map((_: any, i: number) => {
              const answered = (answers[exam.questions[i].id] || []).length > 0;
              return (
                <div key={i} onClick={() => setIdx(i)}
                  className={`w-8 h-8 rounded-lg text-xs font-medium flex items-center justify-center cursor-pointer transition-all ${
                    i === idx ? 'bg-accent-500 text-white shadow-glow' : answered ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-100 text-slate2 hover:bg-stone-200'
                  }`}>
                  {i + 1}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-start gap-3 mb-5">
            <span className={`badge ${q?.type === 'single' ? 'bg-blue-100 text-blue-700' : q?.type === 'multiple' ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-700'}`}>
              {q?.type === 'single' ? '单选' : q?.type === 'multiple' ? '多选' : '判断'}
            </span>
            <div className="font-medium text-lg flex-1">{q?.content}</div>
          </div>

          <div className="space-y-3">
            {q?.options.map((opt: string, i: number) => {
              const selected = (answers[q.id] || []).includes(i);
              return (
                <div key={i} onClick={() => toggleAnswer(q.id, i, q.type)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-4 ${
                    selected ? 'border-accent-500 bg-accent-50' : 'border-stone-200 hover:border-primary-300 hover:bg-primary-50/30'
                  }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                    selected ? 'bg-accent-500 text-white' : 'bg-stone-100 text-slate2'
                  }`}>{String.fromCharCode(65 + i)}</div>
                  <span className="flex-1">{opt}</span>
                  {selected && <CheckCircle2 size={20} className="text-accent-500" />}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-stone-100">
          <button onClick={() => setIdx(Math.max(0, idx - 1))} disabled={idx === 0} className="btn-secondary disabled:opacity-40">
            上一题
          </button>
          {idx < (exam?.questions?.length || 0) - 1 ? (
            <button onClick={() => setIdx(idx + 1)} className="btn-primary">下一题</button>
          ) : (
            <button onClick={() => {
              if (confirm('确认提交试卷？提交后将无法修改答案')) handleSubmit();
            }} className="btn-success flex items-center gap-1.5">
              <Send size={16} /> 交卷
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
