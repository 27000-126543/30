import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, Network, Filter, Play, Clock, BookOpen, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { useStore } from '../../lib/store';
import { difficultyColors, difficultyNames } from '../../lib/utils';

export default function StudentPlaza() {
  const navigate = useNavigate();
  const user = useStore(s => s.user);
  const [courses, setCourses] = useState<any[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [kw, setKw] = useState('');
  const [cat, setCat] = useState('全部');

  useEffect(() => {
    api.courses.list({ published: 'true' }).then(r => r.success && setCourses(r.data));
    if (user) {
      api.enrollments.list(user.id).then(r => {
        if (r.success) setEnrolledIds(r.data.map((e: any) => e.courseId));
      });
    }
  }, [user]);

  const categories = ['全部', ...Array.from(new Set(courses.map(c => c.category)))];
  const filtered = courses.filter(c => {
    if (cat !== '全部' && c.category !== cat) return false;
    if (kw && !c.title.includes(kw) && !c.keywords.some((k: string) => k.includes(kw))) return false;
    return true;
  });

  const handleEnroll = async (courseId: string) => {
    if (!user) return;
    const res = await api.enrollments.enroll(user.id, courseId);
    if (res.success) {
      setEnrolledIds([...enrolledIds, courseId]);
      useStore.getState().loadMessages();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-800 via-primary-700 to-accent-600 p-10 text-white">
        <div className="absolute right-0 top-0 w-96 h-96 bg-accent-400/20 rounded-full blur-3xl" />
        <div className="absolute right-20 bottom-0 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur rounded-full text-sm mb-4">
            <Sparkles size={16} /> 探索精品课程，开启学习之旅
          </div>
          <h1 className="font-serif text-4xl font-bold mb-3">智慧云课堂 · 课程广场</h1>
          <p className="text-primary-100 text-lg mb-6">精选优质课程，AI 智能推荐学习路径，助你高效成长</p>
          <div className="relative max-w-xl">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              value={kw}
              onChange={e => setKw(e.target.value)}
              placeholder="搜索课程、关键词..."
              className="w-full h-12 pl-12 pr-4 rounded-2xl bg-white/95 text-ink placeholder-stone-400 focus:outline-none focus:ring-4 focus:ring-white/20"
            />
          </div>
        </div>
      </div>

      <div className="card p-4 flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-slate2">
          <Filter size={18} /> <span className="text-sm">分类：</span>
        </div>
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`px-4 py-1.5 rounded-full text-sm transition-all ${
              cat === c ? 'bg-accent-500 text-white shadow-glow' : 'bg-stone-100 text-slate2 hover:bg-stone-200'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif font-bold text-xl">推荐课程</h2>
          <button className="text-sm text-accent-500 hover:text-accent-600 flex items-center gap-1">
            <Network size={14} /> 查看知识图谱
          </button>
        </div>
        <div className="grid grid-cols-3 gap-5">
          {filtered.map(c => {
            const enrolled = enrolledIds.includes(c.id);
            return (
              <div key={c.id} className="card-hover overflow-hidden group cursor-pointer" onClick={() => !enrolled && handleEnroll(c.id)}>
                <div className="relative h-48 overflow-hidden">
                  <img src={c.coverImage} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className={`badge ${difficultyColors[c.difficulty]}`}>{difficultyNames[c.difficulty]}</span>
                    <span className="badge bg-white/20 text-white backdrop-blur">{c.category}</span>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center text-primary-700 shadow-xl">
                      {enrolled ? <BookOpen size={24} /> : <Play size={24} fill="currentColor" />}
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white/90 text-sm">
                    <span className="flex items-center gap-1"><Clock size={14} /> {c.chapters.reduce((a: number, b: any) => a + b.duration, 0)}分钟</span>
                    <span className="flex items-center gap-1"><Users size={14} /> {Math.floor(Math.random() * 500 + 50)}人学习</span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold line-clamp-2 min-h-[3rem]">{c.title}</h3>
                  <p className="text-sm text-slate2 line-clamp-2 mt-2 h-10">{c.description}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {c.keywords.slice(0, 3).map((k: string) => (
                      <span key={k} className="text-xs px-2 py-0.5 rounded bg-primary-50 text-primary-600">#{k}</span>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-accent-500 font-bold text-xl">¥{c.price}</div>
                    <button
                      onClick={(e) => { e.stopPropagation(); enrolled ? navigate('/student/my-courses') : handleEnroll(c.id); }}
                      className={enrolled ? 'btn-success text-sm py-2' : 'btn-primary text-sm py-2'}
                    >
                      {enrolled ? '继续学习' : '立即报名'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
