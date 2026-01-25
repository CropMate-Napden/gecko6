
import React from 'react';
import { AnalysisResult } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface AnalysisViewProps {
  result: AnalysisResult;
  image: string;
  onReset: () => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ result, image, onReset }) => {
  const { t } = useLanguage();
  const isHealthy = result.healthStatus === 'Healthy';

  return (
    <div className="max-w-5xl mx-auto px-4 pb-20 pt-4 sm:pt-6 w-full">
      <div className="mb-8 flex flex-col lg:flex-row gap-6 sm:gap-8">
        {/* Left Column: Image & Actions */}
        <div className="w-full lg:w-1/3">
          <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-primary aspect-square bg-card-background relative group">
            <img 
              src={`data:image/jpeg;base64,${image}`} 
              alt="Analyzed crop" 
              className="w-full h-full object-cover"
            />
            {/* AR Overlay Simulation */}
            {!isHealthy && (
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="border-2 border-red-500 rounded-lg p-2 bg-black/50 backdrop-blur-sm">
                  <p className="text-red-400 text-xs font-bold uppercase">{t('issueDetected')}</p>
                </div>
              </div>
            )}
          </div>
          <button 
            onClick={onReset}
            className="mt-4 sm:mt-6 w-full py-3 sm:py-4 border-2 border-secondary text-secondary font-bold rounded-2xl hover:bg-secondary/20 transition-all active:scale-95 text-sm sm:text-base"
          >
            {t('scanNewPlantButton')}
          </button>
        </div>

        {/* Right Column: Detailed Analysis */}
        <div className="flex-1">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4 sm:mb-6 gap-3 sm:gap-0">
            <div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-text-white mb-1">{result.cropName}</h2>
              <div className="flex items-center space-x-2 text-text-muted">
                <span className="material-symbols-outlined text-secondary text-base">check_circle</span>
                <span className="text-xs sm:text-sm font-medium">{t('aiConfidence')}: {(result.confidence * 100).toFixed(1)}%</span>
              </div>
            </div>
            <span className={`self-start px-4 py-1.5 sm:px-5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider shadow-lg ${
              isHealthy ? 'bg-green-900 text-green-400 border border-green-700' : 'bg-red-900 text-red-400 border border-red-700'
            }`}>
              {t(result.healthStatus.toLowerCase())}
            </span>
          </div>

          {/* Next Best Step (Priority Action) */}
          {result.nextBestStep && (
            <div className="bg-gradient-to-r from-primary/50 to-card-background/50 border border-secondary/50 p-4 sm:p-5 rounded-2xl mb-6 shadow-lg">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                <h3 className="text-secondary text-xs font-bold uppercase tracking-widest">{t('priorityAction')}</h3>
              </div>
              <p className="text-text-white font-bold text-base sm:text-lg">{result.nextBestStep}</p>
            </div>
          )}

          {/* Diagnosis & Evidence */}
          {!isHealthy && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 sm:mb-8">
              <div className="bg-card-background p-4 sm:p-5 rounded-2xl border border-primary">
                <h3 className="text-text-muted text-xs font-bold uppercase mb-2">{t('diagnosis')}</h3>
                <p className="text-text-white font-bold text-base sm:text-lg mb-1">{result.diseaseName}</p>
                <p className="text-text-muted text-xs sm:text-sm">{result.cause}</p>
              </div>
              <div className="bg-card-background p-4 sm:p-5 rounded-2xl border border-primary">
                <h3 className="text-text-muted text-xs font-bold uppercase mb-2">{t('visualEvidence')}</h3>
                <p className="text-text-muted text-xs sm:text-sm leading-relaxed italic">"{result.visualEvidence || t('symptomsDetected')}"</p>
              </div>
            </div>
          )}

          {/* Yield Impact */}
          {!isHealthy && result.yieldImpact && (
             <div className="bg-orange-900/20 border border-orange-800 p-4 sm:p-5 rounded-2xl mb-6 sm:mb-8 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-orange-900/50 flex items-center justify-center text-orange-500 font-bold text-xl shrink-0">!</div>
                <div>
                  <h3 className="text-orange-400 text-xs sm:text-sm font-bold uppercase">{t('yieldImpactPrediction')}</h3>
                  <p className="text-text-white font-medium text-sm sm:text-base">{result.yieldImpact}</p>
                </div>
             </div>
          )}

          {/* Treatment Options with Pricing */}
          {!isHealthy && result.treatmentOptions && (
            <div className="mb-6 sm:mb-8">
              <h3 className="text-lg sm:text-xl font-bold text-text-white mb-3 sm:mb-4">{t('treatmentOptions')}</h3>
              <div className="space-y-3">
                {result.treatmentOptions.map((option, i) => (
                  <div key={i} className="bg-card-background p-4 sm:p-5 rounded-2xl border border-primary flex flex-col sm:flex-row justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                          option.type === 'Organic' ? 'bg-green-900 text-green-400' : 
                          option.type === 'Chemical' ? 'bg-purple-900 text-purple-400' : 'bg-blue-900 text-blue-400'
                        }`}>{t(option.type.toLowerCase())}</span>
                        <h4 className="text-text-white font-bold text-sm sm:text-base">{option.name}</h4>
                      </div>
                      <p className="text-text-muted text-xs sm:text-sm">{option.instructions}</p>
                    </div>
                    {option.estimatedPrice && (
                      <div className="text-left sm:text-right min-w-[100px]">
                        <p className="text-xs text-text-muted uppercase font-bold">{t('estPrice')}</p>
                        <p className="text-secondary font-bold text-base sm:text-lg">{option.estimatedPrice}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {!isHealthy && result.symptoms && result.symptoms.length > 0 && (
            <div className="mt-6 sm:mt-8 bg-card-background rounded-2xl p-4 sm:p-6 border border-primary">
              <h4 className="font-bold text-text-white mb-3 text-sm sm:text-base">{t('detectedSymptoms')}</h4>
              <div className="flex flex-wrap gap-2">
                {result.symptoms.map((symptom, i) => (
                  <span key={i} className="bg-primary px-3 py-1 rounded-full border border-primary text-xs text-text-muted font-medium">
                    {symptom}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;
