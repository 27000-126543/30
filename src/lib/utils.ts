export const roleNames: Record<string, string> = {
  instructor: '讲师',
  student: '学员',
  academic: '教务专员',
  finance: '财务主管',
  admin: '平台管理员',
};

export const roleColors: Record<string, string> = {
  instructor: 'bg-blue-100 text-blue-700',
  student: 'bg-emerald-100 text-emerald-700',
  academic: 'bg-purple-100 text-purple-700',
  finance: 'bg-amber-100 text-amber-700',
  admin: 'bg-rose-100 text-rose-700',
};

export const difficultyNames: Record<string, string> = {
  beginner: '入门',
  intermediate: '进阶',
  advanced: '高级',
};

export const difficultyColors: Record<string, string> = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-blue-100 text-blue-700',
  advanced: 'bg-red-100 text-red-700',
};

export const formatDate = (iso: string) => {
  if (!iso) return '-';
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const formatDateTime = (iso: string) => {
  if (!iso) return '-';
  const d = new Date(iso);
  return `${formatDate(iso)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export const daysUntil = (iso: string) => {
  const d = new Date(iso).getTime();
  const now = Date.now();
  return Math.ceil((d - now) / 86400000);
};

export const roleHomeRoute = (role: string) => {
  switch (role) {
    case 'instructor': return '/instructor/dashboard';
    case 'student': return '/student/plaza';
    case 'academic': return '/academic/dashboard';
    case 'finance': return '/finance/dashboard';
    case 'admin': return '/admin/commission';
    default: return '/login';
  }
};
