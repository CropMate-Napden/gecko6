
import React from 'react';
import { HistoryItem } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface HistoryProps {
  history: HistoryItem[];
  onSelectItem: (item: HistoryItem) => void;
}

const History: React.FC<HistoryProps> = ({ history, onSelectItem }) => {
  const { t } = useLanguage();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 w-full">
      <div className="mb-8 sm:mb-10 flex justify-between items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-white mb-2">{t('diagnosticHistory')}</h1>
          <p className="text-sm sm:text-base text-text-muted">{t('pastPromptsAndResults')}</p>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-16 sm:py-20 bg-card-background rounded-3xl border border-primary">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 sm:h-10 sm:w-10 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-text-muted font-medium text-sm sm:text-base">{t('noDiagnosticHistory')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {history.map((item) => (
            <div 
              key={item.id}
              onClick={() => onSelectItem(item)}
              className="bg-card-background rounded-2xl overflow-hidden shadow-sm border border-primary hover:shadow-xl hover:shadow-secondary/10 hover:border-secondary/20 transition-all group cursor-pointer"
            >
              <div className="relative h-40 sm:h-48">
                <img 
                  src={`data:image/jpeg;base64,${item.image}`} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  alt={item.result.cropName} 
                />
                <div className={`absolute top-3 right-3 sm:top-4 sm:right-4 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs font-bold shadow-sm ${
                  item.result.healthStatus === 'Healthy' ? 'bg-green-900/80 text-green-100 backdrop-blur-sm' : 'bg-red-900/80 text-red-100 backdrop-blur-sm'
                }`}>
                  {t(item.result.healthStatus.toLowerCase())}
                </div>
              </div>
              <div className="p-4 sm:p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-text-white text-base sm:text-lg">{item.result.cropName}</h3>
                  <span className="text-xs text-text-muted">{new Date(item.timestamp).toLocaleDateString()}</span>
                </div>
                <p className="text-xs sm:text-sm text-text-muted line-clamp-2">
                  {item.result.healthStatus === 'Diseased' ? item.result.diseaseName : t('noDiseaseDetected')}
                </p>
                <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-primary flex items-center justify-between text-secondary text-xs sm:text-sm font-bold">
                  {t('viewFullReport')}
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 sm:h-4 sm:w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
