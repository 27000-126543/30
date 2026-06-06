import { useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen, LayoutDashboard, GraduationCap, FileCheck,
  BarChart3, RefreshCw, Award, Settings, Users,
  Wallet, PieChart, CreditCard, Building2, Bell, Menu, X
} from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../lib/store';
import { roleNames } from '../lib/utils';

const roleMenus: Record<string, { path: string; label: string; icon: any }[]> = {
  instructor: [
    { path: '/instructor/dashboard', label: '工作台', icon: LayoutDashboard },
    { path: '/instructor/courses', label: '我的课程', icon: BookOpen },
    { path: '/instructor/courses/create', label: '创建课程', icon: GraduationCap },
  ],
  student: [
    { path: '/student/plaza', label: '课程广场', icon: Building2 },
    { path: '/student/my-courses', label: '我的学习', icon: BookOpen },
    { path: '/student/wrong-book', label: '错题本', icon: FileCheck },
    { path: '/student/certificates', label: '我的证书', icon: Award },
  ],
  academic: [
    { path: '/academic/dashboard', label: '数据看板', icon: BarChart3 },
    { path: '/academic/course-management', label: '课程管理', icon: Settings },
    { path: '/academic/refund-audit', label: '退课审核', icon: RefreshCw },
  ],
  finance: [
    { path: '/finance/dashboard', label: '财务概览', icon: PieChart },
    { path: '/finance/monthly-report', label: '运营报表', icon: BarChart3 },
    { path: '/finance/commissions', label: '佣金明细', icon: CreditCard },
  ],
  admin: [
    { path: '/admin/commission', label: '佣金设置', icon: Wallet },
    { path: '/admin/users', label: '用户管理', icon: Users },
  ],
};

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useStore(s => s.user);
  const logout = useStore(s => s.logout);
  const [collapsed, setCollapsed] = useState(false);

  if (!user) return null;
  const menus = roleMenus[user.role] || [];

  return (
    <aside className={`h-screen bg-gradient-to-b from-primary-800 to-primary-900 text-white transition-all duration-300 flex flex-col ${collapsed ? 'w-20' : 'w-64'} shrink-0`}>
      <div className="p-5 flex items-center gap-3 border-b border-white/10">
        <div className="w-10 h-10 rounded-xl bg-accent-500 flex items-center justify-center shadow-glow shrink-0">
          <GraduationCap size={24} />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="font-serif font-bold text-lg">智慧云课堂</div>
            <div className="text-xs text-primary-300">在线教育平台</div>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="ml-auto text-primary-300 hover:text-white transition-colors">
          {collapsed ? <Menu size={18} /> : <X size={18} />}
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {menus.map(m => {
          const Icon = m.icon;
          const active = location.pathname === m.path || location.pathname.startsWith(m.path + '/');
          return (
            <div
              key={m.path}
              onClick={() => navigate(m.path)}
              className={active ? 'sidebar-item-active' : 'sidebar-item'}
            >
              <Icon size={20} />
              {!collapsed && <span>{m.label}</span>}
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className={`flex items-center gap-3 p-3 rounded-xl ${collapsed ? 'justify-center' : ''}`}>
          <img src={user.avatar} alt="" className="w-10 h-10 rounded-full bg-primary-700 shrink-0" />
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{user.name}</div>
              <div className="text-xs text-primary-300">{roleNames[user.role]}</div>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="text-primary-300 hover:text-white text-xs"
            >
              退出
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
