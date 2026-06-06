import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit3, Network, MoreVertical, Search } from 'lucide-react';
import { useStore } from '../../lib/store';
import { api } from '../../lib/api';
import { difficultyColors, difficultyNames } from '../../lib/utils';

export default function InstructorCourses() {
  const user = useStore(s => s.user);
  const navigate = useNavigate();
  const [courses, setCourses] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [kw, setKw] = useState('');

  useEffect(() => {
    if (!user) return;
    api.courses.list({ instructorId: user.id }).then(r => r.success && setCourses(r.data));
  }, [user]);

  const filtered = courses.filter(c => {
    if (filter !== 'all' && c.status !== filter) return false;
    if (kw && !c.title.includes(kw)) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-serif font-bold">我的课程</h1>
        <button onClick={() => navigate('/instructor/courses/create')} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> 创建课程
        </button>
      </div>

      <div className="card p-4 flex items-center gap-4 flex-wrap">
        <div className="flex-1 max-w-sm relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={kw} onChange={e => setKw(e.target.value)} placeholder="搜索课程" className="input-field pl-10 py-2 text-sm" />
        </div>
        <div className="flex gap-2">
          {(['all', 'published', 'draft'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm transition-all ${
                filter === f ? 'bg-primary-600 text-white' : 'bg-stone-100 text-slate2 hover:bg-stone-200'
              }`}
            >
              {f === 'all' ? '全部' : f === 'published' ? '已发布' : '草稿'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {filtered.map(c => (
          <div key={c.id} className="card-hover overflow-hidden group">
            <div className="relative h-44 overflow-hidden">
              <img src={c.coverImage} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className={`badge ${difficultyColors[c.difficulty]}`}>{difficultyNames[c.difficulty]}</span>
                <span className={`badge ${c.status === 'published' ? 'bg-emerald-500 text-white' : 'bg-stone-200 text-stone-700'}`}>
                  {c.status === 'published' ? '已发布' : '草稿'}
                </span>
              </div>
              <div className="absolute bottom-3 right-3 text-white/90 text-sm">
                {c.chapters.length} 章节
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-bold line-clamp-2 min-h-[3.5rem]">{c.title}</h3>
              <div className="mt-3 flex items-center justify-between">
                <div className="text-accent-500 font-bold text-lg">¥{c.price}</div>
                <div className="flex gap-1">
                  <button onClick={() => navigate(`/instructor/courses/${c.id}/knowledge-graph`)} className="w-8 h-8 rounded-lg hover:bg-primary-50 text-primary-600 flex items-center justify-center" title="知识图谱">
                    <Network size={16} />
                  </button>
                  <button onClick={() => navigate(`/instructor/courses/${c.id}/edit`)} className="w-8 h-8 rounded-lg hover:bg-primary-50 text-primary-600 flex items-center justify-center" title="编辑">
                    <Edit3 size={16} />
                  </button>
                  <button className="w-8 h-8 rounded-lg hover:bg-stone-100 text-slate2 flex items-center justify-center">
                    <MoreVertical size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 card p-12 text-center text-slate2">暂无匹配的课程</div>
        )}
      </div>
    </div>
  );
}
