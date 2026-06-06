import { useEffect, useState } from 'react';
import { RefreshCw, CheckCircle2, XCircle, User, BookOpen } from 'lucide-react';
import { api } from '../../lib/api';
import { formatDateTime } from '../../lib/utils';
import { useStore } from '../../lib/store';

export default function AcademicRefundAudit() {
  const user = useStore(s => s.user);
  const refresh = useStore(s => s.loadMessages);
  const [list, setList] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const load = () => {
    const p = filter === 'all' ? undefined : filter;
    api.refunds.list(p).then(r => r.success && setList(r.data));
  };

  useEffect(() => { load(); }, [filter]);

  const handleReview = async (id: string, approved: boolean) => {
    if (!user) return;
    await api.refunds.review(id, user.id, approved);
    refresh();
    load();
  };

  const filtered = list;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold">退课审核</h1>
          <p className="text-slate2 mt-1">共 {list.length} 条申请，待审核 {list.filter(r => r.status === 'pending').length} 条</p>
        </div>
        <div className="flex gap-2">
          {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm transition-all ${
                filter === f ? 'bg-primary-600 text-white' : 'bg-white text-slate2 hover:bg-stone-50 border border-stone-100'
              }`}>
              {f === 'all' ? '全部' : f === 'pending' ? '待审核' : f === 'approved' ? '已通过' : '已拒绝'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map(r => (
          <div key={r.id} className="card p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <img src={r.user?.avatar} alt="" className="w-12 h-12 rounded-full bg-stone-200" />
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-lg">{r.user?.name}</span>
                    <span className={`badge ${r.status === 'pending' ? 'bg-amber-100 text-amber-700' : r.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {r.status === 'pending' ? '待审核' : r.status === 'approved' ? '已通过' : '已拒绝'}
                    </span>
                  </div>
                  <div className="text-sm text-slate2 mt-1 flex items-center gap-4">
                    <span className="flex items-center gap-1"><User size={14} /> {r.user?.email}</span>
                    <span className="flex items-center gap-1"><RefreshCw size={14} /> {formatDateTime(r.requestedAt)}</span>
                  </div>
                </div>
              </div>
              {r.status === 'pending' && (
                <div className="flex gap-2">
                  <button onClick={() => handleReview(r.id, false)} className="btn-secondary flex items-center gap-1.5">
                    <XCircle size={16} /> 拒绝
                  </button>
                  <button onClick={() => handleReview(r.id, true)} className="btn-success flex items-center gap-1.5">
                    <CheckCircle2 size={16} /> 通过
                  </button>
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-4 gap-4">
              <div className="p-4 bg-stone-50 rounded-xl">
                <div className="text-sm text-slate2 flex items-center gap-1.5"><BookOpen size={14} /> 课程</div>
                <div className="font-medium mt-1 line-clamp-2">{r.course?.title}</div>
              </div>
              <div className="p-4 bg-stone-50 rounded-xl">
                <div className="text-sm text-slate2">学习进度</div>
                <div className="font-medium mt-1">{r.learnedChapters}/{r.totalChapters} 章节 ({Math.round(r.learnedChapters / r.totalChapters * 100)}%)</div>
              </div>
              <div className="p-4 bg-stone-50 rounded-xl">
                <div className="text-sm text-slate2">原支付金额</div>
                <div className="font-medium mt-1">¥{r.originalAmount}</div>
              </div>
              <div className="p-4 bg-emerald-50 rounded-xl">
                <div className="text-sm text-emerald-700">应退金额</div>
                <div className="font-bold text-2xl mt-1 text-emerald-600">¥{r.refundAmount}</div>
              </div>
            </div>

            {r.reason && (
              <div className="mt-4 p-3 bg-amber-50 rounded-xl">
                <div className="text-sm text-amber-700">退课原因：{r.reason}</div>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="card p-12 text-center text-slate2">暂无申请记录</div>
        )}
      </div>
    </div>
  );
}
