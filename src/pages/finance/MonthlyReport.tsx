import { useEffect, useState } from 'react';
import { FileText, TrendingUp, Download } from 'lucide-react';
import { api } from '../../lib/api';

export default function FinanceMonthlyReport() {
  const [reports, setReports] = useState<any[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    api.finance.reports().then(r => r.success && setReports(r.data));
  }, []);

  const report = reports[active];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold flex items-center gap-2">
            <FileText size={24} className="text-accent-500" /> 月度运营报表
          </h1>
          <p className="text-slate2 mt-1">财务运营数据完整明细</p>
        </div>
        <button className="btn-secondary flex items-center gap-2">
          <Download size={16} /> 导出报表
        </button>
      </div>

      <div className="flex gap-2">
        {reports.map((r, i) => (
          <button key={i} onClick={() => setActive(i)}
            className={`px-5 py-2 rounded-xl text-sm transition-all ${
              active === i ? 'bg-primary-600 text-white shadow-soft' : 'bg-white text-slate2 hover:bg-stone-50 border border-stone-100'
            }`}>
            {r.month}
          </button>
        ))}
      </div>

      {report && (
        <>
          <div className="grid grid-cols-4 gap-5">
            {[
              { label: '总营收', value: '¥' + report.totalRevenue.toLocaleString(), icon: '💰', c: 'text-emerald-600' },
              { label: '总报名', value: report.totalEnrollments + ' 人', icon: '👥', c: 'text-blue-600' },
              { label: '总退款', value: '¥' + report.totalRefunds.toLocaleString(), icon: '↩️', c: 'text-rose-600' },
              { label: '退课率', value: report.refundRate + '%', icon: '📊', c: 'text-amber-600' },
            ].map((s, i) => (
              <div key={i} className="card p-5">
                <div className="text-3xl mb-2">{s.icon}</div>
                <div className="text-sm text-slate2">{s.label}</div>
                <div className={`text-2xl font-serif font-bold mt-1 ${s.c}`}>{s.value}</div>
              </div>
            ))}
          </div>

          <div className="card overflow-hidden">
            <table className="w-full">
              <thead className="bg-stone-50 text-left">
                <tr>
                  <th className="px-5 py-4 text-sm font-medium text-slate2">课程名称</th>
                  <th className="px-5 py-4 text-sm font-medium text-slate2">报名人数</th>
                  <th className="px-5 py-4 text-sm font-medium text-slate2">退款人数</th>
                  <th className="px-5 py-4 text-sm font-medium text-slate2">退课率</th>
                  <th className="px-5 py-4 text-sm font-medium text-slate2 text-right">营收</th>
                </tr>
              </thead>
              <tbody>
                {report.courseReports.map((c: any, i: number) => (
                  <tr key={i} className="border-t border-stone-100 hover:bg-stone-50/50">
                    <td className="px-5 py-4 font-medium">{c.courseTitle}</td>
                    <td className="px-5 py-4 text-sm">{c.enrollments} 人</td>
                    <td className="px-5 py-4 text-sm">{c.refunds} 人</td>
                    <td className="px-5 py-4">
                      <span className={`badge ${c.refundRate > 3 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {c.refundRate}%
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-emerald-600">¥{c.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-stone-200 bg-stone-50">
                  <td className="px-5 py-4 font-bold">合计</td>
                  <td className="px-5 py-4 font-bold">{report.totalEnrollments} 人</td>
                  <td className="px-5 py-4 font-bold">—</td>
                  <td className="px-5 py-4 font-bold">{report.refundRate}%</td>
                  <td className="px-5 py-4 text-right font-bold text-xl text-emerald-600">¥{report.totalRevenue.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
