import { useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import { api } from '../../lib/api';
import { formatDate } from '../../lib/utils';

export default function FinanceCommissions() {
  const [list, setList] = useState<any[]>([]);
  const [month, setMonth] = useState('');

  const load = () => {
    api.commissions.list(month || undefined).then(r => r.success && setList(r.data));
  };

  useEffect(() => { load(); }, [month]);

  const total = list.filter(c => c.status === 'pending').reduce((a, b) => a + b.amount, 0);
  const settled = list.filter(c => c.status === 'settled').reduce((a, b) => a + b.amount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-serif font-bold flex items-center gap-2">
          <CreditCard size={24} className="text-accent-500" /> 佣金明细
        </h1>
        <p className="text-slate2 mt-1">课程推广佣金结算记录</p>
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="card p-5">
          <div className="text-sm text-slate2 mb-1">待结算佣金</div>
          <div className="text-3xl font-serif font-bold text-amber-600">¥{total.toFixed(2)}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm text-slate2 mb-1">已结算佣金</div>
          <div className="text-3xl font-serif font-bold text-emerald-600">¥{settled.toFixed(2)}</div>
        </div>
        <div className="card p-5">
          <div className="text-sm text-slate2 mb-1">累计佣金</div>
          <div className="text-3xl font-serif font-bold text-primary-700">¥{(total + settled).toFixed(2)}</div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex items-center justify-between">
          <input type="month" value={month} onChange={e => setMonth(e.target.value)}
            className="input-field py-2 w-auto" />
          {month && <button onClick={() => setMonth('')} className="text-sm text-slate2 hover:text-primary-600">清除筛选</button>}
        </div>
        <table className="w-full">
          <thead className="bg-stone-50 text-left">
            <tr>
              <th className="px-5 py-4 text-sm font-medium text-slate2">推广员</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">课程</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">佣金比例</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">金额</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">月份</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">状态</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">创建时间</th>
            </tr>
          </thead>
          <tbody>
            {list.map(c => (
              <tr key={c.id} className="border-t border-stone-100 hover:bg-stone-50/50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <img src={c.referrer?.avatar} alt="" className="w-8 h-8 rounded-full" />
                    <span className="font-medium">{c.referrer?.name}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm max-w-xs truncate">{c.course?.title}</td>
                <td className="px-5 py-4 text-sm">{Math.round(c.rate * 100)}%</td>
                <td className="px-5 py-4 font-bold text-emerald-600">¥{c.amount.toFixed(2)}</td>
                <td className="px-5 py-4 text-sm">{c.month}</td>
                <td className="px-5 py-4">
                  <span className={`badge ${c.status === 'settled' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {c.status === 'settled' ? '已结算' : '待结算'}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-slate2">{formatDate(c.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
