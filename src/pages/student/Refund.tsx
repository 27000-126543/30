import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useStore } from '../../lib/store';

export default function StudentRefund() {
  const { enrollmentId } = useParams();
  const navigate = useNavigate();
  const user = useStore(s => s.user);
  const [data, setData] = useState<any>(null);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!enrollmentId) return;
    api.enrollments.get(enrollmentId).then(r => r.success && setData(r.data));
  }, [enrollmentId]);

  if (!data) return <div>加载中...</div>;

  const course = data.course;
  const learned = data.completedChapters.length;
  const total = course.chapters.length;
  const ratio = 1 - (learned / total) * 0.8;
  const refundAmount = +(course.price * ratio).toFixed(2);

  const handleSubmit = async () => {
    if (!reason.trim()) return;
    setSubmitting(true);
    const res = await api.refunds.apply(enrollmentId!, reason);
    if (res.success) {
      setDone(true);
      useStore.getState().loadMessages();
    }
    setSubmitting(false);
  };

  if (done) {
    return (
      <div className="max-w-xl mx-auto animate-fade-in">
        <div className="card p-12 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center mb-5">
            <CheckCircle2 size={48} className="text-emerald-500" />
          </div>
          <h2 className="font-serif text-2xl font-bold mb-2">退课申请已提交</h2>
          <p className="text-slate2 mb-6">预计退款金额 ¥{refundAmount}，请等待教务专员审核</p>
          <div className="p-4 bg-stone-50 rounded-xl text-left space-y-2 mb-6 text-sm">
            <div className="flex justify-between"><span className="text-slate2">课程名称</span><span>{course.title}</span></div>
            <div className="flex justify-between"><span className="text-slate2">原支付金额</span><span>¥{course.price}</span></div>
            <div className="flex justify-between"><span className="text-slate2">已学章节</span><span>{learned}/{total} 章</span></div>
            <div className="flex justify-between pt-2 border-t border-stone-200 font-medium"><span>预计退款</span><span className="text-emerald-600">¥{refundAmount}</span></div>
          </div>
          <button onClick={() => navigate('/student/my-courses')} className="btn-primary">返回我的课程</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto animate-fade-in space-y-5">
      <button onClick={() => navigate(-1)} className="text-slate2 hover:text-primary-600 text-sm flex items-center gap-1">
        <ArrowLeft size={14} /> 返回
      </button>

      <div className="card p-6">
        <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-xl mb-6">
          <AlertTriangle size={22} className="text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <div className="font-medium">退课退款规则</div>
            <div className="mt-1 text-amber-700">退款金额 = 原价 × (1 - 已学章节比例 × 0.8)，已学越多退款越少</div>
          </div>
        </div>

        <div className="flex gap-4 mb-6">
          <img src={course.coverImage} alt="" className="w-32 h-24 object-cover rounded-xl" />
          <div className="flex-1">
            <h3 className="font-bold line-clamp-2">{course.title}</h3>
            <div className="text-sm text-slate2 mt-2">已学习 {learned} / {total} 章节（{Math.round(data.progress)}%）</div>
          </div>
        </div>

        <div className="p-4 bg-stone-50 rounded-xl space-y-3 mb-6">
          <div className="flex justify-between text-sm"><span className="text-slate2">课程原价</span><span>¥{course.price}</span></div>
          <div className="flex justify-between text-sm"><span className="text-slate2">已学章节比例</span><span>{Math.round(learned / total * 100)}%</span></div>
          <div className="flex justify-between text-sm"><span className="text-slate2">扣除比例</span><span>{Math.round(learned / total * 80)}%</span></div>
          <div className="h-px bg-stone-200" />
          <div className="flex justify-between font-bold"><span>可退金额</span><span className="text-2xl text-emerald-600">¥{refundAmount}</span></div>
        </div>

        <div className="mb-6">
          <label className="label">退课原因</label>
          <textarea value={reason} onChange={e => setReason(e.target.value)} rows={4}
            className="input-field resize-none" placeholder="请描述退课原因，以便我们改进服务..." />
        </div>

        <div className="flex gap-3">
          <button onClick={() => navigate(-1)} className="btn-secondary flex-1">取消</button>
          <button onClick={handleSubmit} disabled={!reason.trim() || submitting}
            className="btn-danger flex-1 flex items-center justify-center gap-2 disabled:opacity-50">
            <RefreshCw size={16} className={submitting ? 'animate-spin' : ''} />
            提交退课申请
          </button>
        </div>
      </div>
    </div>
  );
}
