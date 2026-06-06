import { useEffect, useState } from 'react';
import { Award, Download, Calendar, FileCheck } from 'lucide-react';
import { useStore } from '../../lib/store';
import { api } from '../../lib/api';
import { formatDate } from '../../lib/utils';

export default function StudentCertificates() {
  const user = useStore(s => s.user);
  const [certs, setCerts] = useState<any[]>([]);
  const [preview, setPreview] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    api.exams.certificates(user.id).then(r => r.success && setCerts(r.data));
  }, [user]);

  if (preview) {
    return (
      <div className="max-w-4xl mx-auto animate-fade-in">
        <button onClick={() => setPreview(null)} className="text-slate2 hover:text-primary-600 text-sm mb-5">← 返回证书列表</button>
        <div className="bg-gradient-to-br from-amber-50 via-white to-orange-50 p-12 rounded-3xl border border-amber-200 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-5">
            <svg className="w-full h-full"><pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#b45309" strokeWidth="1" /></pattern><rect width="100%" height="100%" fill="url(#p)" /></svg>
          </div>
          <div className="absolute top-8 left-8 right-8 bottom-8 border-4 border-double border-amber-400/60 rounded-2xl pointer-events-none" />
          <div className="relative text-center py-12">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Award size={40} className="text-amber-600" />
              <div className="font-serif text-2xl font-bold tracking-widest text-amber-800">智慧云课堂 · 结业证书</div>
            </div>
            <div className="h-px w-48 mx-auto bg-gradient-to-r from-transparent via-amber-400 to-transparent mb-8" />
            <div className="text-stone-500 mb-2">证书编号</div>
            <div className="font-mono text-xl font-bold text-amber-700 mb-10">{preview.certificateNumber}</div>
            <div className="text-stone-500 mb-2">学员</div>
            <div className="font-serif text-4xl font-bold text-primary-800 mb-8">{user?.name}</div>
            <div className="text-stone-600 mb-3 leading-relaxed">
              已完成《<span className="font-bold text-primary-700">{preview.course?.title}</span>》课程学习，
            </div>
            <div className="text-stone-600 mb-10 leading-relaxed">
              并通过结业考试，成绩 <span className="font-bold text-emerald-600 text-2xl">{preview.score}</span> 分，特颁发此证。
            </div>
            <div className="flex items-end justify-between px-16 mt-16">
              <div>
                <div className="h-px w-40 bg-stone-300 mb-2" />
                <div className="text-sm text-stone-500">颁发日期：{formatDate(preview.issuedAt)}</div>
              </div>
              <div className="text-right">
                <div className="text-5xl opacity-30">📜</div>
                <div className="text-sm text-stone-500 mt-2">智慧云课堂认证</div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-3 justify-center mt-6">
          <button onClick={() => window.print()} className="btn-secondary flex items-center gap-2">
            <FileCheck size={16} /> 打印证书
          </button>
          <button onClick={() => setPreview(null)} className="btn-primary flex items-center gap-2">
            <Download size={16} /> 下载证书
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold flex items-center gap-2">
            <Award size={24} className="text-amber-600" /> 我的证书
          </h1>
          <p className="text-slate2 mt-1">已获得 {certs.length} 张证书</p>
        </div>
      </div>

      {certs.length === 0 ? (
        <div className="card p-16 text-center">
          <Award size={64} className="mx-auto text-stone-300 mb-4" />
          <div className="text-lg text-slate2">还没有获得证书</div>
          <div className="text-sm text-stone-400 mt-2">完成课程学习并通过结业考试后即可获得证书</div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-5">
          {certs.map(c => (
            <div key={c.id} className="card-hover overflow-hidden cursor-pointer" onClick={() => setPreview(c)}>
              <div className="h-44 bg-gradient-to-br from-amber-100 via-amber-50 to-orange-100 relative flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                  <svg className="w-full h-full"><pattern id="p2" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M 30 0 L 0 0 0 30" fill="none" stroke="#b45309" strokeWidth="0.5" /></pattern><rect width="100%" height="100%" fill="url(#p2)" /></svg>
                </div>
                <div className="absolute top-4 left-4 right-4 bottom-4 border-2 border-double border-amber-400/50 rounded-xl pointer-events-none" />
                <div className="relative text-center">
                  <Award size={48} className="mx-auto text-amber-600 mb-2" />
                  <div className="font-serif font-bold text-amber-800">结业证书</div>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-bold line-clamp-2 min-h-[3rem]">{c.course?.title}</h3>
                <div className="flex items-center justify-between mt-3 text-sm">
                  <div className="flex items-center gap-1 text-slate2">
                    <Calendar size={14} /> {formatDate(c.issuedAt)}
                  </div>
                  <div className="text-emerald-600 font-bold">{c.score} 分</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
