import { useAuthStore, UserState } from '../store/useAuthStore';

declare global {
  interface Window {
    SmartFinanceSDK?: {
      getAccessToken: () => string | null;
      getUserInfo: () => UserState['userInfo'];
      navigate: (path: string) => void;
    };
  }
}

// Shared SDK exposure mapping
export function exposeSharedSDK(navigateHandler: (path: string) => void) {
  if (typeof window !== 'undefined') {
    window.SmartFinanceSDK = {
      getAccessToken: () => useAuthStore.getState().token,
      getUserInfo: () => useAuthStore.getState().userInfo,
      navigate: navigateHandler,
    };
  }
}
