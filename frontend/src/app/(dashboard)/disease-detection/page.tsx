'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Upload, Scan, Beaker, Leaf, ShoppingCart, MessageSquare, ChevronRight, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface ScanHistory {
  id: string;
  image: string;
  disease: string;
  date: string;
}

export default function DiseaseDetectionPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [history, setHistory] = useState<ScanHistory[]>([
    { id: '1', image: '/presets/wheat_leaf.jpg', disease: 'Healthy', date: '2 days ago' },
    { id: '2', image: '/presets/wheat_leaf.jpg', disease: 'Nitrogen Deficiency', date: '1 week ago' }
  ]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(URL.createObjectURL(file));
      setShowResult(false);
      setScanProgress(0);
    }
  };

  const triggerScan = () => {
    if (!selectedImage) return;
    setIsAnalyzing(true);
    setShowResult(false);
    setScanProgress(0);
    
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsAnalyzing(false);
          setShowResult(true);
          
          // Add to history
          setHistory(curr => [
            { id: Date.now().toString(), image: selectedImage, disease: 'Wheat Rust (Puccinia)', date: 'Just now' },
            ...curr
          ]);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  const clearImage = () => {
    setSelectedImage(null);
    setShowResult(false);
    setScanProgress(0);
  };

  return (
    <div className="min-h-screen bg-[#0A0F0D] text-[#F0EDE8] pb-24">
      {/* Page Header */}
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-4xl mx-auto flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Diagnosis</p>
            <div className="flex items-center gap-3">
              <div className="size-10 bg-[#0F1510] border border-white/[0.09] rounded-xl flex items-center justify-center">
                <Camera className="size-5 text-emerald-500" />
              </div>
              <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Crop Doctor</h1>
            </div>
            <p className="text-sm text-[#9BA89D] text-pretty mt-1">
              AI-powered leaf disease detection
            </p>
          </div>
        </div>
      </header>

      <main className="px-6 pt-8 max-w-4xl mx-auto space-y-8">
        
        {/* Upload Zone */}
        <div className="space-y-4">
          <div 
            className={cn(
              "relative bg-[#0F1510] rounded-2xl border-2 border-dashed overflow-hidden transition-colors duration-200",
              !selectedImage 
                ? "border-white/[0.12] hover:border-emerald-500/30 p-10 flex flex-col items-center justify-center text-center min-h-[300px]" 
                : "border-transparent p-2"
            )}
          >
            {!selectedImage ? (
              <>
                <Upload className="size-12 text-[#5C6B5F] mb-4" />
                <p className="text-sm font-medium text-[#9BA89D] mb-6 text-pretty">
                  Take photo or upload leaf image for analysis
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 bg-[#141B15] border border-white/[0.09] hover:border-white/[0.18] text-[#F0EDE8] rounded-xl px-5 py-2.5 text-sm font-medium transition-all duration-200"
                  >
                    <Camera className="size-4 text-[#9BA89D]" />
                    Take Photo
                  </button>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
                  >
                    <Upload className="size-4" />
                    Upload Image
                  </button>
                </div>
              </>
            ) : (
              <div className="relative w-full aspect-video md:aspect-[21/9] rounded-xl overflow-hidden bg-[#141B15]">
                <img src={selectedImage} alt="Leaf preview" className="w-full h-full object-cover" />
                
                <button 
                  onClick={clearImage}
                  disabled={isAnalyzing}
                  className="absolute top-3 right-3 size-8 bg-black/50 backdrop-blur-xl rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors duration-200 z-20"
                  aria-label="Clear image"
                >
                  <X className="size-4" />
                </button>

                {/* Scanning Animation */}
                {isAnalyzing && (
                  <>
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-10 flex items-center justify-center flex-col">
                      <div className="flex items-center gap-2 mb-4">
                        <Scan className="size-5 text-emerald-400 animate-pulse" />
                        <span className="text-emerald-400 font-semibold tracking-wide">
                          Analyzing{'.'.repeat((scanProgress / 20) % 4)}
                        </span>
                      </div>
                      <div className="w-64 h-2 bg-[#141B15] rounded-full overflow-hidden border border-white/[0.06]">
                        <motion.div 
                          className="h-full bg-emerald-500 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${scanProgress}%` }}
                          transition={{ duration: 0.1 }}
                        />
                      </div>
                    </div>
                    {/* Laser line */}
                    <motion.div
                      className="absolute left-0 right-0 h-1 bg-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,1)] z-20"
                      initial={{ top: '0%' }}
                      animate={{ top: '100%' }}
                      transition={{ 
                        duration: 1.5, 
                        repeat: Infinity, 
                        repeatType: 'reverse', 
                        ease: 'linear' 
                      }}
                    />
                  </>
                )}
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelect}
            />
          </div>

          {selectedImage && !isAnalyzing && !showResult && (
            <button
              onClick={triggerScan}
              className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl py-3.5 text-base font-semibold transition-colors duration-200 active:scale-[0.97]"
            >
              <Scan className="size-5" />
              Analyze with AI
            </button>
          )}
        </div>

        {/* Results Card */}
        <AnimatePresence>
          {showResult && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#F0EDE8] text-balance">Wheat Rust (Puccinia)</h2>
                  <p className="text-sm text-[#9BA89D] mt-1 text-pretty">Fungal infection identified on leaf surface.</p>
                </div>
                <div className="shrink-0 w-full md:w-auto md:min-w-[200px] space-y-2">
                  <div className="flex justify-between items-center text-sm font-medium text-[#F0EDE8]">
                    <span className="flex items-center gap-1.5"><Scan className="size-4 text-emerald-500" /> Confidence</span>
                    <span className="tabular-nums">92%</span>
                  </div>
                  <div className="h-2 w-full bg-[#141B15] rounded-full overflow-hidden border border-white/[0.06]">
                    <div className="h-full bg-emerald-500 w-[92%] rounded-full"></div>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-[#141B15] border border-white/[0.06] rounded-xl p-5 space-y-4">
                  <div className="flex items-center gap-2 text-[#F0EDE8] font-semibold">
                    <Beaker className="size-4 text-emerald-500" />
                    <h3>Chemical Treatment</h3>
                  </div>
                  <ol className="text-sm text-[#9BA89D] space-y-3 list-decimal list-inside marker:text-emerald-500/70 marker:font-medium">
                    <li>Propiconazole 25% EC at 1ml/liter</li>
                    <li>Apply during dry conditions</li>
                    <li>Repeat after 12-14 days</li>
                  </ol>
                </div>
                
                <div className="bg-[#141B15] border border-white/[0.06] rounded-xl p-5 space-y-4">
                  <div className="flex items-center gap-2 text-[#F0EDE8] font-semibold">
                    <Leaf className="size-4 text-amber-500" />
                    <h3>Organic Treatment</h3>
                  </div>
                  <ol className="text-sm text-[#9BA89D] space-y-3 list-decimal list-inside marker:text-amber-500/70 marker:font-medium">
                    <li>Trichoderma viride spray</li>
                    <li>Neem oil (10,000 ppm) at 3ml/liter</li>
                    <li>Ensure adequate field drainage</li>
                  </ol>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link href="/marketplace" className="flex-1">
                  <button className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl py-3 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]">
                    <ShoppingCart className="size-4" />
                    Find Products
                  </button>
                </Link>
                <button className="flex-1 flex items-center justify-center gap-2 border border-white/[0.09] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8] rounded-xl py-3 text-sm font-medium transition-all duration-200">
                  <MessageSquare className="size-4" />
                  Ask AI About This Disease
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Previous Scans */}
        <div className="pt-4 space-y-3">
          <h3 className="text-sm font-semibold text-[#F0EDE8]">Previous Scans</h3>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
            {history.map((scan) => (
              <div 
                key={scan.id} 
                className="flex items-center gap-3 p-2 pr-4 bg-[#0F1510] border border-white/[0.06] hover:border-white/[0.12] rounded-xl shrink-0 cursor-pointer transition-colors duration-200"
              >
                <img src={scan.image} alt={scan.disease} className="size-12 object-cover rounded-lg bg-[#141B15]" />
                <div>
                  <div className="text-sm font-medium text-[#F0EDE8]">{scan.disease}</div>
                  <div className="text-xs text-[#9BA89D] tabular-nums">{scan.date}</div>
                </div>
                <ChevronRight className="size-4 text-[#5C6B5F] ml-2" />
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
