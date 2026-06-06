import { useEffect, useState } from 'react';
import { PieChart, TrendingUp, Users, Wallet, CreditCard, BarChart3 } from 'lucide-react';
import { api } from '../../lib/api';

export default function FinanceDashboard() {
  const [overview, setOverview] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    api.finance.overview().then(r => r.success && setOverview(r.data));
    api.finance.reports().then(r => r.success && setReports(r.data));
  }, []);

  const latest = reports[0];
  const cards = latest ? [
    { label: '本月营收', value: '¥' + latest.totalRevenue.toLocaleString(), icon: Wallet, color: 'from-emerald-500 to-emerald-600', trend: '+12.1%' },
    { label: '报名人数', value: latest.totalEnrollments, icon: Users, color: 'from-blue-500 to-blue-600', trend: '+8.4%' },
    { label: '退课率', value: latest.refundRate + '%', icon: CreditCard, color: 'from-rose-500 to-rose-600', trend: '-0.5%' },
    { label: '待结佣金', value: '¥' + (overview?.commissions?.filter((c: any) => c.status === 'pending').reduce((a: number, b: any) => a + b.amount, 0) || 0).toFixed(2), icon: TrendingUp, color: 'from-amber-500 to-amber-600', trend: '本月' },
  ] : [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-serif font-bold flex items-center gap-2">
          <PieChart size={24} className="text-accent-500" /> 财务概览
        </h1>
        <p className="text-slate2 mt-1">{latest?.month || ''} 运营数据总览</p>
      </div>

      <div className="grid grid-cols-4 gap-5">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div key={i} className="card p-5 animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-center justify-between">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${c.color} text-white flex items-center justify-center shadow-soft`}>
                  <Icon size={22} />
                </div>
                <span className="text-xs text-emerald-600 font-medium">{c.trend}</span>
              </div>
              <div className="mt-4">
                <div className="text-sm text-slate2">{c.label}</div>
                <div className="text-3xl font-serif font-bold mt-1">{c.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="card p-6 col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-serif font-bold text-lg flex items-center gap-2">
              <BarChart3 size={20} /> 各课程收入明细
            </h3>
            <span className="text-sm text-slate2">{latest?.month}</span>
          </div>
          <div className="space-y-4">
            {latest?.courseReports?.slice(0, 8).map((c: any, i: number) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-8 text-sm text-slate2 text-center">{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="truncate pr-3 max-w-sm">{c.courseTitle.replace(/[:：].*/, '').slice(0, 20)}...</span>
                    <span className="font-bold">¥{c.revenue.toLocaleString()}</span>
                  </div>
                  <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-accent-400 to-accent-500 rounded-full"
                      style={{ width: Math.min(100, c.revenue / (latest?.courseReports?.[0]?.revenue || 1) * 100) + '%' }} />
                  </div>
                </div>
                <div className="text-xs text-slate2 w-20 text-right">
                  {c.enrollments}人报名 · {c.refundRate}%退课
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-serif font-bold text-lg mb-5">月度趋势</h3>
          <div className="space-y-4">
            {reports.map((r, i) => (
              <div key={i} className="p-4 bg-gradient-to-br from-primary-50 to-accent-50 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold">{r.month}</span>
                  <span className="text-emerald-600 font-bold">¥{r.totalRevenue.toLocaleString()}</span>
                </div>
                <div className="flex gap-3 text-xs text-slate2">
                  <span>{r.totalEnrollments}人报名</span>
                  <span>退课率 {r.refundRate}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
