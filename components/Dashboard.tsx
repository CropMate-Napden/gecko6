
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
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            {t('welcomeBack')}, {username || t('farmer')}
          </h1>
          <p className="text-base sm:text-lg text-gray-400">
            {t('farmIntelligenceReport')}
          </p>
        </div>

        <div className="bg-gradient-to-r from-emerald-900 to-teal-900 rounded-3xl p-6 sm:p-8 mb-10 border border-emerald-700 shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider animate-pulse">{t('priorityAction')}</span>
              <span className="text-emerald-200 text-sm">{t('basedOnRecentAnalysis')}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 leading-tight">
              {nextBestStep}
            </h2>
            <button onClick={() => onNavigate(AppState.CHAT)} className="bg-white text-emerald-900 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl font-bold text-sm hover:bg-emerald-50 transition-colors shadow-lg">
              {t('askAIDetails')}
            </button>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-1/4 translate-y-1/4">
            <svg className="w-48 h-48 sm:w-64 sm:h-64 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5zm0 9l2.5-1.25L12 8.5l-2.5 1.25L12 11zm0 2.5l-5-2.5-5 2.5L12 22l10-8.5-5-2.5-5 2.5z"/>
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gray-800 p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-700">
            <p className="text-sm font-medium text-gray-400 mb-1">{t('totalScans')}</p>
            <p className="text-3xl sm:text-4xl font-bold text-white">{stats.totalScans}</p>
            <div className="mt-4 h-1 bg-emerald-900/30 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: '100%' }}></div>
            </div>
          </div>
          <div className="bg-gray-800 p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-700">
            <p className="text-sm font-medium text-gray-400 mb-1">{t('healthyCrops')}</p>
            <p className="text-3xl sm:text-4xl font-bold text-emerald-400">{stats.healthyCount}</p>
            <div className="mt-4 h-1 bg-emerald-900/30 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${(stats.healthyCount / stats.totalScans || 0) * 100}%` }}></div>
            </div>
          </div>
          <div className="bg-gray-800 p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-700">
            <p className="text-sm font-medium text-gray-400 mb-1">{t('riskLevel')}</p>
            <p className="text-3xl sm:text-4xl font-bold text-orange-400">{stats.diseaseCount > 0 ? t('moderate') : t('low')}</p>
            <div className="mt-4 h-1 bg-orange-900/30 rounded-full overflow-hidden">
              <div className="h-full bg-orange-500" style={{ width: `${(stats.diseaseCount / stats.totalScans || 0) * 100}%` }}></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-white">{t('recentScans')}</h2>
              <button onClick={() => onNavigate(AppState.HISTORY)} className="text-emerald-400 font-semibold text-sm hover:underline">{t('viewAll')}</button>
            </div>

            <div className="space-y-4">
              {recentScans.length > 0 ? (
                recentScans.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectHistory(item)}
                    className="bg-gray-800 p-3 sm:p-4 rounded-2xl border border-gray-700 flex items-center space-x-3 sm:space-x-4 cursor-pointer hover:shadow-md hover:shadow-emerald-900/20 hover:border-emerald-800 transition-all"
                  >
                    <img src={`data:image/jpeg;base64,${item.image}`} className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover" alt={item.result.cropName} />
                    <div className="flex-1">
                      <h3 className="font-bold text-white text-base sm:text-lg">{item.result.cropName}</h3>
                      <p className="text-xs text-gray-400">{new Date(item.timestamp).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-xs font-bold ${
                      item.result.healthStatus === 'Healthy' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
                    }`}>
                      {t(item.result.healthStatus.toLowerCase())}
                    </span>
                  </div>
                ))
              ) : (
                <div className="bg-emerald-900/10 rounded-2xl p-8 sm:p-12 text-center border-2 border-dashed border-emerald-900/30">
                  <p className="text-emerald-400 font-medium text-base sm:text-lg">{t('noScansYet')}</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-6">{t('aiInsights')}</h2>
            {loadingAnalysis && (
              <div className="bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-700 animate-pulse">
                <p className="text-gray-400">{t('generatingAIInsights')}</p>
              </div>
            )}
            {analysisError && (
              <div className="bg-red-900/20 p-6 rounded-2xl shadow-sm border border-red-800 text-red-400">
                <p>{analysisError}</p>
              </div>
            )}
            {historyAnalysis && (
              <div className="space-y-6">
                <div className="bg-gray-800 p-5 sm:p-6 rounded-2xl border border-gray-700">
                  <h3 className="font-bold text-white mb-4 text-lg sm:text-xl">{t('identifiedPatterns')}</h3>
                  <ul className="space-y-2">
                    {historyAnalysis.identifiedPatterns.map((pattern, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5"></div>
                        <p className="text-sm text-gray-300">{pattern}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-gray-800 p-5 sm:p-6 rounded-2xl border border-gray-700">
                  <h3 className="font-bold text-white mb-4 text-lg sm:text-xl">{t('recommendations')}</h3>
                  <ul className="space-y-2">
                    {historyAnalysis.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5"></div>
                        <p className="text-sm text-gray-300">{rec}</p>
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
