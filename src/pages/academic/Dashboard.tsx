import { useEffect, useState } from 'react';
import { BarChart3, Users, Award, TrendingDown, TrendingUp, BookOpen } from 'lucide-react';
import { api } from '../../lib/api';

export default function AcademicDashboard() {
  const [stats, setStats] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    api.courses.stats().then(r => r.success && setStats(r.data));
    api.courses.list({ published: 'true' }).then(r => r.success && setCourses(r.data));
  }, []);

  const totalEnrollments = stats.reduce((a, b) => a + b.totalEnrollments, 0);
  const avgCompletion = stats.length ? +(stats.reduce((a, b) => a + b.completionRate, 0) / stats.length).toFixed(1) : 0;
  const avgRefund = stats.length ? +(stats.reduce((a, b) => a + b.refundRate, 0) / stats.length).toFixed(2) : 0;

  const cards = [
    { label: '发布课程', value: courses.filter(c => c.status === 'published').length, icon: BookOpen, color: 'from-blue-500 to-blue-600' },
    { label: '总报名数', value: totalEnrollments, icon: Users, color: 'from-emerald-500 to-emerald-600' },
    { label: '平均完成率', value: avgCompletion + '%', icon: Award, color: 'from-amber-500 to-amber-600' },
    { label: '平均退课率', value: avgRefund + '%', icon: TrendingDown, color: 'from-rose-500 to-rose-600' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-serif font-bold flex items-center gap-2">
          <BarChart3 size={24} className="text-accent-500" /> 教务数据看板
        </h1>
        <p className="text-slate2 mt-1">全局课程运营数据概览</p>
      </div>

      <div className="grid grid-cols-4 gap-5">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div key={i} className="card p-5 animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate2">{c.label}</div>
                  <div className="text-3xl font-serif font-bold mt-2">{c.value}</div>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${c.color} text-white flex items-center justify-center shadow-soft`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="card p-6 col-span-2">
          <h3 className="font-serif font-bold text-lg mb-5">各课程完成率排名</h3>
          <div className="space-y-4">
            {[...stats].sort((a, b) => b.completionRate - a.completionRate).slice(0, 8).map((s, i) => (
              <div key={s.courseId} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${i < 3 ? 'bg-amber-100 text-amber-700' : 'bg-stone-100 text-slate2'}`}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="truncate pr-2">{s.courseTitle.replace(/[:：].*/, '').slice(0, 18)}...</span>
                    <span className="font-bold">{s.completionRate}%</span>
                  </div>
                  <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${
                      s.completionRate >= 70 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' :
                      s.completionRate >= 50 ? 'bg-gradient-to-r from-amber-400 to-amber-500' :
                      'bg-gradient-to-r from-rose-400 to-rose-500'
                    }`} style={{ width: s.completionRate + '%' }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-serif font-bold text-lg mb-5">学习进度分布</h3>
          <div className="space-y-5">
            {[
              { label: '0-25% 初学', v: Math.floor(totalEnrollments * 0.25), c: 'bg-rose-500' },
              { label: '25-50% 进阶', v: Math.floor(totalEnrollments * 0.3), c: 'bg-amber-500' },
              { label: '50-75% 深入', v: Math.floor(totalEnrollments * 0.25), c: 'bg-blue-500' },
              { label: '75-100% 完成', v: Math.floor(totalEnrollments * 0.2), c: 'bg-emerald-500' },
            ].map((s, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span>{s.label}</span>
                  <span className="font-bold">{s.v}人</span>
                </div>
                <div className="flex gap-1">
                  {Array.from({ length: 10 }).map((_, j) => (
                    <div key={j} className={`flex-1 h-6 rounded ${j < (i + 1) * 2.5 ? s.c + ' opacity-80' : 'bg-stone-100'}`} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
