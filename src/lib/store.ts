import { create } from 'zustand';
import type { User, UserRole, Message } from '../../shared/types';
import { api } from './api';

interface AppState {
  user: User | null;
  token: string | null;
  messages: Message[];
  unreadCount: number;

  login: (email: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;

  loadMessages: () => Promise<void>;
  markMessageRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  refreshUnread: () => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  token: null,
  messages: [],
  unreadCount: 0,

  login: async (email, password, role) => {
    const res = await api.auth.login(email, password, role);
    if (res.success) {
      set({ user: res.data.user, token: res.data.token });
      localStorage.setItem('edu_user', JSON.stringify(res.data.user));
      localStorage.setItem('edu_token', res.data.token);
      return true;
    }
    return false;
  },

  logout: () => {
    set({ user: null, token: null, messages: [], unreadCount: 0 });
    localStorage.removeItem('edu_user');
    localStorage.removeItem('edu_token');
  },

  loadMessages: async () => {
    const user = get().user;
    if (!user) return;
    const res = await api.messages.list(user.id);
    if (res.success) {
      set({ messages: res.data, unreadCount: res.data.filter((m: Message) => !m.read).length });
    }
  },

  markMessageRead: async (id) => {
    await api.messages.read(id);
    set(s => ({
      messages: s.messages.map(m => m.id === id ? { ...m, read: true } : m),
      unreadCount: Math.max(0, s.unreadCount - 1)
    }));
  },

  markAllRead: async () => {
    const user = get().user;
    if (!user) return;
    await api.messages.readAll(user.id);
    set(s => ({ messages: s.messages.map(m => ({ ...m, read: true })), unreadCount: 0 }));
  },

  refreshUnread: async () => {
    const user = get().user;
    if (!user) return;
    const res = await api.messages.unreadCount(user.id);
    if (res.success) set({ unreadCount: res.data });
  },
}));

const savedUser = localStorage.getItem('edu_user');
const savedToken = localStorage.getItem('edu_token');
if (savedUser && savedToken) {
  try {
    useStore.setState({ user: JSON.parse(savedUser), token: savedToken });
  } catch {}
}
