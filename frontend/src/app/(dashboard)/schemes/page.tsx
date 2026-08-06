'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ExternalLink, ShieldCheck, Tag, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Scheme {
  id: string;
  name: string;
  match: number;
  description: string;
  benefit: string;
  stateSpecific?: string;
  category: string;
  url: string;
}

const schemes: Scheme[] = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN Samman Nidhi',
    match: 95,
    description: 'Direct income support for landholding farmers to procure inputs and manage expenses.',
    benefit: 'Direct transfer of ₹6,000/year in 3 equal installments',
    category: 'Financial',
    url: 'https://pmkisan.gov.in/'
  },
  {
    id: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    match: 88,
    description: 'Crop insurance against non-preventable natural risks from pre-sowing to post-harvest.',
    benefit: 'Comprehensive insurance cover at minimal premium (1.5-2%)',
    category: 'Insurance',
    url: 'https://pmfby.gov.in/'
  },
  {
    id: 'soil-health',
    name: 'Soil Health Card Scheme',
    match: 92,
    description: 'Provides crop-wise recommendations of nutrients and fertilizers required for the individual farms.',
    benefit: 'Free soil testing and customized nutrient recommendations',
    category: 'Advisory',
    url: 'https://soilhealth.dac.gov.in/'
  },
  {
    id: 'smam',
    name: 'Sub-Mission on Agricultural Mechanization (SMAM)',
    match: 75,
    description: 'Promotes agricultural mechanization among small and marginal farmers.',
    benefit: 'Up to 50-80% subsidy on purchase of agricultural machinery',
    category: 'Subsidy',
    url: 'https://agrimachinery.nic.in/'
  },
  {
    id: 'punjab-kcc',
    name: 'Punjab Kisan Credit Card (KCC)',
    match: 85,
    description: 'Specialized institutional credit access for farmers in Punjab for agricultural needs.',
    benefit: 'Low-interest short term credit limits up to ₹3,00,000',
    stateSpecific: 'Punjab',
    category: 'Credit',
    url: 'https://agricoop.nic.in/'
  }
];

export default function SchemesPage() {
  return (
    <div className="min-h-screen bg-[#0A0F0D] text-[#F0EDE8] pb-24">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        
        {/* Header */}
        <header className="px-6 pt-8 pb-6 border-b border-white/[0.06] mb-8">
          <div className="max-w-7xl mx-auto flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Schemes</p>
              <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Scheme Finder</h1>
              <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Find eligible government subsidies and support programs.</p>
            </div>
          </div>
        </header>

        {/* AI Match Summary Banner */}
        <div className="bg-emerald-500/[0.08] border border-emerald-500/20 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Sparkles className="size-24 text-emerald-500" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-emerald-400 font-medium mb-1">
              <Sparkles className="size-4" />
              <span>AI matched 3 schemes based on your profile</span>
            </div>
            <p className="text-sm text-[#9BA89D]">Patel Farm · 5.5 acres · Punjab · Wheat</p>
          </div>
        </div>

        {/* Scheme Cards */}
        <div className="space-y-4">
          {schemes.length === 0 ? (
            <div className="bg-[#0F1510] rounded-2xl p-8 border border-white/[0.09] text-center hover:border-white/[0.12] transition-colors duration-200">
              <ShieldCheck className="size-12 text-[#5C6B5F] mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-[#F0EDE8] text-balance mb-2">No schemes found</h3>
              <p className="text-sm text-[#9BA89D] text-pretty mb-6">Update your profile to discover eligible government programs.</p>
              <button className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97] mx-auto">
                Update Profile
              </button>
            </div>
          ) : schemes.map((scheme) => (
            <div key={scheme.id} className="bg-[#0F1510] border border-white/[0.09] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200 group">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2.5 mb-2">
                    <span className="inline-flex items-center gap-1 bg-sky-500/[0.10] text-sky-400 border border-sky-500/20 rounded-full px-2.5 py-0.5 text-xs font-medium">{scheme.category}</span>
                    <h3 className="text-lg font-semibold text-[#F0EDE8]">{scheme.name}</h3>
                    <div className="inline-flex items-center gap-1 bg-emerald-500/[0.10] text-emerald-400 border border-emerald-500/20 rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide">
                      <ShieldCheck className="size-3" />
                      {scheme.match}% Match
                    </div>
                    {scheme.stateSpecific && (
                      <div className="inline-flex items-center gap-1 bg-[#141B15] border border-white/[0.09] text-[#9BA89D] rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide">
                        {scheme.stateSpecific} Only
                      </div>
                    )}
                  </div>
                  
                  <p className="text-sm text-[#9BA89D] text-pretty leading-relaxed">
                    {scheme.description}
                  </p>

                  <div className="bg-[#141B15] rounded-xl p-3.5 mt-4 flex items-start gap-2.5 border border-white/[0.06]">
                    <Tag className="size-4 text-emerald-500 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-xs font-medium text-[#5C6B5F] uppercase tracking-wider block mb-0.5">Key Benefit</span>
                      <span className="text-sm text-[#F0EDE8] font-medium">{scheme.benefit}</span>
                    </div>
                  </div>
                </div>

              </div>

              <div className="flex flex-wrap items-center gap-3 mt-5 pt-5 border-t border-white/[0.06]">
                <a
                  href={scheme.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
                >
                  Check Eligibility
                  <ExternalLink className="size-4" />
                </a>
                <button className="flex items-center gap-2 border border-white/[0.09] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8] rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200">
                  <Info className="size-4" />
                  Learn More
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
