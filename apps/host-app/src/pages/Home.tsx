import { useLanguage, useAuthStore, ROUTES } from '@8386/shared-core';
import { Button } from '@8386/design-system';
import { Link } from 'react-router-dom';

export default function Home() {
  const { t, language, changeLanguage } = useLanguage();
  const { userInfo } = useAuthStore();

  return (
    <div className="flex-1 p-6 space-y-6 flex flex-col justify-between">
      <div className="space-y-4">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-black-primary">
            {t('home.title')}
          </h2>
          <p className="text-sm text-gray-primary">{t('home.subtitle')}</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-secondary/20 shadow-sm space-y-3">
          <p className="text-sm font-medium text-black-primary">
            {t('common.welcome')},{' '}
            <span className="text-blue-primary">
              {userInfo?.fullName || 'Guest'}
            </span>
          </p>
          <div className="flex gap-2">
            <Button
              variant={language === 'vi' ? 'primary' : 'outline'}
              onClick={() => changeLanguage('vi')}
              className="py-1 px-4 text-xs"
            >
              Tiếng Việt
            </Button>
            <Button
              variant={language === 'en' ? 'primary' : 'outline'}
              onClick={() => changeLanguage('en')}
              className="py-1 px-4 text-xs"
            >
              English
            </Button>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <Link to={ROUTES.SETTINGS}>
          <Button variant="secondary">Go to Settings</Button>
        </Link>
      </div>
    </div>
  );
}
