import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface PWAInstallPromptProps {
  deferredPrompt: Event | null;
  onClose: () => void;
}

const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ deferredPrompt, onClose }) => {
  const { t } = useLanguage();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (deferredPrompt) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [deferredPrompt]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      (deferredPrompt as any).prompt();
      const { outcome } = await (deferredPrompt as any).userChoice;
      console.log(`User response to the install prompt: ${outcome}`);
      onClose();
    }
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[100] p-4 bg-card-background border-t border-primary shadow-lg flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <img src="/icons/icon-192x192.png" alt="App Icon" className="w-10 h-10 rounded-lg" />
        <div>
          <p className="text-text-white font-semibold">{t('installAppTitle')}</p>
          <p className="text-text-muted text-sm">{t('installAppDescription')}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-text-muted hover:bg-primary transition-colors text-sm font-medium"
        >
          {t('notNowButton')}
        </button>
        <button
          onClick={handleInstallClick}
          className="px-4 py-2 rounded-lg bg-secondary text-primary hover:bg-accent transition-colors text-sm font-semibold"
        >
          {t('installButton')}
        </button>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;
