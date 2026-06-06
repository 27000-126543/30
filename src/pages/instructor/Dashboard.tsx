import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Users, Award, TrendingUp, Plus, ArrowRight } from 'lucide-react';
import { useStore } from '../../lib/store';
import { api } from '../../lib/api';

export default function InstructorDashboard() {
  const user = useStore(s => s.user);
  const navigate = useNavigate();
  const [courses, setCourses] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    api.courses.list({ instructorId: user.id }).then(r => r.success && setCourses(r.data));
    api.courses.stats().then(r => r.success && setStats(r.data));
  }, [user]);

  const myStats = stats.filter(s => courses.some(c => c.id === s.courseId));
  const totalStudents = myStats.reduce((a, b) => a + b.totalEnrollments, 0);
  const avgCompletion = myStats.length ? +(myStats.reduce((a, b) => a + b.completionRate, 0) / myStats.length).toFixed(1) : 0;

  const statCards = [
    { label: '课程总数', value: courses.length, icon: BookOpen, color: 'from-blue-500 to-blue-600' },
    { label: '学员总数', value: totalStudents, icon: Users, color: 'from-emerald-500 to-emerald-600' },
    { label: '平均完成率', value: avgCompletion + '%', icon: Award, color: 'from-amber-500 to-amber-600' },
    { label: '已发布', value: courses.filter(c => c.status === 'published').length, icon: TrendingUp, color: 'from-accent-500 to-accent-600' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">工作台</h1>
          <p className="text-slate2 mt-1">欢迎回来，{user?.name}老师</p>
        </div>
        <button onClick={() => navigate('/instructor/courses/create')} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> 创建新课程
        </button>
      </div>

      <div className="grid grid-cols-4 gap-5">
        {statCards.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="card p-5 animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate2">{s.label}</div>
                  <div className="text-3xl font-serif font-bold mt-2">{s.value}</div>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.color} text-white flex items-center justify-center shadow-soft`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="card p-6 col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-serif font-bold text-lg">我的课程</h3>
            <button onClick={() => navigate('/instructor/courses')} className="text-sm text-accent-500 hover:text-accent-600 flex items-center gap-1">
              查看全部 <ArrowRight size={14} />
            </button>
          </div>
          <div className="space-y-3">
            {courses.slice(0, 5).map(c => (
              <div key={c.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer" onClick={() => navigate(`/instructor/courses/${c.id}/edit`)}>
                <img src={c.coverImage} alt="" className="w-20 h-14 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{c.title}</div>
                  <div className="text-sm text-slate2 mt-0.5">
                    {c.chapters.length} 章节 · ¥{c.price}
                  </div>
                </div>
                <span className={`badge ${c.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-100 text-stone-600'}`}>
                  {c.status === 'published' ? '已发布' : '草稿'}
                </span>
              </div>
            ))}
            {courses.length === 0 && (
              <div className="text-center py-8 text-slate2">暂无课程，点击右上角创建</div>
            )}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-serif font-bold text-lg mb-5">课程表现</h3>
          <div className="space-y-4">
            {myStats.slice(0, 5).map(s => (
              <div key={s.courseId}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="truncate pr-2 max-w-[180px]" title={s.courseTitle}>{s.courseTitle.replace(/[:：].*/, '').slice(0, 10)}...</span>
                  <span className="font-medium">{s.completionRate}%</span>
                </div>
                <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-accent-400 to-accent-500 rounded-full transition-all" style={{ width: s.completionRate + '%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
