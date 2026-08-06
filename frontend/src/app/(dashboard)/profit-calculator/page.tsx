'use client';

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import {
  Calculator,
  Save,
  Trash2,
  TrendingUp,
  Percent,
  CircleDollarSign,
  TrendingDown,
  Info,
  Loader2
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

interface CalcResult {
  id: number;
  crop: string;
  area: number;
  totalCost: number;
  revenue: number;
  profit: number;
  roi: number;
  date: string;
}

const cropPresets: Record<string, { seed: number; labor: number; fert: number; pest: number; machine: number; yield: number; price: number }> = {
  'Wheat (Kanak)': { seed: 1500, labor: 4000, fert: 2500, pest: 1500, machine: 3000, yield: 20, price: 2275 },
  'Paddy (Basmati)': { seed: 1200, labor: 6000, fert: 3000, pest: 2000, machine: 3500, yield: 18, price: 3950 },
  'Cotton (Narma)': { seed: 2200, labor: 5000, fert: 3500, pest: 3000, machine: 2500, yield: 10, price: 6300 },
  'Potato (Aloo)': { seed: 8000, labor: 8000, fert: 5000, pest: 2500, machine: 4000, yield: 120, price: 1075 }
};

export default function ProfitCalculatorPage() {
  const [selectedCrop, setSelectedCrop] = useState('Wheat (Kanak)');
  const [area, setArea] = useState(2); // Acres
  const [seedCost, setSeedCost] = useState(1500);
  const [laborCost, setLaborCost] = useState(4000);
  const [fertilizerCost, setFertilizerCost] = useState(2500);
  const [pesticideCost, setPesticideCost] = useState(1500);
  const [machineryCost, setMachineryCost] = useState(3000);
  const [expectedYield, setExpectedYield] = useState(20); // Quintals per acre
  const [sellingPrice, setSellingPrice] = useState(2275); // ₹ per quintal
  const [isCalculating, setIsCalculating] = useState(false);

  const [grossRevenue, setGrossRevenue] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [netProfit, setNetProfit] = useState(0);
  const [roi, setRoi] = useState(0);
  const [history, setHistory] = useState<CalcResult[]>([
    { id: 1, crop: 'Paddy (Basmati)', area: 5, totalCost: 78500, revenue: 355500, profit: 277000, roi: 352.8, date: '2026-06-20' },
    { id: 2, crop: 'Wheat (Kanak)', area: 3, totalCost: 37500, revenue: 136500, profit: 99000, roi: 264.0, date: '2026-06-18' }
  ]);

  // Sync inputs when crop preset changes
  useEffect(() => {
    const preset = cropPresets[selectedCrop];
    if (preset) {
      setSeedCost(preset.seed);
      setLaborCost(preset.labor);
      setFertilizerCost(preset.fert);
      setPesticideCost(preset.pest);
      setMachineryCost(preset.machine);
      setExpectedYield(preset.yield);
      setSellingPrice(preset.price);
    }
  }, [selectedCrop]);

  // Compute values
  const calculateFinances = () => {
    setIsCalculating(true);
    setTimeout(() => {
      const singleAcreCost = seedCost + laborCost + fertilizerCost + pesticideCost + machineryCost;
      const computedTotalCost = singleAcreCost * area;
      const computedRevenue = expectedYield * sellingPrice * area;
      const computedProfit = computedRevenue - computedTotalCost;
      const computedRoi = computedTotalCost > 0 ? (computedProfit / computedTotalCost) * 100 : 0;

      setTotalCost(computedTotalCost);
      setGrossRevenue(computedRevenue);
      setNetProfit(computedProfit);
      setRoi(Math.round(computedRoi * 10) / 10);
      setIsCalculating(false);
    }, 400); // Fake calculation delay for feel
  };

  // Run calculation initially and on change
  useEffect(() => {
    calculateFinances();
  }, [selectedCrop, area, seedCost, laborCost, fertilizerCost, pesticideCost, machineryCost, expectedYield, sellingPrice]);

  const handleSaveCalculation = () => {
    const newLog: CalcResult = {
      id: Date.now(),
      crop: selectedCrop,
      area,
      totalCost,
      revenue: grossRevenue,
      profit: netProfit,
      roi,
      date: new Date().toISOString().split('T')[0]
    };
    setHistory([newLog, ...history]);
  };

  const handleDeleteHistory = (id: number) => {
    setHistory(history.filter(item => item.id !== id));
  };

  const chartData = [
    { name: 'Financial Breakdown', Cost: totalCost, Profit: netProfit >= 0 ? netProfit : 0 }
  ];

  return (
    <div className="min-h-screen bg-[#0A0F0D] text-[#F0EDE8] pb-10">
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Tools</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Profit Calculator</h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Estimate total input expenditure and final market yield profits.</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cost Forms */}
          <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.12] transition-colors duration-200 lg:col-span-2 space-y-6">
            <h3 className="font-semibold text-[#F0EDE8] text-lg flex items-center gap-2 text-balance">
              <Calculator className="size-5 text-emerald-400" />
              Farming Cost Input Form
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="space-y-1.5">
                <label htmlFor="cropPreset" className="text-xs font-medium text-[#9BA89D] block">Select Crop Preset</label>
                <select
                  id="cropPreset"
                  value={selectedCrop}
                  onChange={e => setSelectedCrop(e.target.value)}
                  className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-3 text-[#F0EDE8] text-sm focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                >
                  <option value="Wheat (Kanak)">Wheat (Kanak)</option>
                  <option value="Paddy (Basmati)">Paddy (Basmati)</option>
                  <option value="Cotton (Narma)">Cotton (Narma)</option>
                  <option value="Potato (Aloo)">Potato (Aloo)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="landArea" className="text-xs font-medium text-[#9BA89D] block">Land Area (Acres)</label>
                <input
                  id="landArea"
                  type="number"
                  min={1}
                  value={area}
                  onChange={e => setArea(Number(e.target.value))}
                  className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-3 text-[#F0EDE8] tabular-nums text-sm focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="expectedYield" className="text-xs font-medium text-[#9BA89D] block">Yield (Quintal/Acre)</label>
                <input
                  id="expectedYield"
                  type="number"
                  value={expectedYield}
                  onChange={e => setExpectedYield(Number(e.target.value))}
                  className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-3 text-[#F0EDE8] tabular-nums text-sm focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                />
              </div>
            </div>

            <div className="border-t border-white/[0.06] pt-6">
              <p className="text-xs font-semibold text-emerald-400 mb-4 uppercase tracking-wider">Expenditure breakdown per Acre (₹)</p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="seedCost" className="text-xs font-medium text-[#9BA89D] block">Seeds</label>
                  <input
                    id="seedCost"
                    type="number"
                    value={seedCost}
                    onChange={e => setSeedCost(Number(e.target.value))}
                    className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-3 py-2 text-[#F0EDE8] tabular-nums text-sm focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="laborCost" className="text-xs font-medium text-[#9BA89D] block">Labor</label>
                  <input
                    id="laborCost"
                    type="number"
                    value={laborCost}
                    onChange={e => setLaborCost(Number(e.target.value))}
                    className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-3 py-2 text-[#F0EDE8] tabular-nums text-sm focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="fertCost" className="text-xs font-medium text-[#9BA89D] block">Fertilizers</label>
                  <input
                    id="fertCost"
                    type="number"
                    value={fertilizerCost}
                    onChange={e => setFertilizerCost(Number(e.target.value))}
                    className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-3 py-2 text-[#F0EDE8] tabular-nums text-sm focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="pestCost" className="text-xs font-medium text-[#9BA89D] block">Pesticides</label>
                  <input
                    id="pestCost"
                    type="number"
                    value={pesticideCost}
                    onChange={e => setPesticideCost(Number(e.target.value))}
                    className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-3 py-2 text-[#F0EDE8] tabular-nums text-sm focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="machineryCost" className="text-xs font-medium text-[#9BA89D] block">Machinery</label>
                  <input
                    id="machineryCost"
                    type="number"
                    value={machineryCost}
                    onChange={e => setMachineryCost(Number(e.target.value))}
                    className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-3 py-2 text-[#F0EDE8] tabular-nums text-sm focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-white/[0.06] pt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label htmlFor="sellPrice" className="text-xs font-medium text-[#9BA89D] block">Market Price (₹ / Quintal)</label>
                <input
                  id="sellPrice"
                  type="number"
                  value={sellingPrice}
                  onChange={e => setSellingPrice(Number(e.target.value))}
                  className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-3 text-[#F0EDE8] tabular-nums text-sm focus:outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                />
              </div>
              <div className="flex items-end gap-3">
                <button
                  onClick={calculateFinances}
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-3 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
                >
                  {isCalculating ? <Loader2 className="size-4 animate-spin" /> : <Calculator className="size-4" />}
                  Calculate
                </button>
                <button
                  onClick={handleSaveCalculation}
                  className="flex items-center justify-center gap-2 border border-white/[0.09] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8] rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200"
                >
                  <Save className="size-4" />
                  Save
                </button>
              </div>
            </div>
          </div>

          {/* Calculations Results Output Panel */}
          <div className="bg-emerald-500/[0.08] border border-emerald-500/20 rounded-2xl p-6 flex flex-col justify-between space-y-6">
            <div>
              <h3 className="font-semibold text-emerald-400 text-lg mb-6 text-balance">Expected ROI Metrics</h3>
              
              <div className="space-y-4">
                <div className="p-4 bg-[#141B15] border border-white/[0.06] rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#9BA89D] font-semibold uppercase tracking-wider">Gross Revenue</p>
                    <p className="text-xl font-bold text-[#F0EDE8] mt-0.5 tabular-nums">₹{grossRevenue.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-2 bg-white/[0.06] rounded-full border border-white/[0.09]">
                    <CircleDollarSign className="size-5 text-[#9BA89D]" />
                  </div>
                </div>

                <div className="p-4 bg-[#141B15] border border-white/[0.06] rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#9BA89D] font-semibold uppercase tracking-wider">Total Cost</p>
                    <p className="text-xl font-bold text-[#F0EDE8] mt-0.5 tabular-nums">₹{totalCost.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-2 bg-white/[0.06] rounded-full border border-white/[0.09]">
                    <TrendingDown className="size-5 text-[#9BA89D]" />
                  </div>
                </div>

                <div className={cn(
                  "p-5 rounded-xl flex items-center justify-between border",
                  netProfit >= 0 ? "bg-emerald-500/[0.10] border-emerald-500/20" : "bg-red-500/[0.10] border-red-500/20"
                )}>
                  <div>
                    <p className={cn(
                      "text-[10px] font-semibold uppercase tracking-wider",
                      netProfit >= 0 ? "text-emerald-400" : "text-red-400"
                    )}>Net Profit</p>
                    <p className={cn(
                      "text-2xl font-bold mt-0.5 tabular-nums",
                      netProfit >= 0 ? "text-emerald-400" : "text-red-400"
                    )}>
                      ₹{netProfit.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className={cn(
                    "p-2 rounded-full",
                    netProfit >= 0 ? "bg-emerald-500/[0.10]" : "bg-red-500/[0.10]"
                  )}>
                    {netProfit >= 0 ? <TrendingUp className="size-6 text-emerald-400" /> : <TrendingDown className="size-6 text-red-400" />}
                  </div>
                </div>

                <div className="p-4 bg-[#141B15] border border-white/[0.06] rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#9BA89D] font-semibold uppercase tracking-wider">ROI</p>
                    <p className="text-xl font-bold text-[#F0EDE8] mt-0.5 tabular-nums">{roi}%</p>
                  </div>
                  <div className="p-2 bg-white/[0.06] rounded-full border border-white/[0.09]">
                    <Percent className="size-5 text-[#9BA89D]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Chart display */}
            <div className="h-32 mt-6 p-2 bg-[#141B15] rounded-xl border border-white/[0.06]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" hide />
                  <YAxis fontSize={10} stroke="#5C6B5F" tickFormatter={(v) => `₹${v/1000}k`} tickLine={false} axisLine={false} />
                  <Tooltip 
                    formatter={(v: any)=>`₹${Number(v).toLocaleString()}`} 
                    contentStyle={{ backgroundColor: '#0A0F0D', borderColor: 'rgba(255,255,255,0.06)', borderRadius: '12px', color: '#F0EDE8' }} 
                    itemStyle={{ fontWeight: 'bold' }}
                    cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  />
                  <Bar dataKey="Cost" fill="#EF4444" radius={[4, 4, 0, 0]} name="Total Cost" />
                  <Bar dataKey="Profit" fill="#10B981" radius={[4, 4, 0, 0]} name="Net Profit" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Calculator Scenario History */}
        <div className="mt-6 bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.12] transition-colors duration-200">
          <h3 className="font-semibold text-[#F0EDE8] text-lg mb-5 flex items-center gap-2 text-balance">
            <Info className="size-5 text-emerald-400" />
            Saved Scenarios
          </h3>

          <div className="overflow-x-auto scrollbar-none pb-2">
            <table className="w-full text-left text-sm border-collapse whitespace-nowrap">
              <thead>
                <tr className="border-b border-white/[0.06] text-[#5C6B5F] font-semibold tracking-wider uppercase text-[10px]">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Crop Variety</th>
                  <th className="py-3 px-4">Land Size</th>
                  <th className="py-3 px-4 text-right">Total Cost</th>
                  <th className="py-3 px-4 text-right">Revenue</th>
                  <th className="py-3 px-4 text-right">Net Profit</th>
                  <th className="py-3 px-4 text-right">ROI %</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map(item => (
                  <tr key={item.id} className="border-b border-white/[0.06] hover:bg-[#141B15] transition-colors duration-200">
                    <td className="py-3.5 px-4 text-[#9BA89D] font-medium tabular-nums text-xs">{item.date}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#F0EDE8]">{item.crop}</td>
                    <td className="py-3.5 px-4 text-[#9BA89D] tabular-nums">{item.area} Acres</td>
                    <td className="py-3.5 px-4 text-right text-[#9BA89D] tabular-nums">₹{item.totalCost.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-right text-[#9BA89D] tabular-nums">₹{item.revenue.toLocaleString()}</td>
                    <td className={cn(
                      "py-3.5 px-4 text-right font-bold tabular-nums",
                      item.profit >= 0 ? "text-emerald-400" : "text-red-400"
                    )}>₹{item.profit.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-right text-emerald-400 font-bold tabular-nums">{item.roi}%</td>
                    <td className="py-3.5 px-4 text-right">
                      <button aria-label="Delete scenario" onClick={() => handleDeleteHistory(item.id)} className="p-1.5 text-[#5C6B5F] hover:text-red-400 hover:bg-red-500/[0.10] rounded-lg transition-colors duration-200">
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-[#5C6B5F] text-sm">No saved scenarios yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
