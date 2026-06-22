import { useAppStore, ROUTES } from '@8386/shared-core';
import { Button } from '@8386/design-system';
import { Link } from 'react-router-dom';
import { Sparkles, Moon, Sun } from 'lucide-react';

export default function Settings() {
  const { theme, setTheme } = useAppStore();

  return (
    <div className="flex-1 p-6 space-y-6 flex flex-col justify-between">
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-black-primary">
          Cấu hình hệ thống (Settings)
        </h2>

        <div className="space-y-3">
          <label className="text-sm font-semibold block text-gray-primary">
            Chọn chủ đề giao diện (Theme):
          </label>
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant={theme === 'default' ? 'primary' : 'outline'}
              onClick={() => setTheme('default')}
              className="flex items-center justify-center gap-1 text-xs"
            >
              <Sun size={14} /> Default
            </Button>
            <Button
              variant={theme === 'gold' ? 'primary' : 'outline'}
              onClick={() => setTheme('gold')}
              className="flex items-center justify-center gap-1 text-xs"
            >
              <Sparkles size={14} /> Gold
            </Button>
            <Button
              variant={theme === 'neon' ? 'primary' : 'outline'}
              onClick={() => setTheme('neon')}
              className="flex items-center justify-center gap-1 text-xs"
            >
              <Moon size={14} /> Neon
            </Button>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <Link to={ROUTES.HOME}>
          <Button variant="secondary">Back to Home</Button>
        </Link>
      </div>
    </div>
  );
}
