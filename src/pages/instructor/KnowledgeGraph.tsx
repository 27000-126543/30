import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ZoomIn, ZoomOut, Maximize2, Network } from 'lucide-react';
import { api } from '../../lib/api';

export default function KnowledgeGraph() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [scale, setScale] = useState(1);
  const [hover, setHover] = useState<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) return;
    api.courses.get(id).then(r => r.success && setCourse(r.data));
    api.courses.recommend(id).then(r => r.success && setRelated(r.data));
  }, [id]);

  if (!course) return <div>加载中...</div>;

  const nodes = course.knowledgeGraph.length ? course.knowledgeGraph : [
    { id: 'center', label: course.title.slice(0, 8), x: 400, y: 250, color: '#ff6b35', relatedIds: [] },
    ...course.keywords.slice(0, 6).map((k: string, i: number) => ({
      id: 'kw-' + i,
      label: k,
      x: 150 + (i % 3) * 250,
      y: i < 3 ? 100 : 400,
      color: ['#3178c6', '#10b981', '#f59e0b', '#a855f7', '#ec4899', '#06b6d4'][i],
      relatedIds: ['center']
    }))
  ];

  const lines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  nodes.forEach((n: any) => {
    n.relatedIds.forEach((rid: string) => {
      const t = nodes.find((x: any) => x.id === rid);
      if (t) lines.push({ x1: n.x, y1: n.y, x2: t.x, y2: t.y });
    });
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-xl hover:bg-white flex items-center justify-center">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-serif font-bold flex items-center gap-2">
              <Network size={24} className="text-accent-500" /> 知识图谱
            </h1>
            <p className="text-slate2 text-sm mt-0.5">{course.title}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setScale(s => Math.max(0.5, s - 0.1))} className="w-10 h-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center hover:bg-stone-50">
            <ZoomOut size={18} />
          </button>
          <span className="px-3 text-sm text-slate2">{Math.round(scale * 100)}%</span>
          <button onClick={() => setScale(s => Math.min(2, s + 0.1))} className="w-10 h-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center hover:bg-stone-50">
            <ZoomIn size={18} />
          </button>
          <button onClick={() => setScale(1)} className="w-10 h-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center hover:bg-stone-50">
            <Maximize2 size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-5">
        <div className="card p-5 col-span-3" ref={containerRef}>
          <svg viewBox="0 0 800 500" className="w-full h-[500px]" style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}>
            <defs>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {lines.map((l, i) => (
              <line
                key={i}
                x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
                stroke="#cbd5e1" strokeWidth="2"
                strokeDasharray="4 4"
              />
            ))}
            {nodes.map((n: any) => {
              const isHover = hover?.id === n.id;
              return (
                <g key={n.id} style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHover(n)}
                  onMouseLeave={() => setHover(null)}
                  filter={isHover ? 'url(#glow)' : undefined}
                >
                  <circle
                    cx={n.x} cy={n.y}
                    r={isHover ? 40 : 32}
                    fill={n.color}
                    opacity={isHover ? 1 : 0.9}
                    className="transition-all duration-200"
                  />
                  <circle cx={n.x} cy={n.y} r={isHover ? 48 : 40} fill={n.color} opacity={0.15} />
                  <text
                    x={n.x} y={n.y + 5}
                    textAnchor="middle"
                    fill="white" fontSize="12" fontWeight="600"
                  >
                    {n.label.length > 6 ? n.label.slice(0, 6) : n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <h3 className="font-serif font-bold mb-4">图谱图例</h3>
            <div className="space-y-3">
              {nodes.slice(0, 6).map((n: any) => (
                <div key={n.id} className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full" style={{ background: n.color }} />
                  <span className="text-sm">{n.label}</span>
                </div>
              ))}
            </div>
          </div>

          {related.length > 0 && (
            <div className="card p-5">
              <h3 className="font-serif font-bold mb-4">关联课程推荐</h3>
              <div className="space-y-3">
                {related.map(r => (
                  <div key={r.id} className="flex gap-3 p-2 hover:bg-stone-50 rounded-lg cursor-pointer" onClick={() => navigate(`/instructor/courses/${r.id}/knowledge-graph`)}>
                    <img src={r.coverImage} alt="" className="w-16 h-12 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium line-clamp-2">{r.title}</div>
                      <div className="text-xs text-slate2 mt-0.5">¥{r.price}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
