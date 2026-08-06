'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { mandiService } from '@/lib/api';
import {
  Search,
  MapPin,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Bell,
  X
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

// Mock Data Seeding for premium feel
const MOCK_COMMODITIES = [
  { id: '1', emoji: '🌾', crop: 'Wheat', state: 'Punjab', mandi: 'Ludhiana APMC', price: 2350, unit: '/quintal', change: 2.4, history: [2200, 2250, 2300, 2280, 2310, 2340, 2350], prediction: 'Price likely to rise 3-5% by Friday based on harvest patterns' },
  { id: '2', emoji: '🍚', crop: 'Paddy (Basmati)', state: 'Haryana', mandi: 'Karnal Mandi', price: 3850, unit: '/quintal', change: -1.2, history: [3900, 3950, 3880, 3860, 3840, 3820, 3850], prediction: 'Stable prices expected with minor fluctuations.' },
  { id: '3', emoji: '🥔', crop: 'Potato', state: 'UP', mandi: 'Agra Mandi', price: 1150, unit: '/quintal', change: 5.8, history: [900, 950, 980, 1050, 1100, 1120, 1150], prediction: 'Supply shortage may drive prices up by 8% next week.' },
  { id: '4', emoji: '🍅', crop: 'Tomato', state: 'Maharashtra', mandi: 'Pune APMC', price: 4200, unit: '/quintal', change: -4.5, history: [4800, 4600, 4400, 4500, 4300, 4100, 4200], prediction: 'Arrival of fresh stock lowering prices temporarily.' },
  { id: '5', emoji: '🧅', crop: 'Onion', state: 'Maharashtra', mandi: 'Lasalgaon', price: 2800, unit: '/quintal', change: 1.8, history: [2650, 2700, 2720, 2750, 2740, 2780, 2800], prediction: 'Export demand maintaining steady upward trend.' },
  { id: '6', emoji: '🌻', crop: 'Mustard', state: 'Rajasthan', mandi: 'Jaipur APMC', price: 5400, unit: '/quintal', change: 0.5, history: [5300, 5320, 5350, 5380, 5360, 5390, 5400], prediction: 'Crushing demand steady; minor gains expected.' },
  { id: '7', emoji: '🌱', crop: 'Soybean', state: 'MP', mandi: 'Indore Mandi', price: 4600, unit: '/quintal', change: -0.8, history: [4700, 4680, 4650, 4620, 4640, 4610, 4600], prediction: 'Global meal prices creating slight downward pressure.' },
  { id: '8', emoji: '🌿', crop: 'Coriander', state: 'Gujarat', mandi: 'Rajkot APMC', price: 7200, unit: '/quintal', change: 3.2, history: [6800, 6900, 7000, 6950, 7050, 7150, 7200], prediction: 'Festival demand increasing buying activity.' },
];

const STATES = ['All', 'Punjab', 'Haryana', 'UP', 'Maharashtra', 'MP', 'Gujarat', 'Rajasthan'];

export default function MandiPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('All');
  const [selectedCommodity, setSelectedCommodity] = useState<typeof MOCK_COMMODITIES[0] | null>(null);

  const filteredCommodities = useMemo(() => {
    return MOCK_COMMODITIES.filter(c => {
      const matchState = selectedState === 'All' || c.state === selectedState;
      const matchSearch = c.crop.toLowerCase().includes(searchTerm.toLowerCase()) || c.mandi.toLowerCase().includes(searchTerm.toLowerCase());
      return matchState && matchSearch;
    });
  }, [searchTerm, selectedState]);

  // Transform history to recharts format for the selected commodity
  const detailChartData = useMemo(() => {
    if (!selectedCommodity) return [];
    return selectedCommodity.history.map((price, i) => ({
      day: `D${i + 1}`,
      price
    }));
  }, [selectedCommodity]);

  const detailStats = useMemo(() => {
    if (!selectedCommodity) return null;
    const max = Math.max(...selectedCommodity.history);
    const min = Math.min(...selectedCommodity.history);
    const avg = Math.round(selectedCommodity.history.reduce((a,b)=>a+b,0) / selectedCommodity.history.length);
    return { max, min, avg };
  }, [selectedCommodity]);

  return (
    <div className="min-h-screen bg-[#0A0F0D] text-[#F0EDE8] pb-10">
      {/* Hero Header */}
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Mandi Rates</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">
              Market Intelligence
            </h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">
              Live commodity prices across India
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-red-500/[0.10] text-red-400 border border-red-500/20 text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5">
              <span className="size-1.5 bg-red-500 rounded-full animate-pulse"></span>
              Live &middot; Updated 2 min ago
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-6">
        {/* Search + Filter Row */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
          <div className="relative w-full sm:w-72 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#5C6B5F]" />
            <input
              type="text"
              placeholder="Search crops or mandis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl pl-9 pr-4 py-3 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none w-full pb-2 sm:pb-0">
            {STATES.map(state => (
              <button
                key={state}
                onClick={() => setSelectedState(state)}
                className={cn(
                  "shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 border",
                  selectedState === state
                    ? "bg-[#141B15] text-[#F0EDE8] border-white/[0.14] shadow-sm"
                    : "bg-transparent text-[#9BA89D] border-transparent hover:bg-white/[0.05] hover:text-[#F0EDE8]"
                )}
              >
                {state}
              </button>
            ))}
          </div>
        </div>

        {/* Commodity Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredCommodities.map((item) => {
            const isUp = item.change >= 0;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedCommodity(item)}
                className="group bg-[#0F1510] rounded-2xl p-5 border border-white/[0.06] hover:border-white/[0.12] cursor-pointer transition-colors duration-200 flex flex-col justify-between h-[180px] relative overflow-hidden"
              >
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="size-8 bg-[#141B15] rounded border border-white/[0.06] flex items-center justify-center">
                        <span className="text-lg" aria-hidden="true">{item.emoji}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-[#F0EDE8] text-balance">{item.crop}</h3>
                    </div>
                    <div className={cn(
                      "flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-md tabular-nums",
                      isUp ? "text-emerald-400 bg-emerald-500/[0.10]" : "text-red-400 bg-red-500/[0.10]"
                    )}>
                      {isUp ? <ArrowUpRight className="size-3 text-emerald-400" /> : <ArrowDownRight className="size-3 text-red-400" />}
                      {Math.abs(item.change)}%
                    </div>
                  </div>
                  <div className="text-[10px] text-[#5C6B5F] uppercase tracking-wider font-medium">
                    {item.mandi} &middot; {item.state}
                  </div>
                </div>

                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <div className="text-2xl font-bold tabular-nums text-[#F0EDE8]">
                      ₹{item.price.toLocaleString()}
                    </div>
                    <div className="text-xs text-[#9BA89D]">
                      {item.unit}
                    </div>
                  </div>
                  {/* Mini Sparkline (CSS/SVG) */}
                  <div className="w-20 h-10 opacity-70 group-hover:opacity-100 transition-opacity duration-200">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={item.history.map(p => ({ p }))}>
                        <Line
                          type="monotone"
                          dataKey="p"
                          stroke={isUp ? '#10B981' : '#EF4444'}
                          strokeWidth={2}
                          dot={false}
                          isAnimationActive={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Selected Commodity Detail Panel (Slide-in) */}
      <AnimatePresence>
        {selectedCommodity && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCommodity(null)}
              className="fixed inset-0 bg-[#0A0F0D]/60 backdrop-blur-xl z-40"
            />
            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ ease: 'easeOut', duration: 0.3 }}
              className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-[#0F1510] border-l border-white/[0.09] shadow-2xl z-50 flex flex-col overflow-hidden"
            >
              <div className="sticky top-0 flex items-center justify-between p-6 border-b border-white/[0.06] bg-[#0F1510] z-10">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded bg-[#141B15] border border-white/[0.09] flex items-center justify-center text-xl shadow-inner">
                    {selectedCommodity.emoji}
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-[#F0EDE8] text-balance">{selectedCommodity.crop}</h2>
                    <p className="text-xs text-[#9BA89D] flex items-center gap-1">
                      <MapPin className="size-3" /> {selectedCommodity.mandi}, {selectedCommodity.state}
                    </p>
                  </div>
                </div>
                <button
                  aria-label="Close detail panel"
                  onClick={() => setSelectedCommodity(null)}
                  className="size-8 rounded-full flex items-center justify-center bg-[#141B15] border border-white/[0.09] text-[#9BA89D] hover:text-[#F0EDE8] transition-colors duration-200 focus:outline-none"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="p-6 flex-1 overflow-y-auto space-y-8 scrollbar-none">
                {/* Price Header */}
                <div>
                  <div className="flex items-end gap-3 mb-1">
                    <span className="text-4xl font-bold tabular-nums text-[#F0EDE8]">
                      ₹{selectedCommodity.price.toLocaleString()}
                    </span>
                    <span className="text-sm text-[#9BA89D] pb-1.5">{selectedCommodity.unit}</span>
                  </div>
                  <div className={cn(
                    "inline-flex items-center gap-1 text-sm font-medium px-2.5 py-1 rounded-md tabular-nums",
                    selectedCommodity.change >= 0 ? "text-emerald-400 bg-emerald-500/[0.10]" : "text-red-400 bg-red-500/[0.10]"
                  )}>
                    {selectedCommodity.change >= 0 ? <TrendingUp className="size-4" /> : <ArrowDownRight className="size-4" />}
                    {Math.abs(selectedCommodity.change)}% vs last week
                  </div>
                </div>

                {/* AI Prediction Badge */}
                <div className="bg-[#F59E0B]/[0.10] border border-[#F59E0B]/20 rounded-xl p-4 flex gap-3">
                  <div className="shrink-0 mt-0.5">
                    <div className="size-6 rounded-full bg-[#F59E0B]/20 flex items-center justify-center text-[#F59E0B]">
                      <TrendingUp className="size-3" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[#F59E0B] mb-1 text-balance">AI Market Prediction</h4>
                    <p className="text-sm text-[#F0EDE8] text-pretty">
                      {selectedCommodity.prediction}
                    </p>
                  </div>
                </div>

                {/* 30-Day Chart */}
                <div>
                  <h4 className="text-sm font-medium text-[#F0EDE8] mb-4 text-balance">30-Day Price Trend</h4>
                  <div className="h-[250px] w-full bg-[#141B15] rounded-xl border border-white/[0.06] p-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={detailChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="day" stroke="#5C6B5F" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#5C6B5F" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} width={50} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0A0F0D', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#F0EDE8', fontSize: '12px' }}
                          itemStyle={{ color: '#10B981', fontWeight: 600 }}
                        />
                        <Line type="monotone" dataKey="price" stroke="#10B981" strokeWidth={3} dot={{ fill: '#0F1510', stroke: '#10B981', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-[#141B15] rounded-xl p-3 border border-white/[0.06]">
                    <p className="text-xs text-[#5C6B5F] mb-1 uppercase tracking-wider">30d High</p>
                    <p className="text-sm font-semibold tabular-nums text-[#F0EDE8]">₹{detailStats?.max.toLocaleString()}</p>
                  </div>
                  <div className="bg-[#141B15] rounded-xl p-3 border border-white/[0.06]">
                    <p className="text-xs text-[#5C6B5F] mb-1 uppercase tracking-wider">30d Low</p>
                    <p className="text-sm font-semibold tabular-nums text-[#F0EDE8]">₹{detailStats?.min.toLocaleString()}</p>
                  </div>
                  <div className="bg-[#141B15] rounded-xl p-3 border border-white/[0.06]">
                    <p className="text-xs text-[#5C6B5F] mb-1 uppercase tracking-wider">Avg Price</p>
                    <p className="text-sm font-semibold tabular-nums text-[#F0EDE8]">₹{detailStats?.avg.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-6 border-t border-white/[0.06] bg-[#0A0F0D] flex flex-col gap-3">
                <button className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]">
                  <Bell className="size-4" />
                  Set Price Alert
                </button>
                <button className="w-full flex items-center justify-center gap-2 border border-white/[0.09] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8] rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200">
                  <MapPin className="size-4 text-[#9BA89D]" />
                  View Nearby Mandis
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
