import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, PlayCircle, CheckCircle2, Circle, FileCheck, Clock, Calendar, ChevronRight, Download } from 'lucide-react';
import { api } from '../../lib/api';
import { formatDate, daysUntil } from '../../lib/utils';

export default function StudentStudy() {
  const { enrollmentId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [activeChapter, setActiveChapter] = useState<string | null>(null);

  useEffect(() => {
    if (!enrollmentId) return;
    api.enrollments.get(enrollmentId).then(r => {
      if (r.success) {
        setData(r.data);
        setActiveChapter(r.data.course.chapters[0]?.id);
      }
    });
  }, [enrollmentId]);

  if (!data) return <div>加载中...</div>;
  const { course, studyPlan, completedChapters, progress, chapterScores } = data;
  const activeCh = course.chapters.find((c: any) => c.id === activeChapter);
  const upcomingTasks = studyPlan?.weeklyTasks?.filter((t: any) => !t.completed) || [];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/student/my-courses')} className="w-10 h-10 rounded-xl hover:bg-white flex items-center justify-center">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-serif font-bold truncate">{course.title}</h1>
          <div className="text-sm text-slate2 mt-0.5">
            学习进度 {progress}% · {completedChapters.length}/{course.chapters.length} 章节已完成
          </div>
        </div>
        <button
          onClick={() => navigate(`/student/exam/${course.id}`)}
          disabled={progress < 100}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          <FileCheck size={18} /> {progress < 100 ? '学完后考试' : '参加结业考试'}
        </button>
      </div>

      <div className="grid grid-cols-4 gap-5">
        <div className="col-span-3 space-y-5">
          <div className="card overflow-hidden">
            <div className="aspect-video bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-10 left-20 w-40 h-40 bg-accent-400 rounded-full blur-3xl" />
                <div className="absolute bottom-10 right-20 w-60 h-60 bg-blue-400 rounded-full blur-3xl" />
              </div>
              <div className="relative text-white text-center">
                <PlayCircle size={80} className="mx-auto mb-4 opacity-80" />
                <h2 className="font-serif text-2xl font-bold mb-2">{activeCh?.title}</h2>
                <div className="text-primary-200 flex items-center justify-center gap-2">
                  <Clock size={16} /> 视频时长 {activeCh?.duration} 分钟
                </div>
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-lg">{activeCh?.title}</h3>
                <div className="flex gap-2">
                  <button className="btn-secondary text-sm py-2 flex items-center gap-1.5">
                    <Download size={14} /> 下载课件
                  </button>
                  <button
                    onClick={() => navigate(`/student/quiz/${activeChapter}`)}
                    className="btn-primary text-sm py-2 flex items-center gap-1.5"
                  >
                    <FileCheck size={14} /> 开始测验
                  </button>
                </div>
              </div>
              <p className="text-slate2 text-sm">
                完成本章视频学习后，请参加章节测验以检验学习效果。测验通过后本章将标记为完成，并自动解锁下一章内容。
              </p>
              {chapterScores[activeChapter!] !== undefined && (
                <div className="mt-4 p-4 bg-emerald-50 rounded-xl flex items-center gap-3">
                  <CheckCircle2 size={24} className="text-emerald-500" />
                  <div>
                    <div className="font-medium text-emerald-700">已通过本章测验</div>
                    <div className="text-sm text-emerald-600">得分：{chapterScores[activeChapter!]} 分</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <h3 className="font-serif font-bold mb-4">课程目录</h3>
            <div className="space-y-1">
              {course.chapters.map((ch: any, i: number) => {
                const done = completedChapters.includes(ch.id);
                const active = activeChapter === ch.id;
                return (
                  <div
                    key={ch.id}
                    onClick={() => setActiveChapter(ch.id)}
                    className={`p-3 rounded-xl cursor-pointer transition-all flex items-center gap-3 ${
                      active ? 'bg-accent-50 border border-accent-200' : 'hover:bg-stone-50'
                    }`}
                  >
                    {done
                      ? <CheckCircle2 size={20} className="text-emerald-500 shrink-0" />
                      : <Circle size={20} className="text-stone-300 shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-medium truncate ${done ? 'text-emerald-700' : active ? 'text-accent-700' : ''}`}>
                        第{i + 1}章
                      </div>
                      <div className="text-xs text-slate2 truncate">{ch.title}</div>
                    </div>
                    {done && <span className="text-xs text-emerald-600">{chapterScores[ch.id]}分</span>}
                    <ChevronRight size={16} className="text-stone-400 shrink-0" />
                  </div>
                );
              })}
            </div>
          </div>

          {upcomingTasks.length > 0 && (
            <div className="card p-5">
              <h3 className="font-serif font-bold mb-4 flex items-center gap-2">
                <Calendar size={18} className="text-accent-500" /> 学习计划
              </h3>
              <div className="space-y-3">
                {upcomingTasks.slice(0, 3).map((t: any) => (
                  <div key={t.week} className="p-3 bg-primary-50 rounded-xl">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-primary-700">第 {t.week} 周</span>
                      <span className="text-xs text-slate2">{daysUntil(t.deadline)}天后截止</span>
                    </div>
                    <div className="text-xs text-slate2 mt-1">
                      {t.chapters.length} 个章节 · 截止 {formatDate(t.deadline)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
