
import React, { useState, useEffect } from 'react';
import { HistoryItem, AppState, HistoryAnalysisResult } from '../types';
import { analyzeHistory } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface DashboardProps {
  history: HistoryItem[];
  onNavigate: (state: AppState) => void;
  onSelectHistory: (item: HistoryItem) => void;
  username: string | null;
}

const Dashboard: React.FC<DashboardProps> = ({ history, onNavigate, onSelectHistory, username }) => {
  const { t, currentLanguage } = useLanguage();
  const [historyAnalysis, setHistoryAnalysis] = useState<HistoryAnalysisResult | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  useEffect(() => {
    const getHistoryAnalysis = async () => {
      if (history.length > 0) {
        setLoadingAnalysis(true);
        setAnalysisError(null);
        try {
          const result = await analyzeHistory(history, currentLanguage);
          setHistoryAnalysis(result);
        } catch (err: any) {
          console.error("Error analyzing history:", err);
          setAnalysisError(t("failedToGetAIInsights"));
        } finally {
          setLoadingAnalysis(false);
        }
      } else {
        setHistoryAnalysis(null);
      }
    };

    getHistoryAnalysis();
  }, [history, currentLanguage, t]);

  const stats = {
    totalScans: history.length,
    healthyCount: history.filter(h => h.result.healthStatus === 'Healthy').length,
    diseaseCount: history.filter(h => h.result.healthStatus === 'Diseased').length,
  };

  const recentScans = history.slice(0, 3);
  
  const nextBestStep = historyAnalysis?.predictedActions?.[0] || t("reviewRecentScans");

  return (
    <div className="min-h-screen flex flex-col w-full">
      <div className="max-w-6xl mx-auto px-4 py-8 w-full flex-grow">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-text-white mb-2">
            {t('welcomeBack')}, {username || t('farmer')}
          </h1>
          <p className="text-base sm:text-lg text-text-muted">
            {t('farmIntelligenceReport')}
          </p>
        </div>

        <div className="bg-gradient-to-r from-primary to-card-background rounded-3xl p-6 sm:p-8 mb-10 border border-secondary/20 shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-secondary text-primary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider animate-pulse">{t('priorityAction')}</span>
              <span className="text-secondary text-sm">{t('basedOnRecentAnalysis')}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-text-white mb-4 leading-tight">
              {nextBestStep}
            </h2>
            <button onClick={() => onNavigate(AppState.CHAT)} className="bg-text-white text-primary px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl font-bold text-sm hover:bg-opacity-90 transition-colors shadow-lg">
              {t('askAIDetails')}
            </button>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-1/4 translate-y-1/4">
            <svg className="w-48 h-48 sm:w-64 sm:h-64 text-text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5zm0 9l2.5-1.25L12 8.5l-2.5 1.25L12 11zm0 2.5l-5-2.5-5 2.5L12 22l10-8.5-5-2.5-5 2.5z"/>
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-card-background p-5 sm:p-6 rounded-2xl shadow-sm border border-primary">
            <p className="text-sm font-medium text-text-muted mb-1">{t('totalScans')}</p>
            <p className="text-3xl sm:text-4xl font-bold text-text-white">{stats.totalScans}</p>
            <div className="mt-4 h-1 bg-primary rounded-full overflow-hidden">
              <div className="h-full bg-secondary" style={{ width: '100%' }}></div>
            </div>
          </div>
          <div className="bg-card-background p-5 sm:p-6 rounded-2xl shadow-sm border border-primary">
            <p className="text-sm font-medium text-text-muted mb-1">{t('healthyCrops')}</p>
            <p className="text-3xl sm:text-4xl font-bold text-secondary">{stats.healthyCount}</p>
            <div className="mt-4 h-1 bg-primary rounded-full overflow-hidden">
              <div className="h-full bg-secondary" style={{ width: `${(stats.healthyCount / stats.totalScans || 0) * 100}%` }}></div>
            </div>
          </div>
          <div className="bg-card-background p-5 sm:p-6 rounded-2xl shadow-sm border border-primary">
            <p className="text-sm font-medium text-text-muted mb-1">{t('riskLevel')}</p>
            <p className="text-3xl sm:text-4xl font-bold text-orange-400">{stats.diseaseCount > 0 ? t('moderate') : t('low')}</p>
            <div className="mt-4 h-1 bg-primary rounded-full overflow-hidden">
              <div className="h-full bg-orange-500" style={{ width: `${(stats.diseaseCount / stats.totalScans || 0) * 100}%` }}></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-text-white">{t('recentScans')}</h2>
              <button onClick={() => onNavigate(AppState.HISTORY)} className="text-secondary font-semibold text-sm hover:underline">{t('viewAll')}</button>
            </div>

            <div className="space-y-4">
              {recentScans.length > 0 ? (
                recentScans.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectHistory(item)}
                    className="bg-card-background p-3 sm:p-4 rounded-2xl border border-primary flex items-center space-x-3 sm:space-x-4 cursor-pointer hover:shadow-md hover:shadow-secondary/10 hover:border-secondary/20 transition-all"
                  >
                    <img src={`data:image/jpeg;base64,${item.image}`} className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover" alt={item.result.cropName} />
                    <div className="flex-1">
                      <h3 className="font-bold text-text-white text-base sm:text-lg">{item.result.cropName}</h3>
                      <p className="text-xs text-text-muted">{new Date(item.timestamp).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs font-bold ${
                      item.result.healthStatus === 'Healthy' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
                    }`}>
                      {t(item.result.healthStatus.toLowerCase())}
                    </span>
                  </div>
                ))
              ) : (
                <div className="bg-primary/20 rounded-2xl p-8 sm:p-12 text-center border-2 border-dashed border-primary/30">
                  <p className="text-secondary font-medium text-base sm:text-lg">{t('noScansYet')}</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-text-white mb-6">{t('aiInsights')}</h2>
            {loadingAnalysis && (
              <div className="bg-card-background p-6 rounded-2xl shadow-sm border border-primary animate-pulse">
                <p className="text-text-muted">{t('generatingAIInsights')}</p>
              </div>
            )}
            {analysisError && (
              <div className="bg-red-900/20 p-6 rounded-2xl shadow-sm border border-red-800 text-red-400">
                <p>{analysisError}</p>
              </div>
            )}
            {historyAnalysis && (
              <div className="space-y-6">
                <div className="bg-card-background p-5 sm:p-6 rounded-2xl border border-primary">
                  <h3 className="font-bold text-text-white mb-4 text-lg sm:text-xl">{t('identifiedPatterns')}</h3>
                  <ul className="space-y-2">
                    {historyAnalysis.identifiedPatterns.map((pattern, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5"></div>
                        <p className="text-sm text-text-muted">{pattern}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-card-background p-5 sm:p-6 rounded-2xl border border-primary">
                  <h3 className="font-bold text-text-white mb-4 text-lg sm:text-xl">{t('recommendations')}</h3>
                  <ul className="space-y-2">
                    {historyAnalysis.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5"></div>
                        <p className="text-sm text-text-muted">{rec}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
