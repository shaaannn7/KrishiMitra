'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { farmDiaryService } from '@/lib/api';
import {
  BookOpen,
  Plus,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  X,
  FileSpreadsheet,
  Sprout,
  DollarSign,
  Droplets,
  Flame,
  Tractor,
  MoreHorizontal
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip
} from 'recharts';

interface DiaryEntry {
  id: string;
  date: string;
  type: 'Income' | 'Expense';
  category: string;
  amount: number;
  description: string;
}

const COLORS = ['#10b981', '#f43f5e', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#6366f1', '#64748b'];

const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case 'seeds': return <Sprout className="w-4 h-4" />;
    case 'labor': return <DollarSign className="w-4 h-4" />;
    case 'fertilizers': return <Sprout className="w-4 h-4" />;
    case 'pesticides': return <Droplets className="w-4 h-4" />;
    case 'fuel': return <Flame className="w-4 h-4" />;
    case 'machine rental': return <Tractor className="w-4 h-4" />;
    case 'crop sales': return <DollarSign className="w-4 h-4" />;
    default: return <MoreHorizontal className="w-4 h-4" />;
  }
};

export default function FarmDiaryPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Income' | 'Expense'>('All');

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [newType, setNewType] = useState<'Income' | 'Expense'>('Expense');
  const [newCategory, setNewCategory] = useState<string>('Seeds');
  const [newAmount, setNewAmount] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newDesc, setNewDesc] = useState('');

  // Fetch entries
  const { data: rawEntries = [] } = useQuery({
    queryKey: ['farmDiaryEntries'],
    queryFn: () => farmDiaryService.getDiaryEntries(),
  });

  // Create entry mutation
  const createMutation = useMutation({
    mutationFn: (newEntry: any) => farmDiaryService.createDiaryEntry(newEntry),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['farmDiaryEntries'] });
      setShowModal(false);
      setNewAmount('');
      setNewDesc('');
    },
  });

  // Delete entry mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => farmDiaryService.deleteDiaryEntry(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['farmDiaryEntries'] });
    },
  });

  // Map backend structure to frontend structure
  const entries: DiaryEntry[] = rawEntries.map((entry: any) => {
    const isIncome = entry.income_amount && entry.income_amount > 0;

    let normalizedCategory = 'Other';
    if (isIncome) {
      normalizedCategory = 'Crop Sales';
    } else if (entry.expense_category) {
      const cat = entry.expense_category.toLowerCase();
      if (cat === 'equipment') normalizedCategory = 'Machine Rental';
      else if (cat === 'fertilizer') normalizedCategory = 'Fertilizers';
      else if (cat === 'seeds') normalizedCategory = 'Seeds';
      else if (cat === 'labor') normalizedCategory = 'Labor';
      else if (cat === 'pesticides') normalizedCategory = 'Pesticides';
      else if (cat === 'fuel') normalizedCategory = 'Fuel';
    }

    return {
      id: entry.id,
      date: entry.date,
      type: isIncome ? 'Income' : 'Expense',
      category: normalizedCategory,
      amount: isIncome ? (entry.income_amount || 0) : (entry.expense_amount || 0),
      description: entry.notes || `${normalizedCategory} record`
    };
  });

  const totalIncome = entries.filter(e => e.type === 'Income').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = entries.filter(e => e.type === 'Expense').reduce((acc, curr) => acc + curr.amount, 0);
  const netCashflow = totalIncome - totalExpense;

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAmount || parseFloat(newAmount) <= 0) return;

    let catMapped = newCategory.toLowerCase();
    if (catMapped === 'machine rental') catMapped = 'equipment';

    const payload = {
      date: newDate,
      income_amount: newType === 'Income' ? parseFloat(newAmount) : 0,
      expense_amount: newType === 'Expense' ? parseFloat(newAmount) : 0,
      expense_category: newType === 'Expense' ? catMapped : undefined,
      notes: newDesc || `${newCategory} entry`
    };

    createMutation.mutate(payload);
  };

  const deleteEntry = (id: string) => {
    deleteMutation.mutate(id);
  };

  const exportLedger = (format: string) => {
    const csvContent = 'data:text/csv;charset=utf-8,'
      + 'Date,Type,Category,Description,Amount\n'
      + entries.map(e => `${e.date},${e.type},${e.category},"${e.description}",${e.amount}`).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `KrishiMitra_Ledger_${new Date().toISOString().split('T')[0]}.${format === 'CSV' ? 'csv' : 'csv'}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredEntries = entries.filter(entry => {
    const matchesType = filterType === 'All' || entry.type === filterType;
    const matchesSearch = entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          entry.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const categoryTotals: Record<string, number> = {};
  entries.filter(e => e.type === 'Expense').forEach(e => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  const chartData = Object.keys(categoryTotals).map(cat => ({
    name: cat,
    value: categoryTotals[cat]
  }));

  return (
    <div className="space-y-6 pb-12 min-h-screen bg-[#0A0F0D]">
      {/* Page Header */}
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Farm Accounting</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-emerald-400" aria-hidden="true" />
              Farm Ledger & Expenses
            </h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Monitor seasonal expenses, seeds, fertilizers & crop sales</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => exportLedger('CSV')}
              className="flex items-center gap-2 border border-white/[0.09] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8] rounded-xl px-4 py-2.5 text-sm font-medium transition-colors duration-200"
            >
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Record Entry</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 space-y-6">
        {/* OVERVIEW STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#9BA89D]">Season Income</p>
              <h4 className="text-2xl font-bold mt-1 text-emerald-400 tabular-nums">
                ₹{totalIncome.toLocaleString('en-IN')}
              </h4>
            </div>
            <div className="w-12 h-12 rounded-full bg-emerald-500/[0.10] text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <ArrowUpRight className="w-6 h-6" aria-hidden="true" />
            </div>
          </div>

          <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#9BA89D]">Season Expense</p>
              <h4 className="text-2xl font-bold mt-1 text-rose-400 tabular-nums">
                ₹{totalExpense.toLocaleString('en-IN')}
              </h4>
            </div>
            <div className="w-12 h-12 rounded-full bg-rose-500/[0.10] text-rose-400 flex items-center justify-center border border-rose-500/20">
              <ArrowDownRight className="w-6 h-6" aria-hidden="true" />
            </div>
          </div>

          <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#9BA89D]">Net Balance</p>
              <h4 className={`text-2xl font-bold mt-1 tabular-nums ${netCashflow >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                ₹{netCashflow.toLocaleString('en-IN')}
              </h4>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center border ${netCashflow >= 0 ? 'bg-emerald-500/[0.10] text-emerald-400 border-emerald-500/20' : 'bg-rose-500/[0.10] text-rose-400 border-rose-500/20'}`}>
              <TrendingUp className="w-6 h-6" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* BREAKDOWN CHART & LEDGER INPUT LIST */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Category breakdown chart */}
          <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-base text-[#F0EDE8] mb-0.5 text-balance">Expense Breakdown</h3>
              <p className="text-xs text-[#9BA89D] mb-4 text-pretty">Distribution of season input expenses</p>

              <div className="h-52">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={4}
                        dataKey="value"
                        stroke="transparent"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: any) => `₹${Number(v).toLocaleString('en-IN')}`} contentStyle={{ background: '#0F1510', borderColor: 'rgba(255,255,255,0.06)', color: '#F0EDE8', borderRadius: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-[#9BA89D]">
                    No expenses logged yet.
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-white/[0.06] text-xs font-medium text-[#9BA89D]">
              {chartData.map((item, idx) => (
                <span key={idx} className="flex items-center gap-2 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="truncate">{item.name}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Ledger Table */}
          <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200 lg:col-span-2 space-y-4 flex flex-col">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
              <h3 className="font-bold text-base text-[#F0EDE8] text-balance">Ledger Entries</h3>

              {/* Table Filters */}
              <div className="flex gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    aria-label="Search ledger description"
                    placeholder="Search notes..."
                    className="w-full sm:w-48 bg-[#141B15] border border-white/[0.09] rounded-xl pl-9 pr-4 py-2 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#5C6B5F]" aria-hidden="true" />
                </div>
                <select
                  value={filterType}
                  onChange={e => setFilterType(e.target.value as any)}
                  aria-label="Filter ledger type"
                  className="bg-[#141B15] border border-white/[0.09] rounded-xl px-3 py-2 text-[#F0EDE8] text-sm outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200 appearance-none"
                >
                  <option value="All">All Types</option>
                  <option value="Income">Income (+)</option>
                  <option value="Expense">Expense (-)</option>
                </select>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <div className="space-y-3">
                {filteredEntries.length > 0 ? filteredEntries.map(entry => (
                  <div key={entry.id} className="flex items-center justify-between p-4 rounded-xl border border-white/[0.06] hover:border-white/[0.12] bg-[#141B15] transition-colors duration-200">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${
                        entry.type === 'Income' ? 'bg-emerald-500/[0.10] text-emerald-400 border-emerald-500/20' : 'bg-rose-500/[0.10] text-rose-400 border-rose-500/20'
                      }`}>
                        {getCategoryIcon(entry.category)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#F0EDE8] truncate max-w-[200px] sm:max-w-[300px]">{entry.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`inline-flex items-center gap-1 bg-white/[0.03] text-[#9BA89D] border border-white/[0.06] rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide`}>
                            {entry.category}
                          </span>
                          <span className="text-[11px] text-[#5C6B5F] font-medium">{entry.date}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`text-right font-bold text-lg tabular-nums ${entry.type === 'Income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {entry.type === 'Income' ? '+' : '-'}₹{entry.amount.toLocaleString('en-IN')}
                      </div>
                      <button
                        onClick={() => deleteEntry(entry.id)}
                        aria-label={`Remove entry ${entry.description}`}
                        className="p-2 text-[#5C6B5F] hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-colors duration-200"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-10 text-sm text-[#9BA89D]">
                    No entries found.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Record Entry Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xl flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ ease: 'easeOut', duration: 0.2 }}
              className="bg-[#0F1510] border border-white/[0.09] rounded-2xl p-6 max-w-md w-full shadow-2xl"
            >
              <div className="flex justify-between items-center pb-4 border-b border-white/[0.06] mb-5">
                <h4 className="font-bold text-lg text-[#F0EDE8] text-balance">Record Ledger Entry</h4>
                <button
                  onClick={() => setShowModal(false)}
                  aria-label="Close modal"
                  className="p-2 text-[#9BA89D] hover:text-[#F0EDE8] hover:bg-white/[0.06] rounded-full transition-colors duration-200"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleAddEntry} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#9BA89D]" htmlFor="entry-type">Type</label>
                    <select
                      id="entry-type"
                      value={newType}
                      onChange={e => setNewType(e.target.value as any)}
                      className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200 appearance-none"
                    >
                      <option value="Expense">Expense (-)</option>
                      <option value="Income">Income (+)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#9BA89D]" htmlFor="entry-category">Category</label>
                    <select
                      id="entry-category"
                      value={newCategory}
                      onChange={e => setNewCategory(e.target.value as any)}
                      className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200 appearance-none"
                    >
                      {newType === 'Expense' ? (
                        <>
                          <option value="Seeds">Seeds</option>
                          <option value="Labor">Labor</option>
                          <option value="Fertilizers">Fertilizers</option>
                          <option value="Pesticides">Pesticides</option>
                          <option value="Fuel">Fuel</option>
                          <option value="Machine Rental">Machine Rental</option>
                          <option value="Other">Other Expense</option>
                        </>
                      ) : (
                        <>
                          <option value="Crop Sales">Crop Sales</option>
                          <option value="Other">Other Income</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#9BA89D]" htmlFor="entry-amount">Amount (₹)</label>
                    <input
                      id="entry-amount"
                      type="number"
                      required
                      value={newAmount}
                      onChange={e => setNewAmount(e.target.value)}
                      placeholder="e.g. 3500"
                      className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200 tabular-nums"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#9BA89D]" htmlFor="entry-date">Date</label>
                    <input
                      id="entry-date"
                      type="date"
                      required
                      value={newDate}
                      onChange={e => setNewDate(e.target.value)}
                      className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#9BA89D]" htmlFor="entry-desc">Description</label>
                  <input
                    id="entry-desc"
                    type="text"
                    value={newDesc}
                    onChange={e => setNewDesc(e.target.value)}
                    placeholder="e.g. Bought 2 bags of Basmati seed"
                    className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />
                </div>

                <div className="pt-4 flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-5 py-2.5 rounded-xl text-sm font-medium border border-white/[0.09] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8] transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-white transition-colors duration-200 active:scale-[0.97]"
                  >
                    Record Entry
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
