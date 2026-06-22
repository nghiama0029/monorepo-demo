import { create } from 'zustand';

export interface AppState {
  theme: 'default' | 'gold' | 'neon';
  language: 'vi' | 'en';
  isSidebarOpen: boolean;
  setTheme: (theme: AppState['theme']) => void;
  setLanguage: (lang: AppState['language']) => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>(set => ({
  theme: 'default',
  language: 'vi',
  isSidebarOpen: true,
  setTheme: theme => set({ theme }),
  setLanguage: language => set({ language }),
  toggleSidebar: () => set(state => ({ isSidebarOpen: !state.isSidebarOpen })),
}));
