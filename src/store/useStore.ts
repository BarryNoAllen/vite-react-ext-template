import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  role: string;
}

interface SystemSettings {
  siteName: string;
  theme: 'light' | 'dark';
  enableNotifications: boolean;
}

interface Store {
  user: User | null;
  systemSettings: SystemSettings;
  setUser: (user: User | null) => void;
  updateSystemSettings: (settings: Partial<SystemSettings>) => void;
}

const useStore = create<Store>(set => ({
  user: {
    id: '1',
    name: '管理员',
    role: 'admin',
  },
  systemSettings: {
    siteName: '后台管理系统',
    theme: 'light',
    enableNotifications: true,
  },
  setUser: user => set({ user }),
  updateSystemSettings: settings =>
    set(state => ({
      systemSettings: { ...state.systemSettings, ...settings },
    })),
}));

export default useStore;
