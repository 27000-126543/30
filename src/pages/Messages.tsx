import { useEffect, useState } from 'react';
import { Bell, CheckCheck, CheckCircle2 } from 'lucide-react';
import { useStore } from '../lib/store';
import { formatDateTime } from '../lib/utils';
import type { MessageType } from '../../shared/types';

const typeConfig: Record<MessageType, { label: string; color: string; icon: string }> = {
  enrollment: { label: '报名', color: 'bg-blue-100 text-blue-600', icon: '📘' },
  quiz: { label: '测验', color: 'bg-emerald-100 text-emerald-600', icon: '✏️' },
  exam: { label: '考试', color: 'bg-purple-100 text-purple-600', icon: '📝' },
  refund: { label: '退款', color: 'bg-orange-100 text-orange-600', icon: '💰' },
  commission: { label: '佣金', color: 'bg-amber-100 text-amber-600', icon: '💵' },
  system: { label: '系统', color: 'bg-gray-100 text-gray-600', icon: '🔔' },
};

export default function Messages() {
  const user = useStore(s => s.user);
  const messages = useStore(s => s.messages);
  const unreadCount = useStore(s => s.unreadCount);
  const loadMessages = useStore(s => s.loadMessages);
  const markMessageRead = useStore(s => s.markMessageRead);
  const markAllRead = useStore(s => s.markAllRead);
  const [filter, setFilter] = useState<MessageType | 'all'>('all');

  useEffect(() => { if (user) loadMessages(); }, [user]);

  const filtered = messages.filter(m => filter === 'all' ? true : m.type === filter);
  const types: (MessageType | 'all')[] = ['all', 'enrollment', 'quiz', 'exam', 'refund', 'commission', 'system'];

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold flex items-center gap-2">
            <Bell size={24} className="text-accent-500" /> 消息中心
          </h1>
          <p className="text-slate2 mt-1">共 {messages.length} 条消息，{unreadCount} 条未读</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-secondary flex items-center gap-1.5">
            <CheckCheck size={16} /> 全部已读
          </button>
        )}
      </div>

      <div className="flex gap-2 flex-wrap">
        {types.map(t => (
          <button key={t} onClick={() => setFilter(t)}
            className={`px-4 py-2 rounded-xl text-sm transition-all ${
              filter === t ? 'bg-primary-600 text-white' : 'bg-white text-slate2 hover:bg-stone-50 border border-stone-100'
            }`}>
            {t === 'all' ? '全部' : typeConfig[t].label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(m => {
          const t = typeConfig[m.type];
          return (
            <div key={m.id} onClick={() => !m.read && markMessageRead(m.id)}
              className={`card p-5 cursor-pointer transition-all hover:shadow-card ${!m.read ? 'border-l-4 border-l-accent-500' : ''}`}>
              <div className="flex items-start gap-4">
                <div className={`w-11 h-11 rounded-xl ${t.color} flex items-center justify-center text-xl shrink-0`}>
                  {t.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{m.title}</span>
                    <span className={`badge ${t.color}`}>{t.label}</span>
                    {!m.read && <span className="w-2 h-2 rounded-full bg-accent-500 shrink-0" />}
                    {m.read && <CheckCircle2 size={14} className="text-stone-300" />}
                  </div>
                  <p className="text-slate2 mt-2">{m.content}</p>
                  <div className="text-xs text-stone-400 mt-2">{formatDateTime(m.createdAt)}</div>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="card p-16 text-center text-slate2">暂无消息</div>
        )}
      </div>
    </div>
  );
}
