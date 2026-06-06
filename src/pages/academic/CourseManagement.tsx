import { useEffect, useState } from 'react';
import { Calendar, Edit2, Save, X } from 'lucide-react';
import { api } from '../../lib/api';
import { difficultyColors, difficultyNames, formatDate } from '../../lib/utils';

export default function AcademicCourseManagement() {
  const [courses, setCourses] = useState<any[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [editTime, setEditTime] = useState('');

  useEffect(() => {
    api.courses.list({ published: 'true' }).then(r => r.success && setCourses(r.data));
  }, []);

  const startEdit = (c: any) => {
    setEditing(c.id);
    setEditTime(c.publishTime || formatDate(new Date().toISOString()));
  };

  const saveEdit = async (id: string) => {
    const res = await api.courses.update(id, { publishTime: editTime });
    if (res.success) {
      setCourses(courses.map(c => c.id === id ? res.data : c));
    }
    setEditing(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-serif font-bold">课程管理</h1>
        <p className="text-slate2 mt-1">调整课程发布时间，查看运营数据</p>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-stone-50 text-left">
            <tr>
              <th className="px-5 py-4 text-sm font-medium text-slate2">课程</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">分类</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">难度</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">章节</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">价格</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">发布时间</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">操作</th>
            </tr>
          </thead>
          <tbody>
            {courses.map(c => (
              <tr key={c.id} className="border-t border-stone-100 hover:bg-stone-50/50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <img src={c.coverImage} alt="" className="w-16 h-10 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <div className="font-medium line-clamp-1 max-w-xs">{c.title}</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm text-slate2">{c.category}</td>
                <td className="px-5 py-4">
                  <span className={`badge ${difficultyColors[c.difficulty]}`}>{difficultyNames[c.difficulty]}</span>
                </td>
                <td className="px-5 py-4 text-sm">{c.chapters.length}</td>
                <td className="px-5 py-4 text-sm font-medium">¥{c.price}</td>
                <td className="px-5 py-4">
                  {editing === c.id ? (
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-slate2" />
                      <input type="date" value={editTime} onChange={e => setEditTime(e.target.value)}
                        className="input-field py-1 px-2 text-sm w-auto" />
                    </div>
                  ) : (
                    <span className="text-sm">{formatDate(c.publishTime)}</span>
                  )}
                </td>
                <td className="px-5 py-4">
                  {editing === c.id ? (
                    <div className="flex gap-1">
                      <button onClick={() => saveEdit(c.id)} className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50">
                        <Save size={16} />
                      </button>
                      <button onClick={() => setEditing(null)} className="p-2 rounded-lg text-slate2 hover:bg-stone-100">
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => startEdit(c)} className="p-2 rounded-lg text-primary-600 hover:bg-primary-50">
                      <Edit2 size={16} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
