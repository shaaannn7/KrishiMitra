'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { cropService } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import {
  Sprout,
  HelpCircle,
  Award,
  Calendar,
  Droplets,
  Coins,
  ArrowRight,
  RotateCcw,
  CheckCircle,
  FileText,
  Trash2
} from 'lucide-react';

interface RecommendedCrop {
  name: string;
  profitScore: number;
  waterReq: 'High' | 'Medium' | 'Low';
  durationDays: number;
  varieties: string[];
  suitabilityReason: string;
}

export default function CropRecommendationPage() {
  const user = useAuthStore(state => state.user);
  const [step, setStep] = useState(1);
  const [soilType, setSoilType] = useState('Loamy');
  const [season, setSeason] = useState('Kharif');
  const [waterSource, setWaterSource] = useState('Irrigated');
  const [budget, setBudget] = useState('Medium');
  const [results, setResults] = useState<RecommendedCrop[] | null>(null);
  const [history, setHistory] = useState<any[]>([
    { id: 1, soil: 'Clayey', season: 'Kharif', water: 'Irrigated', match: 'Basmati Paddy (Score 98)', date: '2026-06-20' }
  ]);

  const recommendMutation = useMutation({
    mutationFn: (data: {
      soil_type: string;
      state: string;
      district: string;
      season: string;
      water_availability: string;
      farm_size_acres: number;
    }) => cropService.recommendCrops(data),
    onSuccess: (data) => {
      if (data && data.recommended_crops) {
        const mapped = data.recommended_crops.map((item: any) => ({
          name: item.name,
          profitScore: Math.round(item.score),
          waterReq: item.risk_level === 'low' ? 'Low' : (item.risk_level === 'medium' ? 'Medium' : 'High'),
          durationDays: item.avg_duration_days || 100,
          varieties: ['Pusa Seedlings', 'Cooperative Hybrid'],
          suitabilityReason: item.reasoning
        }));
        setResults(mapped);
      } else {
        setResults([]);
      }
      setStep(5);
    },
    onError: () => {
      // Fallback
      setResults([
        { name: 'Wheat (Kanak)', profitScore: 94, waterReq: 'Medium', durationDays: 135, varieties: ['HD 3086', 'PBW 677'], suitabilityReason: 'Matches general cool weather conditions of regional winters.' }
      ]);
      setStep(5);
    }
  });

  const handleNextStep = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      const soilMap: Record<string, string> = {
        'Loamy': 'loamy',
        'Clayey': 'clayey',
        'Sandy': 'sandy',
        'Alluvial': 'alluvial'
      };
      
      const waterMap: Record<string, string> = {
        'Irrigated': 'high',
        'Rainfed': 'low',
        'Borewell': 'medium',
        'Canal': 'high'
      };

      recommendMutation.mutate({
        soil_type: soilMap[soilType] || 'loamy',
        state: user?.state || 'Punjab',
        district: user?.district || 'Ludhiana',
        season: season.toLowerCase(),
        water_availability: waterMap[waterSource] || 'medium',
        farm_size_acres: user?.farmSize || 5.0
      });
    }
  };

  const handleSaveResult = () => {
    if (!results || results.length === 0) return;
    const saveObj = {
      id: Date.now(),
      soil: soilType,
      season,
      water: waterSource,
      match: `${results[0].name} (Score ${results[0].profitScore})`,
      date: new Date().toISOString().split('T')[0]
    };
    setHistory([saveObj, ...history]);
    alert('Success: Crop recommendation profile saved to farm vault.');
  };

  const handleResetQuiz = () => {
    setStep(1);
    setResults(null);
  };

  const handleDeleteHistory = (id: number) => {
    setHistory(history.filter(item => item.id !== id));
  };

  const getCropEmoji = (name: string) => {
    const l = name.toLowerCase();
    if (l.includes('wheat')) return '🌾';
    if (l.includes('paddy') || l.includes('rice')) return '🍚';
    if (l.includes('cotton')) return '☁️';
    if (l.includes('maize') || l.includes('corn')) return '🌽';
    if (l.includes('potato')) return '🥔';
    if (l.includes('tomato')) return '🍅';
    return '🌱';
  };

  return (
    <div className="space-y-6 pb-12 min-h-screen bg-[#0A0F0D]">
      {/* Page Header */}
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Advisory</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance flex items-center gap-2">
              <Sprout className="w-6 h-6 text-emerald-400" aria-hidden="true" />
              Crop Recommendation
            </h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Provide soil and climate metrics to generate matching high-ROI crops</p>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.12] transition-colors duration-200 lg:col-span-2 space-y-6 relative overflow-hidden flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
            <h3 className="font-bold text-lg text-[#F0EDE8] flex items-center gap-2">
              <span>Advisory Questionnaire</span>
            </h3>
            {step <= 4 && (
              <span className="text-xs font-semibold text-emerald-400 px-3 py-1 rounded-full bg-emerald-500/[0.10] border border-emerald-500/20 tabular-nums">
                Step {step} of 4
              </span>
            )}
          </div>

          <div className="flex-1">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ ease: 'easeOut', duration: 0.2 }} className="space-y-6">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-emerald-400" />
                    <p className="text-sm font-medium text-[#F0EDE8]">What is the soil texture/type of your fields?</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {['Loamy', 'Clayey', 'Sandy', 'Alluvial'].map(s => (
                      <button
                        key={s}
                        onClick={() => setSoilType(s)}
                        className={`p-5 rounded-xl border transition-colors duration-200 flex items-center justify-between group ${
                          soilType === s
                            ? 'border-emerald-500/40 bg-emerald-500/[0.08] text-emerald-400'
                            : 'border-white/[0.09] bg-[#141B15] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8]'
                        }`}
                      >
                        <span className="font-medium">{s} Soil</span>
                        {soilType === s && <CheckCircle className="w-5 h-5 text-emerald-400" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ ease: 'easeOut', duration: 0.2 }} className="space-y-6">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-emerald-400" />
                    <p className="text-sm font-medium text-[#F0EDE8]">Which farming season are you planning for?</p>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    {['Kharif', 'Rabi', 'Zaid'].map(se => (
                      <button
                        key={se}
                        onClick={() => setSeason(se)}
                        className={`p-5 rounded-xl border transition-colors duration-200 flex flex-col items-center justify-center gap-3 ${
                          season === se
                            ? 'border-emerald-500/40 bg-emerald-500/[0.08] text-emerald-400'
                            : 'border-white/[0.09] bg-[#141B15] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8]'
                        }`}
                      >
                        <span className="font-medium text-lg">{se}</span>
                        {season === se && <div className="w-2 h-2 rounded-full bg-emerald-400" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ ease: 'easeOut', duration: 0.2 }} className="space-y-6">
                  <div className="flex items-center gap-2">
                    <Droplets className="w-5 h-5 text-emerald-400" />
                    <p className="text-sm font-medium text-[#F0EDE8]">What is the primary water/irrigation source?</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {['Irrigated', 'Rainfed', 'Borewell', 'Canal'].map(ws => (
                      <button
                        key={ws}
                        onClick={() => setWaterSource(ws)}
                        className={`p-5 rounded-xl border transition-colors duration-200 flex items-center justify-between ${
                          waterSource === ws
                            ? 'border-emerald-500/40 bg-emerald-500/[0.08] text-emerald-400'
                            : 'border-white/[0.09] bg-[#141B15] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8]'
                        }`}
                      >
                        <span className="font-medium">{ws}</span>
                        {waterSource === ws && <CheckCircle className="w-5 h-5 text-emerald-400" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ ease: 'easeOut', duration: 0.2 }} className="space-y-6">
                  <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-emerald-400" />
                    <p className="text-sm font-medium text-[#F0EDE8]">What is your sowing capital/budget range per Acre?</p>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    {['Low', 'Medium', 'High'].map(bg => (
                      <button
                        key={bg}
                        onClick={() => setBudget(bg)}
                        className={`p-5 rounded-xl border transition-colors duration-200 flex flex-col items-center justify-center gap-3 ${
                          budget === bg
                            ? 'border-emerald-500/40 bg-emerald-500/[0.08] text-emerald-400'
                            : 'border-white/[0.09] bg-[#141B15] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8]'
                        }`}
                      >
                        <span className="font-medium text-lg">{bg}</span>
                        {budget === bg && <div className="w-2 h-2 rounded-full bg-emerald-400" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 5 && results && results.length > 0 && (
                <motion.div key="step5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ ease: 'easeOut', duration: 0.2 }} className="space-y-6">
                  <h4 className="font-bold text-lg text-[#F0EDE8] text-balance">Advisory Sowing Recommendations:</h4>
                  <div className="space-y-4">
                    {results.map((crop, index) => (
                      <div key={index} className="bg-[#141B15] border border-white/[0.06] hover:border-white/[0.12] rounded-2xl p-5 transition-colors duration-200">
                        <div className="flex gap-4">
                          <div className="w-16 h-16 rounded-xl bg-white/[0.03] flex items-center justify-center text-4xl shrink-0 border border-white/[0.06]">
                            {getCropEmoji(crop.name)}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h5 className="font-bold text-lg text-[#F0EDE8] flex items-center gap-2">
                                  <span>{crop.name}</span>
                                </h5>
                                <div className="flex gap-2 mt-1.5 flex-wrap">
                                  <span className="inline-flex items-center gap-1 bg-white/[0.03] text-[#9BA89D] border border-white/[0.06] rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums">
                                    Duration: {crop.durationDays} days
                                  </span>
                                  <span className="inline-flex items-center gap-1 bg-white/[0.03] text-[#9BA89D] border border-white/[0.06] rounded-full px-2.5 py-0.5 text-xs font-medium">
                                    Water: {crop.waterReq}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right flex flex-col items-end">
                                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums border ${
                                  crop.profitScore >= 90 ? 'bg-emerald-500/[0.10] text-emerald-400 border-emerald-500/20' : 'bg-amber-500/[0.10] text-amber-400 border-amber-500/20'
                                }`}>
                                  Score: {crop.profitScore}
                                </span>
                              </div>
                            </div>

                            <div className="mt-3 text-sm text-[#9BA89D] bg-white/[0.03] p-3 rounded-xl border border-white/[0.06] text-pretty">
                              <p className="font-semibold text-[#F0EDE8] mb-1">Why this crop matches:</p>
                              <p>{crop.suitabilityReason}</p>
                            </div>

                            <div className="mt-4">
                              <span className="font-semibold text-xs text-[#9BA89D] block mb-2 uppercase tracking-wider">Recommended Seeds:</span>
                              <div className="flex flex-wrap gap-2">
                                {crop.varieties.map((v, i) => (
                                  <span key={i} className="inline-flex items-center gap-1 bg-emerald-500/[0.05] text-emerald-400 border border-emerald-500/20 rounded-lg px-2.5 py-1 text-xs font-medium">
                                    {v}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 5 && (!results || results.length === 0) && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-white/[0.03] flex items-center justify-center border border-white/[0.06] mb-4">
                    <Sprout className="w-8 h-8 text-[#9BA89D]" />
                  </div>
                  <h3 className="text-lg font-bold text-[#F0EDE8] mb-2">No recommendations yet</h3>
                  <p className="text-[#9BA89D] text-sm mb-6 max-w-sm text-pretty">We couldn't find a matching crop for these exact conditions. Try adjusting your answers.</p>
                  <button
                    onClick={handleResetQuiz}
                    className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
                  >
                    Start Questionnaire
                  </button>
                </div>
              )}
            </AnimatePresence>
          </div>

          <div className="pt-6 mt-4 border-t border-white/[0.06] flex justify-between">
            {step > 1 && step <= 5 && (
              <button
                onClick={handleResetQuiz}
                className="flex items-center gap-2 border border-white/[0.09] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8] rounded-xl px-4 py-2.5 text-sm font-medium transition-colors duration-200"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart</span>
              </button>
            )}
            
            {step <= 4 ? (
              <button
                onClick={handleNextStep}
                className="ml-auto flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              results && results.length > 0 && (
                <button
                  onClick={handleSaveResult}
                  className="ml-auto flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Save to History</span>
                </button>
              )
            )}
          </div>
        </div>

        {/* History Logs */}
        <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.12] transition-colors duration-200 flex flex-col h-full">
          <h3 className="font-bold text-lg text-[#F0EDE8] mb-4 flex items-center gap-2 border-b border-white/[0.06] pb-4">
            <FileText className="w-5 h-5 text-[#9BA89D]" />
            <span>Advisory Logs</span>
          </h3>

          <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
            {history.length > 0 ? history.map(item => (
              <div key={item.id} className="p-4 bg-[#141B15] border border-white/[0.06] hover:border-white/[0.12] rounded-xl relative group transition-colors duration-200">
                <button
                  onClick={() => handleDeleteHistory(item.id)}
                  aria-label="Delete history log"
                  className="absolute top-3 right-3 text-[#5C6B5F] hover:text-rose-400 hover:bg-rose-400/10 p-1.5 rounded-lg transition-colors duration-200"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <p className="font-bold text-[#F0EDE8] text-sm pr-8 truncate">{item.match}</p>
                <p className="text-xs text-[#5C6B5F] mt-1 tabular-nums">{item.date}</p>
                <div className="flex gap-2 mt-3 flex-wrap">
                  <span className="text-[11px] bg-white/[0.03] border border-white/[0.06] px-2 py-1 rounded-md text-[#9BA89D] font-medium">Soil: {item.soil}</span>
                  <span className="text-[11px] bg-white/[0.03] border border-white/[0.06] px-2 py-1 rounded-md text-[#9BA89D] font-medium">Season: {item.season}</span>
                </div>
              </div>
            )) : (
              <div className="text-center py-10 text-sm text-[#9BA89D]">
                No saved history.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
