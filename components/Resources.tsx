
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const Resources: React.FC = () => {
  const { t } = useLanguage();

  const resources = [
    {
      titleKey: "faoPlantHealthTitle",
      descKey: "faoPlantHealthDesc",
      link: "https://www.fao.org/plant-health-challenge/en/",
      icon: "🌐"
    },
    {
      titleKey: "plantVillageTitle",
      descKey: "plantVillageDesc",
      link: "https://plantvillage.psu.edu/",
      icon: "🏠"
    },
    {
      titleKey: "cabiPlantwiseTitle",
      descKey: "cabiPlantwiseDesc",
      link: "https://www.plantwise.org/KnowledgeBank",
      icon: "📚"
    },
    {
      titleKey: "cornellPlantPathologyTitle",
      descKey: "cornellPlantPathologyDesc",
      link: "https://plantpath.cornell.edu/",
      icon: "🎓"
    },
    {
      titleKey: "usdaAphisTitle",
      descKey: "usdaAphisDesc",
      link: "https://www.aphis.usda.gov/",
      icon: "🛡️"
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 w-full">
      <h1 className="text-2xl sm:text-3xl font-bold text-text-white mb-2">{t('agriculturalResources')}</h1>
      <p className="text-sm sm:text-base text-text-muted mb-8 sm:mb-10">{t('trustedSourcesDescription')}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {resources.map((res, i) => (
          <a 
            key={i} 
            href={res.link} 
            target="_blank" 
            rel="noopener noreferrer"
            className="block p-5 sm:p-6 bg-card-background rounded-3xl border border-primary shadow-sm hover:shadow-xl hover:shadow-secondary/10 hover:border-secondary/20 hover:-translate-y-1 transition-all group"
          >
            <div className="text-3xl sm:text-4xl mb-3 sm:mb-4 group-hover:scale-110 transition-transform inline-block">{res.icon}</div>
            <h3 className="text-lg sm:text-xl font-bold text-text-white mb-2">{t(res.titleKey)}</h3>
            <p className="text-text-muted text-xs sm:text-sm leading-relaxed mb-3 sm:mb-4">{t(res.descKey)}</p>
            <div className="flex items-center text-secondary font-bold text-xs sm:text-sm">
              {t('visitSite')}
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 sm:h-4 sm:w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </div>
          </a>
        ))}
      </div>

      <div className="mt-8 sm:mt-12 bg-primary/30 rounded-3xl p-6 sm:p-8 border border-secondary/20">
        <h3 className="text-lg sm:text-xl font-bold text-secondary mb-3 sm:mb-4">{t('farmerSupportNetworksTitle')}</h3>
        <p className="text-secondary/80 text-xs sm:text-sm mb-5 sm:mb-6">
          {t('farmerSupportNetworksDesc')}
        </p>
        <button onClick={() => window.location.href='https://www.google.com/maps/search/agricultural+extension+office/'} className="w-full sm:w-auto bg-secondary text-primary px-5 py-3 rounded-xl font-bold text-sm shadow-lg shadow-secondary/20 hover:bg-opacity-90 transition-colors">
          {t('findLocalExtensionOfficeButton')}
        </button>
      </div>
    </div>
  );
};

export default Resources;
