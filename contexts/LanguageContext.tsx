
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { Language } from '../App'; // Assuming Language type is exported from App.tsx

// Define the shape of our translation object
interface Translations {
  [key: string]: string;
}

// Define the shape of the LanguageContext
interface LanguageContextType {
  currentLanguage: string;
  setCurrentLanguage: (langCode: string) => void;
  t: (key: string) => string;
  supportedLanguages: Language[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
  supportedLanguages: Language[];
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children, supportedLanguages }) => {
  const [currentLanguage, setCurrentLanguage] = useState<string>(() => {
    // Initialize language from localStorage or default to 'en'
    return localStorage.getItem('selectedLanguage') || 'en';
  });
  const [translations, setTranslations] = useState<Translations>({});

  useEffect(() => {
    // Load translations for the current language
    const loadTranslations = async () => {
      try {
        const localeFile = await import(`../locales/${currentLanguage}.json`);
        setTranslations(localeFile.default);
      } catch (error) {
        console.error(`Failed to load translations for ${currentLanguage}:`, error);
        // Fallback to English if translation file is not found
        const enLocaleFile = await import(`../locales/en.json`);
        setTranslations(enLocaleFile.default);
        setCurrentLanguage('en'); // Also update the state to 'en'
      }
    };
    loadTranslations();
    localStorage.setItem('selectedLanguage', currentLanguage);
  }, [currentLanguage]);

  const t = (key: string): string => {
    return translations[key] || key; // Return key if translation not found
  };

  return (
    <LanguageContext.Provider value={{ currentLanguage, setCurrentLanguage, t, supportedLanguages }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
