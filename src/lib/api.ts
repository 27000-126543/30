const BASE = '/api';

async function req<T = any>(path: string, options: RequestInit = {}): Promise<{ success: boolean; data: T; error?: string }> {
  try {
    const res = await fetch(BASE + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
      body: options.body ? (typeof options.body === 'string' ? options.body : JSON.stringify(options.body)) : undefined,
    });
    const text = await res.text();
    if (!text) return { success: false, data: null as any, error: 'empty response' };
    return JSON.parse(text);
  } catch (err: any) {
    return { success: false, data: null as any, error: err.message };
  }
}

export const api = {
  auth: {
    login: (email: string, password: string, role: string) =>
      req<{ token: string; user: any }>('/auth/login', { method: 'POST', body: { email, password, role } }),
    logout: () => req('/auth/logout', { method: 'POST' }),
  },
  courses: {
    list: (params?: Record<string, any>) => {
      const q = params ? '?' + new URLSearchParams(params as any).toString() : '';
      return req<any[]>(`/courses${q}`);
    },
    stats: () => req<any[]>('/courses/stats'),
    get: (id: string) => req<any>(`/courses/${id}`),
    recommend: (id: string) => req<any[]>(`/courses/${id}/recommend`),
    create: (data: any) => req<any>('/courses', { method: 'POST', body: data }),
    update: (id: string, data: any) => req<any>(`/courses/${id}`, { method: 'PUT', body: data }),
  },
  enrollments: {
    list: (userId: string) => req<any[]>(`/enrollments?userId=${userId}`),
    get: (id: string) => req<any>(`/enrollments/${id}`),
    enroll: (userId: string, courseId: string) =>
      req<any>('/enrollments', { method: 'POST', body: { userId, courseId } }),
    completeChapter: (id: string, chapterId: string, score: number, wrongAnswers: any[]) =>
      req<any>(`/enrollments/${id}/complete-chapter`, { method: 'POST', body: { chapterId, score, wrongAnswers } }),
    wrongQuestions: (userId: string) => req<any[]>(`/enrollments/wrong-questions/${userId}`),
  },
  exams: {
    start: (userId: string, courseId: string) =>
      req<any>('/exams/start', { method: 'POST', body: { userId, courseId } }),
    get: (id: string) => req<any>(`/exams/${id}`),
    listByUser: (userId: string) => req<any[]>(`/exams/user/${userId}`),
    submit: (id: string, userAnswers: Record<string, number[]>) =>
      req<any>(`/exams/${id}/submit`, { method: 'POST', body: { userAnswers } }),
    certificates: (userId: string) => req<any[]>(`/exams/certificates/${userId}`),
  },
  refunds: {
    list: (status?: string) => req<any[]>(`/refunds${status ? '?status=' + status : ''}`),
    apply: (enrollmentId: string, reason: string) =>
      req<any>('/refunds/apply', { method: 'POST', body: { enrollmentId, reason } }),
    review: (id: string, reviewerId: string, approved: boolean) =>
      req<any>(`/refunds/${id}/review`, { method: 'POST', body: { reviewerId, approved } }),
  },
  commissions: {
    getSetting: () => req<any>('/commissions/setting'),
    updateSetting: (data: any) => req<any>('/commissions/setting', { method: 'PUT', body: data }),
    list: (month?: string) => req<any[]>(`/commissions${month ? '?month=' + month : ''}`),
  },
  finance: {
    reports: () => req<any[]>('/finance/reports'),
    overview: () => req<any>('/finance/overview'),
  },
  messages: {
    list: (userId: string) => req<any[]>(`/messages/${userId}`),
    unreadCount: (userId: string) => req<number>(`/messages/${userId}/unread-count`),
    read: (id: string) => req<any>(`/messages/${id}/read`, { method: 'POST' }),
    readAll: (userId: string) => req<any>(`/messages/${userId}/read-all`, { method: 'POST' }),
  },
  users: {
    list: () => req<any[]>('/users'),
  },
};
