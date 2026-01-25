
import React, { useState, useRef, useEffect } from 'react';
import { AppState } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface HeaderProps {
  currentTab: AppState;
  onNavigate: (state: AppState) => void;
  onLogout: () => void;
  deferredPrompt: Event | null; // Add deferredPrompt to props
  clearDeferredPrompt: () => void; // Add clearDeferredPrompt to props
}

const Header: React.FC<HeaderProps> = ({ currentTab, onNavigate, onLogout, deferredPrompt, clearDeferredPrompt }) => {
  const { t, currentLanguage, setCurrentLanguage, supportedLanguages } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState({ opacity: 0 });

  const navItems = [
    { label: t('dashboardNav'), state: AppState.DASHBOARD, icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm2-1a1 1 0 00-1 1v2h14V5a1 1 0 00-1-1H4zM3 9v6a1 1 0 001 1h12a1 1 0 001-1V9H3z" /></svg> },
    { label: t('historyNav'), state: AppState.HISTORY, icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.414L11 10.586V6z" clipRule="evenodd" /></svg> },
    { label: t('chatNav'), state: AppState.CHAT, icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 5a2 2 0 012-2h12a2 2 0 012 2v6a2 2 0 01-2 2H6.414a1 1 0 00-.707.293L4 15.586V5z" /><path d="M5 7a1 1 0 00-2 0v7.586l1.293-1.293A1 1 0 015 12.586V7z" /></svg> },
    { label: t('resourcesNav'), state: AppState.RESOURCES, icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" /></svg> },
  ];

  const handleNavigate = (state: AppState) => {
    onNavigate(state);
    setIsMobileMenuOpen(false);
  };

  const handleLogoutClick = () => {
    onLogout();
    setIsMobileMenuOpen(false);
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      (deferredPrompt as any).prompt();
      const { outcome } = await (deferredPrompt as any).userChoice;
      console.log(`User response to the install prompt: ${outcome}`);
      if (outcome === 'accepted') {
        console.log('User accepted the PWA install prompt');
      } else {
        console.log('User dismissed the PWA install prompt');
      }
      clearDeferredPrompt(); // Clear the prompt after user interaction
      setIsMobileMenuOpen(false); // Close mobile menu after interaction
    }
  };

  const updateIndicator = (element: HTMLElement | null) => {
    if (element) {
      setIndicatorStyle({
        opacity: 1,
        left: element.offsetLeft,
        width: element.offsetWidth,
        height: element.offsetHeight,
      });
    } else {
      setIndicatorStyle({ ...indicatorStyle, opacity: 0 });
    }
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    updateIndicator(e.currentTarget);
  };

  const handleMouseLeave = () => {
    const activeTab = navRef.current?.querySelector(`[data-state="${currentTab}"]`) as HTMLElement;
    updateIndicator(activeTab);
  };

  useEffect(() => {
    const activeTab = navRef.current?.querySelector(`[data-state="${currentTab}"]`) as HTMLElement;
    updateIndicator(activeTab);
  }, [currentTab]);

  return (
    <>
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-6xl px-4 pointer-events-none">
        <div className="flex justify-end md:justify-center pointer-events-auto">
          <div
            ref={navRef}
            className="hidden md:flex items-center bg-primary/80 backdrop-blur-lg p-2 rounded-full border border-white/10 shadow-lg"
            onMouseLeave={handleMouseLeave}
          >
            <div
              className="absolute bg-card-background/80 rounded-full shadow-inner shadow-black/20 transition-all duration-300 ease-in-out"
              style={indicatorStyle}
            />

            <div
              className="flex items-center space-x-3 cursor-pointer group z-10 px-2"
              onClick={() => handleNavigate(AppState.IDLE)}
            >
              <div className="bg-gradient-to-br from-secondary to-accent p-2 rounded-full shadow-lg shadow-accent/20 group-hover:scale-105 group-hover:shadow-accent/30 transition-all duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-secondary to-accent tracking-tight hidden lg:block">
                {t('appTitle')}
              </span>
            </div>

            <div className="w-px h-6 bg-white/10 mx-2 lg:mx-4 z-10"></div>

            {navItems.map((item) => {
              const isActive = currentTab === item.state;
              return (
                <button
                  key={item.state}
                  data-state={item.state}
                  onClick={() => handleNavigate(item.state)}
                  onMouseEnter={handleMouseEnter}
                  className="relative flex items-center gap-2 px-3 lg:px-4 py-2 rounded-full text-sm font-medium transition-colors duration-300 z-10"
                >
                  <span className={isActive ? 'text-secondary' : 'text-text-muted'}>{item.icon}</span>
                  <span className={isActive ? 'text-text-white' : 'text-text-muted'}>{item.label}</span>
                </button>
              );
            })}

            <div className="w-px h-6 bg-white/10 mx-2 lg:mx-4 z-10"></div>
            
            <div className="relative z-10">
              <button
                onClick={() => setIsLanguageMenuOpen(!isLanguageMenuOpen)}
                className="flex items-center gap-2 px-3 lg:px-4 py-2 rounded-full text-sm font-medium transition-colors text-text-muted hover:text-text-white"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m4 1h6m-6 2h6m-6 2h6M3 21h18M3 17h18M3 13h18M3 9h18" />
                </svg>
                <span>{supportedLanguages.find(lang => lang.code === currentLanguage)?.name}</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {isLanguageMenuOpen && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-primary rounded-lg shadow-lg border border-white/10 overflow-hidden">
                  {supportedLanguages.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setCurrentLanguage(lang.code);
                        setIsLanguageMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-text-muted hover:bg-card-background"
                    >
                      {lang.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {deferredPrompt && ( // PWA Install Button for Desktop
              <button
                onClick={handleInstallClick}
                className="relative px-3 lg:px-4 py-2 rounded-full text-sm font-medium transition-colors text-secondary hover:text-accent hover:bg-secondary/20 z-10 ml-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline-block mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                {t('installAppButton')}
              </button>
            )}

            <button
              onClick={handleLogoutClick}
              className="relative px-3 lg:px-4 py-2 rounded-full text-sm font-medium transition-colors text-text-muted hover:text-red-400 hover:bg-red-900/30 z-10"
            >
              {t('logoutButton')}
            </button>
            <button
              onClick={() => handleNavigate(AppState.CAPTURING)}
              className="relative ml-2 bg-gradient-to-br from-secondary to-accent text-primary px-4 lg:px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 shadow-lg shadow-accent/20 hover:shadow-2xl hover:shadow-accent/30 hover:-translate-y-0.5 active:translate-y-0 z-10 whitespace-nowrap"
            >
              {t('newScanButton')}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Hamburger Button */}
      <div className="md:hidden fixed top-4 right-4 z-50">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-3 bg-primary/80 backdrop-blur-lg text-text-white rounded-full transition-colors focus:outline-none shadow-lg border border-white/10"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Mobile Slide-in Drawer */}
      <div
        className={`fixed inset-0 z-[60] md:hidden transition-opacity duration-300 ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>

        {/* Drawer Panel */}
        <div
          className={`absolute top-0 right-0 h-full w-[85%] max-w-sm bg-card-background/95 backdrop-blur-xl border-l border-white/10 shadow-2xl transform transition-transform duration-300 ease-out ${
            isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex flex-col h-full p-6">
            {/* Drawer Header */}
            <div className="flex justify-between items-center mb-8">
              <span className="text-xl font-bold text-text-white">{t('menu')}</span>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 text-text-muted hover:text-text-white hover:bg-primary rounded-lg transition-colors"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Navigation Links */}
            <div className="flex-1 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.state}
                  onClick={() => handleNavigate(item.state)}
                  className={`w-full flex items-center gap-4 text-left px-4 py-3 rounded-xl text-lg font-medium transition-colors ${
                    currentTab === item.state 
                      ? 'bg-secondary/20 text-secondary border border-secondary/20' 
                      : 'text-text-muted hover:text-text-white hover:bg-primary'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}

              {deferredPrompt && ( // PWA Install Button for Mobile
                <button
                  onClick={handleInstallClick}
                  className="w-full flex items-center gap-4 text-left px-4 py-3 rounded-xl text-lg font-medium transition-colors text-secondary hover:text-accent hover:bg-secondary/20"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {t('installAppButton')}
                </button>
              )}
            </div>

            {/* Footer Actions */}
            <div className="mt-auto space-y-4 pt-6 border-t border-white/10">
              <button
                onClick={() => handleNavigate(AppState.CAPTURING)}
                className="w-full bg-gradient-to-br from-secondary to-accent text-primary px-6 py-4 rounded-xl text-lg font-semibold transition-all duration-300 shadow-lg shadow-accent/20 hover:shadow-2xl hover:shadow-accent/30 active:scale-95 flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {t('newScanButton')}
              </button>
              <button
                onClick={handleLogoutClick}
                className="w-full text-center px-4 py-3 rounded-xl text-lg font-medium transition-colors text-text-muted hover:text-red-400 hover:bg-red-900/20"
              >
                {t('logoutButton')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
