import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Calendar, Award, ChevronRight, Clock, BookOpen, FileCheck, RefreshCcw } from 'lucide-react';
import { useStore } from '../../lib/store';
import { api } from '../../lib/api';
import { formatDate, daysUntil } from '../../lib/utils';

export default function StudentMyCourses() {
  const user = useStore(s => s.user);
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [tab, setTab] = useState<'all' | 'studying' | 'completed'>('all');

  useEffect(() => {
    if (!user) return;
    api.enrollments.list(user.id).then(r => r.success && setEnrollments(r.data));
  }, [user]);

  const filtered = enrollments.filter(e => tab === 'all' ? true : e.status === tab);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-serif font-bold">我的学习</h1>
        <p className="text-slate2 mt-1">共 {enrollments.length} 门课程，继续加油！</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '全部课程', v: enrollments.length, icon: BookOpen, c: 'from-blue-500 to-blue-600' },
          { label: '学习中', v: enrollments.filter(e => e.status === 'studying').length, icon: Play, c: 'from-accent-500 to-accent-600' },
          { label: '已完成', v: enrollments.filter(e => e.status === 'completed').length, icon: Award, c: 'from-emerald-500 to-emerald-600' },
          { label: '已获证书', v: enrollments.filter(e => e.status === 'completed').length, icon: Award, c: 'from-amber-500 to-amber-600' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="card p-5 animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate2">{s.label}</div>
                  <div className="text-3xl font-serif font-bold mt-2">{s.v}</div>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.c} text-white flex items-center justify-center`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-2">
        {(['all', 'studying', 'completed'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-xl text-sm transition-all ${
              tab === t ? 'bg-primary-600 text-white' : 'bg-white text-slate2 hover:bg-stone-50 border border-stone-100'
            }`}
          >
            {t === 'all' ? '全部' : t === 'studying' ? '学习中' : '已完成'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-5">
        {filtered.map(e => {
          const c = e.course;
          if (!c) return null;
          const plan = e.studyPlan;
          const upcoming = plan?.weeklyTasks?.find((t: any) => !t.completed);
          return (
            <div key={e.id} className="card-hover overflow-hidden group">
              <div className="flex h-40">
                <div className="w-56 relative shrink-0 overflow-hidden">
                  <img src={c.coverImage} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/50" />
                </div>
                <div className="flex-1 p-5 flex flex-col">
                  <div className="flex items-start justify-between">
                    <h3 className="font-bold line-clamp-2 pr-3">{c.title}</h3>
                    <span className={`badge ${e.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : e.status === 'refund_pending' ? 'bg-amber-100 text-amber-700' : 'bg-accent-100 text-accent-700'}`}>
                      {e.status === 'completed' ? '已完成' : e.status === 'refund_pending' ? '退课中' : '学习中'}
                    </span>
                  </div>
                  <div className="mt-auto">
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="text-slate2">学习进度</span>
                      <span className="font-bold text-primary-700">{e.progress}%</span>
                    </div>
                    <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-accent-400 to-accent-500 rounded-full transition-all" style={{ width: e.progress + '%' }} />
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      {upcoming ? (
                        <div className="flex items-center gap-2 text-sm text-slate2">
                          <Calendar size={14} />
                          <span>
                            第{upcoming.week}周任务 · 截止 {daysUntil(upcoming.deadline) > 0 ? daysUntil(upcoming.deadline) + '天后' : '今天'}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-emerald-600">
                          <Award size={14} /> 已完成全部课程
                        </div>
                      )}
                      <div className="flex gap-2">
                        {e.status === 'studying' && (
                          <button onClick={() => navigate(`/student/refund/${e.id}`)} className="text-sm text-slate2 hover:text-danger px-3 py-1.5">
                            申请退课
                          </button>
                        )}
                        <button
                          onClick={() => navigate(e.status === 'completed' ? `/student/exam/${c.id}` : `/student/study/${e.id}`)}
                          className="btn-primary text-sm py-2 flex items-center gap-1"
                        >
                          {e.status === 'completed' ? (
                            <><FileCheck size={14} /> 参加考试</>
                          ) : (
                            <><Play size={14} /> 继续学习</>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-2 card p-12 text-center text-slate2">
            <div className="mb-4">还没有学习记录</div>
            <button onClick={() => navigate('/student/plaza')} className="btn-primary">去课程广场看看</button>
          </div>
        )}
      </div>
    </div>
  );
}
