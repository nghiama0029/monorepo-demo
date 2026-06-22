import { create } from 'zustand';

export interface UserState {
  token: string | null;
  userInfo: {
    id: string;
    username: string;
    fullName: string;
  } | null;
  setSession: (token: string, userInfo: UserState['userInfo']) => void;
  clearSession: () => void;
}

export const useAuthStore = create<UserState>(set => ({
  token: null,
  userInfo: null,
  setSession: (token, userInfo) => set({ token, userInfo }),
  clearSession: () => set({ token: null, userInfo: null }),
}));
