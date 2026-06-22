import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import {
  useAuthStore,
  useAppStore,
  useLanguage,
  exposeSharedSDK,
  ROUTES,
} from '@8386/shared-core';
import { applyTheme } from '@8386/design-system';
import {
  Sparkles,
  Palette,
  MessageSquare,
  Home as HomeIcon,
} from 'lucide-react';

// Import Pages
import Home from './pages/Home.js'; // Relative for ESM / Vite resolution
import Chat from './pages/Chat.js';
import Settings from './pages/Settings.js';

export default function App() {
  const { userInfo, setSession } = useAuthStore();
  const { theme } = useAppStore();
  const { t } = useLanguage();

  // Simulate user login
  useEffect(() => {
    setSession('sample-auth-jwt-token-v2', {
      id: '8386',
      username: 'financial_user',
      fullName: 'Nguyễn Văn A',
    });

    // Expose SDK for Submodules/Iframes
    exposeSharedSDK(path => {
      console.log(`[HostRouter] Submodule requested navigation to: ${path}`);
      alert(`Navigate to: ${path}`);
    });
  }, [setSession]);

  // Apply CSS variables on theme store change
  useEffect(() => {
    if (theme === 'default') {
      applyTheme({
        primaryColor: '#141ed2',
        blackPrimary: '#1b2831',
        grayPrimary: '#6c7d97',
        yellowPrimary: '#ffe148',
      });
    } else if (theme === 'gold') {
      applyTheme({
        primaryColor: '#ffda1a',
        blackPrimary: '#192d39',
        grayPrimary: '#8b929c',
        yellowPrimary: '#fedc2c',
      });
    } else if (theme === 'neon') {
      applyTheme({
        primaryColor: '#00ce86',
        blackPrimary: '#0f0f0f',
        grayPrimary: '#a9b7bc',
        yellowPrimary: '#ff9225',
      });
    }
  }, [theme]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-secondary/10 font-primary text-black-primary transition-colors duration-300 p-4 flex flex-col items-center">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col border border-gray-secondary/20 h-[680px]">
          {/* Header */}
          <header className="bg-black-primary text-white-primary p-4 flex items-center justify-between border-b border-gray-secondary/10">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-yellow-primary rounded-xl text-black-primary">
                <Sparkles size={20} />
              </div>
              <div>
                <h1 className="font-bold text-base leading-tight">
                  Smart Finance
                </h1>
                <p className="text-xs text-gray-secondary">
                  {t('home.subtitle')}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Link
                to={ROUTES.HOME}
                className="p-2 hover:bg-gray-secondary/20 rounded-full text-white-primary transition"
                title="Home"
              >
                <HomeIcon size={18} />
              </Link>
              <Link
                to={ROUTES.CHAT}
                className="p-2 hover:bg-gray-secondary/20 rounded-full text-white-primary transition"
                title="Chat AI"
              >
                <MessageSquare size={18} />
              </Link>
              <Link
                to={ROUTES.SETTINGS}
                className="p-2 hover:bg-gray-secondary/20 rounded-full text-white-primary transition"
                title="Settings"
              >
                <Palette size={18} />
              </Link>
            </div>
          </header>

          {/* User context info banner */}
          <div className="bg-gray-secondary/5 px-4 py-2 border-b border-gray-secondary/15 flex items-center justify-between text-xs text-gray-primary">
            <div>
              User:{' '}
              <strong className="text-black-primary">
                {userInfo?.fullName || 'Guest'}
              </strong>
            </div>
            <div className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-green-primary"></span>
              Theme: {theme.toUpperCase()}
            </div>
          </div>

          {/* Page Routing Container */}
          <Routes>
            <Route
              path={ROUTES.HOME}
              element={<Home />}
            />
            <Route
              path={ROUTES.CHAT}
              element={<Chat />}
            />
            <Route
              path={ROUTES.SETTINGS}
              element={<Settings />}
            />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
