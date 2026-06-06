import { useEffect, useState } from 'react';
import { Users, Search, Shield } from 'lucide-react';
import { roleColors, roleNames } from '../../lib/utils';
import { api } from '../../lib/api';

export default function AdminUsers() {
  const [kw, setKw] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [list, setList] = useState<any[]>([]);

  useEffect(() => {
    api.users.list().then(r => r.success && setList(r.data));
  }, []);

  const filtered = list.filter(u => {
    if (roleFilter && u.role !== roleFilter) return false;
    if (kw && !u.name.includes(kw) && !u.email.includes(kw)) return false;
    return true;
  });

  const roles = ['', 'instructor', 'student', 'academic', 'finance', 'admin'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-serif font-bold flex items-center gap-2">
          <Users size={24} className="text-accent-500" /> 用户管理
        </h1>
        <p className="text-slate2 mt-1">平台所有用户账号管理</p>
      </div>

      <div className="card p-4 flex items-center gap-4 flex-wrap">
        <div className="flex-1 max-w-sm relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={kw} onChange={e => setKw(e.target.value)} placeholder="搜索姓名或邮箱" className="input-field pl-10 py-2 text-sm" />
        </div>
        <div className="flex gap-2">
          {roles.map(r => (
            <button key={r || 'all'} onClick={() => setRoleFilter(r)}
              className={`px-4 py-2 rounded-xl text-sm transition-all ${
                roleFilter === r ? 'bg-primary-600 text-white' : 'bg-stone-100 text-slate2 hover:bg-stone-200'
              }`}>
              {r ? roleNames[r] : '全部'}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-stone-50 text-left">
            <tr>
              <th className="px-5 py-4 text-sm font-medium text-slate2">用户</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">邮箱</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">角色</th>
              <th className="px-5 py-4 text-sm font-medium text-slate2">状态</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="border-t border-stone-100 hover:bg-stone-50/50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <img src={u.avatar} alt="" className="w-10 h-10 rounded-full bg-stone-200" />
                    <span className="font-medium">{u.name}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm text-slate2">{u.email}</td>
                <td className="px-5 py-4">
                  <span className={`badge ${roleColors[u.role]}`}>{roleNames[u.role]}</span>
                </td>
                <td className="px-5 py-4">
                  <span className="inline-flex items-center gap-1 text-sm text-slate2">
                    <Shield size={14} /> 正常
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
