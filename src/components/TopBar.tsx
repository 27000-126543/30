import { useState, useRef, useEffect } from 'react';
import { Bell, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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

export default function TopBar() {
  const user = useStore(s => s.user);
  const messages = useStore(s => s.messages);
  const unreadCount = useStore(s => s.unreadCount);
  const markMessageRead = useStore(s => s.markMessageRead);
  const markAllRead = useStore(s => s.markAllRead);
  const loadMessages = useStore(s => s.loadMessages);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) loadMessages();
  }, [user]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-stone-100 flex items-center px-6 gap-4 shrink-0">
      <div className="flex-1 max-w-md relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
        <input placeholder="搜索课程、章节、学员..." className="input-field pl-10 py-2 text-sm" />
      </div>

      <div className="flex items-center gap-3" ref={ref}>
        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="relative w-10 h-10 rounded-xl hover:bg-stone-100 flex items-center justify-center transition-colors"
          >
            <Bell size={20} className="text-primary-700" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] bg-danger text-white text-xs rounded-full flex items-center justify-center px-1">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 top-12 w-96 max-h-[70vh] bg-white rounded-2xl shadow-card border border-stone-100 z-50 overflow-hidden flex flex-col animate-slide-up">
              <div className="p-4 border-b border-stone-100 flex items-center justify-between">
                <div className="font-serif font-bold text-lg">消息中心</div>
                {unreadCount > 0 && (
                  <button onClick={() => markAllRead()} className="text-sm text-accent-500 hover:text-accent-600">
                    全部已读
                  </button>
                )}
              </div>
              <div className="overflow-y-auto flex-1">
                {messages.length === 0 ? (
                  <div className="p-8 text-center text-stone-400">暂无消息</div>
                ) : messages.map(m => {
                  const t = typeConfig[m.type];
                  return (
                    <div
                      key={m.id}
                      onClick={() => {
                        if (!m.read) markMessageRead(m.id);
                        if (m.relatedId) navigate('/messages');
                      }}
                      className={`p-4 border-b border-stone-50 hover:bg-stone-50 cursor-pointer transition-colors ${!m.read ? 'bg-accent-50/30' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-lg ${t.color} flex items-center justify-center text-lg shrink-0`}>
                          {t.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{m.title}</span>
                            <span className={`badge ${t.color}`}>{t.label}</span>
                            {!m.read && <span className="w-2 h-2 rounded-full bg-accent-500 shrink-0" />}
                          </div>
                          <p className="text-sm text-slate2 mt-1 line-clamp-2">{m.content}</p>
                          <div className="text-xs text-stone-400 mt-1.5">{formatDateTime(m.createdAt)}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="p-3 border-t border-stone-100">
                <button onClick={() => { setOpen(false); navigate('/messages'); }} className="w-full py-2 text-sm text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                  查看全部消息 →
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 pl-3 border-l border-stone-100">
          <img src={user?.avatar} alt="" className="w-9 h-9 rounded-full bg-stone-200" />
          <div className="hidden md:block">
            <div className="text-sm font-medium">{user?.name}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
