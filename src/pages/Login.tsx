import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, BookOpen, UserCheck, BarChart3, Wallet, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../lib/store';
import { roleNames, roleHomeRoute } from '../lib/utils';
import type { UserRole } from '../../shared/types';

const roles: { value: UserRole; label: string; icon: any; desc: string }[] = [
  { value: 'student', label: '学员', icon: BookOpen, desc: '学习课程、参加考试、获取证书' },
  { value: 'instructor', label: '讲师', icon: GraduationCap, desc: '创建课程、上传课件、知识图谱' },
  { value: 'academic', label: '教务专员', icon: UserCheck, desc: '课程统计、退课审核、发布管理' },
  { value: 'finance', label: '财务主管', icon: BarChart3, desc: '运营报表、收入统计、佣金结算' },
  { value: 'admin', label: '平台管理员', icon: ShieldCheck, desc: '佣金设置、用户管理、系统配置' },
];

const demoAccounts: Record<UserRole, { email: string; password: string }> = {
  student: { email: 'li@edu.com', password: '123456' },
  instructor: { email: 'zhang@edu.com', password: '123456' },
  academic: { email: 'wang@edu.com', password: '123456' },
  finance: { email: 'zhao@edu.com', password: '123456' },
  admin: { email: 'sun@edu.com', password: '123456' },
};

export default function Login() {
  const navigate = useNavigate();
  const login = useStore(s => s.login);
  const [role, setRole] = useState<UserRole>('student');
  const [email, setEmail] = useState(demoAccounts.student.email);
  const [password, setPassword] = useState(demoAccounts.student.password);
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRoleChange = (r: UserRole) => {
    setRole(r);
    setEmail(demoAccounts[r].email);
    setPassword(demoAccounts[r].password);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const ok = await login(email, password, role);
    setLoading(false);
    if (ok) {
      navigate(roleHomeRoute(role), { replace: true });
    } else {
      setError('登录失败，请检查邮箱和密码');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-20 w-96 h-96 bg-accent-500 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-20 right-20 w-[500px] h-[500px] bg-primary-400 rounded-full blur-[150px] animate-pulse-slow" />
        <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-blue-400 rounded-full blur-[100px] animate-float" />
      </div>

      <div className="absolute inset-0 opacity-5">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-6xl grid md:grid-cols-2 gap-12 items-center">
        <div className="text-white hidden md:block animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur rounded-full text-sm mb-8">
            <GraduationCap size={18} />
            <span>智慧云课堂 · 全流程智能教育平台</span>
          </div>
          <h1 className="font-serif text-5xl font-bold mb-6 leading-tight">
            课程创作 · 智能学习
            <br />
            <span className="text-accent-400">认证全流程</span>解决方案
          </h1>
          <p className="text-lg text-primary-200 mb-10 leading-relaxed">
            支持讲师、学员、教务、财务、管理员五种角色协同工作。
            智能课程推荐、自动学习计划、在线组卷考试、分销佣金结算，
            一站式覆盖教育全场景。
          </p>
          <div className="grid grid-cols-3 gap-4">
            {[
              { n: '8+', l: '精品课程' },
              { n: '5', l: '协作角色' },
              { n: '100%', l: '自动化流程' },
            ].map(s => (
              <div key={s.l} className="bg-white/5 backdrop-blur rounded-2xl p-4 border border-white/10">
                <div className="text-3xl font-serif font-bold text-accent-400">{s.n}</div>
                <div className="text-sm text-primary-200 mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 animate-slide-up">
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center text-white shadow-glow">
                <Wallet size={24} />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold">欢迎回来</h2>
                <p className="text-slate2 text-sm">选择角色并登录您的账户</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 mb-6">
            {roles.map(r => {
              const Icon = r.icon;
              const active = role === r.value;
              return (
                <button
                  key={r.value}
                  onClick={() => handleRoleChange(r.value)}
                  className={`p-3 rounded-xl flex flex-col items-center gap-1.5 transition-all duration-200 ${
                    active
                      ? 'bg-accent-500 text-white shadow-glow scale-105'
                      : 'bg-stone-100 text-slate2 hover:bg-stone-200'
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-xs font-medium">{r.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mb-5 p-3 bg-primary-50 rounded-xl text-sm text-primary-700 flex items-start gap-2">
            <div className="w-1 h-4 bg-accent-500 rounded mt-0.5 shrink-0" />
            <div>
              <span className="font-medium">{roleNames[role]}：</span>
              {roles.find(r => r.value === role)?.desc}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">邮箱地址</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="input-field"
                placeholder="请输入邮箱"
                required
              />
            </div>
            <div>
              <label className="label">登录密码</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input-field pr-11"
                  placeholder="请输入密码"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate2 hover:text-primary-600"
                >
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && <div className="text-danger text-sm bg-red-50 p-3 rounded-xl">{error}</div>}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-base disabled:opacity-60"
            >
              {loading ? '登录中...' : `以${roleNames[role]}身份登录`}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-stone-100 text-xs text-slate2 text-center">
            演示账号已自动填充 · 默认密码 123456
          </div>
        </div>
      </div>
    </div>
  );
}
