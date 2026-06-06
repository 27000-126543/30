import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, Plus, Trash2, Save, Eye, Sparkles } from 'lucide-react';
import { useStore } from '../../lib/store';
import { api } from '../../lib/api';
import { difficultyNames } from '../../lib/utils';

export default function InstructorCourseEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useStore(s => s.user);
  const isEdit = !!id;

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<any>({
    title: '', description: '', category: '前端开发', difficulty: 'intermediate',
    price: 0, keywords: '', coverImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=500&fit=crop',
    status: 'draft', publishTime: '', chapters: [{ title: '', videoUrl: '', duration: 45 }]
  });
  const [recommend, setRecommend] = useState<any[]>([]);

  useEffect(() => {
    if (isEdit) {
      api.courses.get(id!).then(r => {
        if (r.success) {
          setForm({
            ...r.data,
            keywords: r.data.keywords.join(','),
            chapters: r.data.chapters.length ? r.data.chapters : [{ title: '', videoUrl: '', duration: 45 }]
          });
        }
      });
    }
  }, [id]);

  useEffect(() => {
    if (isEdit) {
      api.courses.recommend(id!).then(r => r.success && setRecommend(r.data));
    }
  }, [form.title, form.keywords, id]);

  const update = (k: string, v: any) => setForm({ ...form, [k]: v });
  const updateChapter = (i: number, k: string, v: any) => {
    const chapters = [...form.chapters];
    chapters[i] = { ...chapters[i], [k]: v };
    update('chapters', chapters);
  };
  const addChapter = () => update('chapters', [...form.chapters, { title: '', videoUrl: '', duration: 45 }]);
  const removeChapter = (i: number) => update('chapters', form.chapters.filter((_: any, idx: number) => idx !== i));

  const handleSave = async (publish = false) => {
    if (!user) return;
    const data = {
      ...form,
      keywords: form.keywords.split(/[,，]/).map((s: string) => s.trim()).filter(Boolean),
      instructorId: user.id,
      status: publish ? 'published' : 'draft',
      publishTime: publish ? new Date().toISOString().slice(0, 10) : form.publishTime,
    };
    let res;
    if (isEdit) {
      res = await api.courses.update(id!, data);
    } else {
      res = await api.courses.create(data);
    }
    if (res.success) {
      navigate('/instructor/courses');
    }
  };

  const steps = [
    { n: 1, label: '基本信息' },
    { n: 2, label: '章节设置' },
    { n: 3, label: '预览发布' },
  ];

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-xl hover:bg-white flex items-center justify-center">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-serif font-bold">{isEdit ? '编辑课程' : '创建新课程'}</h1>
          <p className="text-slate2 text-sm mt-0.5">分三步完成课程设置</p>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-8">
          {steps.map(s => (
            <div key={s.n} className="flex items-center gap-3 flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                step >= s.n ? 'bg-accent-500 text-white shadow-glow' : 'bg-stone-100 text-stone-400'
              }`}>
                {s.n}
              </div>
              <div className={`flex-1 ${step > s.n ? 'h-0.5 bg-accent-400' : step === s.n ? 'h-0.5 bg-gradient-to-r from-accent-400 to-stone-200' : 'h-0.5 bg-stone-200'} ${s.n === steps.length ? 'hidden' : ''} mr-3`} />
              <span className={`text-sm font-medium whitespace-nowrap ${step >= s.n ? 'text-primary-700' : 'text-stone-400'}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <div className="col-span-2">
                <label className="label">课程标题</label>
                <input value={form.title} onChange={e => update('title', e.target.value)} className="input-field" placeholder="输入课程标题" />
              </div>
              <div className="col-span-2">
                <label className="label">课程描述</label>
                <textarea value={form.description} onChange={e => update('description', e.target.value)} rows={4} className="input-field resize-none" placeholder="详细描述课程内容、目标和学习收益" />
              </div>
              <div>
                <label className="label">课程分类</label>
                <select value={form.category} onChange={e => update('category', e.target.value)} className="input-field">
                  {['前端开发', '后端开发', '人工智能', '数据科学', '数据库', '计算机基础', '产品运营', '设计'].map(c => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">难度等级</label>
                <select value={form.difficulty} onChange={e => update('difficulty', e.target.value)} className="input-field">
                  {Object.entries(difficultyNames).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">课程价格（元）</label>
                <input type="number" value={form.price} onChange={e => update('price', +e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="label flex items-center gap-2">关键词标签 <Sparkles size={14} className="text-accent-500" /></label>
                <input value={form.keywords} onChange={e => update('keywords', e.target.value)} className="input-field" placeholder="用逗号分隔，系统将自动推荐关联课程" />
              </div>
              <div className="col-span-2">
                <label className="label">课程封面</label>
                <div className="flex gap-4">
                  <img src={form.coverImage} alt="" className="w-48 h-32 object-cover rounded-xl border border-stone-200" />
                  <div className="flex-1">
                    <label className="btn-secondary flex items-center justify-center gap-2 h-32 cursor-pointer border-dashed">
                      <Upload size={20} /> 上传封面图片
                      <input type="file" className="hidden" />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {recommend.length > 0 && (
              <div className="mt-6 p-4 bg-accent-50 rounded-xl border border-accent-100">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={18} className="text-accent-500" />
                  <span className="font-medium text-primary-800">基于关键词智能推荐关联课程</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recommend.map(r => (
                    <span key={r.id} className="px-3 py-1.5 bg-white rounded-full text-sm border border-stone-200">
                      {r.title.slice(0, 18)}...
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            {form.chapters.map((ch: any, i: number) => (
              <div key={i} className="p-4 bg-stone-50 rounded-xl border border-stone-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-primary-600 text-white flex items-center justify-center text-sm font-bold">
                    {i + 1}
                  </div>
                  <span className="font-medium">章节 {i + 1}</span>
                  {form.chapters.length > 1 && (
                    <button onClick={() => removeChapter(i)} className="ml-auto text-danger hover:bg-red-50 p-2 rounded-lg">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="label text-xs">章节标题</label>
                    <input value={ch.title} onChange={e => updateChapter(i, 'title', e.target.value)} className="input-field py-2 text-sm" placeholder="如：第1章 xxx 基础入门" />
                  </div>
                  <div>
                    <label className="label text-xs">时长（分钟）</label>
                    <input type="number" value={ch.duration} onChange={e => updateChapter(i, 'duration', +e.target.value)} className="input-field py-2 text-sm" />
                  </div>
                  <div className="col-span-3">
                    <label className="label text-xs">视频课件</label>
                    <div className="flex items-center gap-2">
                      <input value={ch.videoUrl} onChange={e => updateChapter(i, 'videoUrl', e.target.value)} className="input-field py-2 text-sm flex-1" placeholder="视频URL或上传文件" />
                      <label className="btn-secondary px-4 py-2 text-sm cursor-pointer flex items-center gap-1.5">
                        <Upload size={14} /> 上传
                        <input type="file" className="hidden" />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <button onClick={addChapter} className="w-full py-3 border-2 border-dashed border-stone-300 rounded-xl text-slate2 hover:border-accent-400 hover:text-accent-500 transition-colors flex items-center justify-center gap-2">
              <Plus size={18} /> 添加章节
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="bg-gradient-to-br from-primary-50 to-accent-50 rounded-2xl p-6">
              <div className="flex gap-5">
                <img src={form.coverImage} alt="" className="w-40 h-28 rounded-xl object-cover" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`badge ${form.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-200 text-stone-700'}`}>
                      {form.status === 'published' ? '已发布' : '草稿'}
                    </span>
                    <span className="badge bg-accent-100 text-accent-700">{difficultyNames[form.difficulty]}</span>
                    <span className="text-sm text-slate2">{form.category}</span>
                  </div>
                  <h3 className="font-serif font-bold text-xl">{form.title || '课程标题'}</h3>
                  <p className="text-slate2 text-sm mt-2 line-clamp-2">{form.description || '暂无描述'}</p>
                  <div className="mt-3 text-accent-500 font-bold text-xl">¥{form.price}</div>
                </div>
              </div>
            </div>
            <div>
              <div className="font-medium mb-3">课程章节（{form.chapters.length}）</div>
              <div className="space-y-2">
                {form.chapters.map((ch: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-stone-100">
                    <div className="w-7 h-7 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">{i + 1}</div>
                    <div className="flex-1">{ch.title || `第${i + 1}章（未命名）`}</div>
                    <div className="text-sm text-slate2">{ch.duration}分钟</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-stone-100 flex items-center justify-between">
          <button onClick={() => navigate('/instructor/courses')} className="btn-ghost">取消</button>
          <div className="flex gap-3">
            {step > 1 && <button onClick={() => setStep(step - 1)} className="btn-secondary">上一步</button>}
            {step < 3 && <button onClick={() => setStep(step + 1)} className="btn-primary">下一步</button>}
            {step === 3 && (
              <>
                <button onClick={() => handleSave(false)} className="btn-secondary flex items-center gap-2">
                  <Save size={16} /> 保存草稿
                </button>
                <button onClick={() => handleSave(true)} className="btn-primary flex items-center gap-2">
                  <Eye size={16} /> 发布课程
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
