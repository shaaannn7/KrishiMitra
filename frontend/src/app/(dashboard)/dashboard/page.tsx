'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, Variants } from 'framer-motion';
import { useTranslation } from '@/i18n/translations';
import { cn } from '@/lib/utils';
import {
  CloudSun,
  Bot,
  Camera,
  Calendar,
  Sparkles,
  TrendingUp,
  CheckSquare,
  Square,
  Sprout,
  Award,
  ChevronRight,
  ArrowRight,
  Droplets,
  Wind,
  Sun
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';

const chartData = [
  { day: 'Mon', price: 2280 },
  { day: 'Tue', price: 2310 },
  { day: 'Wed', price: 2290 },
  { day: 'Thu', price: 2340 },
  { day: 'Fri', price: 2320 },
  { day: 'Sat', price: 2350 },
  { day: 'Sun', price: 2350 }
];

const mandiItems = [
  { crop: 'Wheat', price: '₹2,350', change: '+2.4%', up: true },
  { crop: 'Basmati Rice', price: '₹4,120', change: '+3.1%', up: true },
  { crop: 'Cotton', price: '₹6,480', change: '+1.8%', up: true },
  { crop: 'Maize', price: '₹1,950', change: '+0.9%', up: true },
  { crop: 'Soybean', price: '₹4,380', change: '+4.2%', up: true }
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.4, ease: 'easeOut' } 
  }
};

export default function DashboardPage() {
  const { t, language, setLanguage } = useTranslation();
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Water North paddy field (2.5 acres)', done: false, time: '08:00 AM' },
    { id: 2, text: 'Apply Organic Bio-NPK Booster spray', done: true, time: '11:30 AM' },
    { id: 3, text: 'Inspect South Wheat plot for Rust spots', done: false, time: '04:00 PM' }
  ]);
  const [newTaskText, setNewTaskText] = useState('');

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: newTaskText.trim(), done: false, time: 'Today' }]);
    setNewTaskText('');
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Overview</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Farm Dashboard</h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Manage your crops, tasks, and alerts.</p>
          </div>
        </div>
      </header>

      {/* Section 1: Hero Greeting Strip */}
      <motion.div variants={itemVariants} className="bg-gradient-to-br from-emerald-950/40 via-[#0F1510] to-[#0F1510] border border-white/[0.09] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-white/[0.12] transition-colors duration-200">
        <div className="flex items-center gap-6">
          <div className="relative size-20 shrink-0 flex items-center justify-center">
            <svg className="absolute inset-0 size-full -rotate-90 text-white/5" viewBox="0 0 36 36">
              <path strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
            </svg>
            <svg className="absolute inset-0 size-full -rotate-90 text-emerald-500" viewBox="0 0 36 36">
              <path strokeDasharray="87, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <div className="text-xl font-bold text-[#F0EDE8] tabular-nums">87</div>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Good Morning, Ramesh 👋</h1>
            <p className="text-sm text-[#9BA89D] mt-1">Patel Farm · Ludhiana, Punjab · 5.5 acres</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="bg-[#141B15] rounded-xl p-3 flex items-center gap-3 border border-white/[0.06] shrink-0">
            <CloudSun className="size-8 text-sky-500" />
            <div>
              <div className="text-[#F0EDE8] font-bold text-lg tabular-nums">
                28°C <span className="text-sm font-normal text-[#9BA89D] ml-1">Partly Cloudy</span>
              </div>
              <div className="inline-flex items-center gap-1 bg-sky-500/[0.10] text-sky-400 border border-sky-500/20 rounded-full px-2.5 py-0.5 text-xs font-medium mt-1">
                Rain in 2 days
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {[ 
              { icon: Bot, name: 'AI Chat', color: 'text-emerald-500' }, 
              { icon: Camera, name: 'Scanner', color: 'text-[#F0EDE8]' }, 
              { icon: TrendingUp, name: 'Mandi', color: 'text-amber-500' }, 
              { icon: Calendar, name: 'Calendar', color: 'text-sky-500' } 
            ].map((Act, idx) => (
              <button key={idx} aria-label={Act.name} className="size-12 rounded-xl bg-[#141B15] border border-white/[0.06] flex items-center justify-center hover:bg-[#1A2219] transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/50">
                <Act.icon className={cn("size-5", Act.color)} />
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Section 2: AI Copilot Banner */}
      <motion.div variants={itemVariants} className="bg-[#0F1510] rounded-xl p-4 border border-white/[0.09] border-l-2 border-l-emerald-500 shadow-sm">
        <div className="text-[10px] uppercase tracking-widest text-[#5C6B5F] font-bold mb-2">AI Copilot</div>
        <h2 className="text-lg font-semibold text-[#F0EDE8] flex items-center gap-2 mb-3">
          <Sparkles className="size-5 text-emerald-500" /> Today's Insights
        </h2>
        <div className="space-y-3">
          <div className="flex items-start gap-3 group cursor-pointer bg-[#141B15] p-3 rounded-lg border border-transparent hover:border-white/[0.06] transition-colors">
            <Droplets className="size-4 text-sky-500 mt-0.5 shrink-0" />
            <p className="text-sm text-[#9BA89D] flex-1 group-hover:text-[#F0EDE8] transition-colors">
              🌾 Your wheat field may require irrigation tomorrow — soil moisture at 28%
            </p>
            <ArrowRight className="size-4 text-[#5C6B5F] group-hover:text-emerald-500 transition-colors shrink-0" />
          </div>
          <div className="flex items-start gap-3 group cursor-pointer bg-[#141B15] p-3 rounded-lg border border-transparent hover:border-white/[0.06] transition-colors">
            <TrendingUp className="size-4 text-amber-500 mt-0.5 shrink-0" />
            <p className="text-sm text-[#9BA89D] flex-1 group-hover:text-[#F0EDE8] transition-colors">
              💰 Cotton prices increased 4.2% — consider selling before Thursday
            </p>
            <ArrowRight className="size-4 text-[#5C6B5F] group-hover:text-emerald-500 transition-colors shrink-0" />
          </div>
          <div className="flex items-start gap-3 group cursor-pointer bg-[#141B15] p-3 rounded-lg border border-transparent hover:border-white/[0.06] transition-colors">
            <CloudSun className="size-4 text-sky-500 mt-0.5 shrink-0" />
            <p className="text-sm text-[#9BA89D] flex-1 group-hover:text-[#F0EDE8] transition-colors">
              🌧 Rain expected in 2 days — skip today's scheduled spray
            </p>
            <ArrowRight className="size-4 text-[#5C6B5F] group-hover:text-emerald-500 transition-colors shrink-0" />
          </div>
        </div>
      </motion.div>

      {/* Section 3: Mandi Price Ticker */}
      <motion.div variants={itemVariants}>
        <h3 className="text-sm font-semibold text-[#5C6B5F] uppercase tracking-wider mb-3 px-1">Market Intelligence</h3>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
          {mandiItems.map((item, idx) => (
             <motion.div 
               whileHover={{ y: -2 }} 
               transition={{ duration: 0.2 }}
               key={idx} 
               className="bg-[#141B15] rounded-xl p-3 min-w-[140px] border border-white/[0.06] shrink-0 hover:border-white/[0.09] cursor-pointer"
             >
                <div className="text-sm text-[#F0EDE8] font-medium">{item.crop}</div>
                <div className="text-xl font-bold tabular-nums text-[#F0EDE8] mt-1">{item.price}</div>
                <div className={cn("text-xs font-semibold mt-1", item.up ? "text-emerald-500" : "text-red-500")}>
                  {item.change}
                </div>
                <svg className="w-full h-6 mt-2" viewBox="0 0 100 20" preserveAspectRatio="none">
                   <path 
                     d={item.up ? "M0,20 L25,15 L50,18 L75,5 L100,0" : "M0,0 L25,10 L50,8 L75,15 L100,20"} 
                     fill="none" 
                     stroke={item.up ? "#10B981" : "#EF4444"} 
                     strokeWidth="2" 
                     strokeLinecap="round" 
                     strokeLinejoin="round" 
                   />
                </svg>
             </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Section 4: Two-column grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Weather Card */}
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }} className="bg-[#0F1510] rounded-2xl p-5 border border-white/[0.09] flex flex-col shadow-sm hover:border-white/[0.14]">
          <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-2 text-[#F0EDE8] font-semibold">
               <CloudSun className="size-5 text-sky-500" /> Weather Intelligence
             </div>
             <div className="text-xs font-medium text-[#9BA89D] bg-white/5 px-2 py-1 rounded-md">Ludhiana</div>
          </div>
          <div className="flex items-end gap-3 mb-4">
             <div className="text-5xl font-bold text-[#F0EDE8] tabular-nums tracking-tighter">
               28°<span className="text-2xl text-[#9BA89D] font-normal">C</span>
             </div>
             <div className="text-[#9BA89D] mb-1 font-medium">Partly Cloudy</div>
          </div>
          <div className="bg-[#141B15] rounded-xl p-3 border border-white/[0.06] mb-4 text-sm text-[#9BA89D] text-pretty">
             <span className="text-emerald-500 font-semibold mr-1">AI Tip:</span>
             Based on weather forecast, skip irrigation today. Rain in 2 days will provide natural coverage.
          </div>
          <div className="grid grid-cols-4 gap-2 mb-4 text-center">
             <div className="bg-[#141B15] rounded-xl p-2 border border-white/[0.06]">
                <Droplets className="size-4 text-sky-500 mx-auto mb-1" />
                <div className="text-xs font-bold text-[#F0EDE8]">62%</div>
             </div>
             <div className="bg-[#141B15] rounded-xl p-2 border border-white/[0.06]">
                <Wind className="size-4 text-sky-500 mx-auto mb-1" />
                <div className="text-xs font-bold text-[#F0EDE8]">12km/h</div>
             </div>
             <div className="bg-[#141B15] rounded-xl p-2 border border-white/[0.06]">
                <Sun className="size-4 text-amber-500 mx-auto mb-1" />
                <div className="text-xs font-bold text-[#F0EDE8]">UV 6</div>
             </div>
             <div className="bg-[#141B15] rounded-xl p-2 border border-white/[0.06]">
                <CloudSun className="size-4 text-[#9BA89D] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#F0EDE8]">10km</div>
             </div>
          </div>
          <div className="mt-auto flex items-center justify-between text-xs text-[#9BA89D] border-t border-white/[0.06] pt-4">
             <div className="flex items-center gap-1.5"><Sun className="size-3.5 text-amber-500" /> Sunrise: 06:12 AM</div>
             <div className="flex items-center gap-1.5"><CloudSun className="size-3.5 text-amber-500" /> Sunset: 07:38 PM</div>
          </div>
        </motion.div>
        
        {/* Right: Daily Tasks Card */}
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }} className="bg-[#0F1510] rounded-2xl p-5 border border-white/[0.09] flex flex-col shadow-sm hover:border-white/[0.14]">
           <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-2 text-[#F0EDE8] font-semibold">
               <CheckSquare className="size-5 text-emerald-500" /> Daily Tasks
             </div>
             <div className="relative size-8 flex items-center justify-center shrink-0">
               <svg className="absolute inset-0 size-full -rotate-90 text-white/5" viewBox="0 0 36 36">
                 <path strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
               </svg>
               <svg className="absolute inset-0 size-full -rotate-90 text-emerald-500" viewBox="0 0 36 36">
                 <path 
                   strokeDasharray={`${(tasks.filter(t=>t.done).length/tasks.length)*100}, 100`} 
                   d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                   fill="none" 
                   stroke="currentColor" 
                   strokeWidth="4" 
                   strokeLinecap="round" 
                   className="transition-all duration-300 ease-out"
                 />
               </svg>
               <div className="text-[10px] font-bold text-[#F0EDE8] tabular-nums">
                 {tasks.filter(t=>t.done).length}/{tasks.length}
               </div>
             </div>
           </div>
           
           <div className="space-y-2 mb-4 flex-1 overflow-y-auto pr-1 scrollbar-none flex flex-col">
              {tasks.length === 0 ? (
                <div className="text-center py-8 text-sm text-[#5C6B5F] flex flex-col items-center justify-center gap-2 flex-1">
                  <Sprout className="size-8 text-emerald-500/30 animate-pulse" />
                  <span>All caught up! No tasks for today.</span>
                </div>
              ) : (
                tasks.map(task => (
                  <div 
                    key={task.id} 
                    onClick={() => toggleTask(task.id)} 
                    className={cn(
                      "p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-colors group", 
                      task.done ? "bg-[#141B15] border-white/[0.06] opacity-50" : "bg-[#141B15] border-white/[0.06] hover:border-white/[0.14]"
                    )}
                  >
                     <div className="flex items-center gap-3">
                        <div className={cn(
                          "size-5 rounded border flex items-center justify-center transition-colors shrink-0", 
                          task.done ? "bg-emerald-500 border-emerald-500 text-[#0F1510]" : "border-white/[0.14] group-hover:border-emerald-500 text-transparent"
                        )}>
                           <CheckSquare className="size-3.5" />
                        </div>
                        <div className={cn(
                          "text-sm text-pretty", 
                          task.done ? "text-[#9BA89D] line-through" : "text-[#F0EDE8]"
                        )}>
                          {task.text}
                        </div>
                     </div>
                     <div className="text-xs text-[#5C6B5F] font-medium tabular-nums ml-2 shrink-0">{task.time}</div>
                  </div>
                ))
              )}
           </div>
           
           <form onSubmit={addTask} className="flex gap-2 mt-auto">
              <input 
                value={newTaskText} 
                onChange={e => setNewTaskText(e.target.value)} 
                placeholder="Add a new task..." 
                className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-3 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200" 
              />
              <button 
                type="submit" 
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
              >
                Add
              </button>
           </form>
        </motion.div>
      </motion.div>

      {/* Section 5: Three-column grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card A: Crop Health */}
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }} className="bg-[#0F1510] rounded-2xl p-5 border border-white/[0.09] border-l-2 border-l-rose-500 flex flex-col items-center hover:border-white/[0.12] transition-colors duration-200">
          <div className="w-full flex items-center justify-between mb-6">
             <div className="flex items-center gap-2 text-[#F0EDE8] font-semibold">
               <Sprout className="size-5 text-emerald-500" /> Crop Health
             </div>
             <div className="inline-flex items-center gap-1 bg-emerald-500/[0.10] text-emerald-400 border border-emerald-500/20 rounded-full px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider">
               Optimal
             </div>
          </div>
          <div className="relative size-32 mb-6 flex items-center justify-center">
             <svg className="absolute inset-0 size-full -rotate-90 text-white/5" viewBox="0 0 36 36">
                 <path strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
             </svg>
             <svg className="absolute inset-0 size-full -rotate-90 text-emerald-500" viewBox="0 0 36 36">
                 <path strokeDasharray="86, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
             </svg>
             <div className="text-center">
                <div className="text-2xl font-bold text-[#F0EDE8] tabular-nums">86%</div>
                <div className="text-[10px] text-[#9BA89D] uppercase tracking-wider">Health</div>
             </div>
          </div>
          <div className="w-full grid grid-cols-3 gap-2">
             {[ 
               { label: 'Nitrogen', val: 72 }, 
               { label: 'Phosphorus', val: 45, color: 'text-amber-500' }, 
               { label: 'Potassium', val: 68 }
             ].map((n, idx) => (
                <div key={idx} className="bg-[#141B15] rounded-xl p-2 border border-white/[0.06] flex flex-col items-center">
                   <div className={cn("text-xs font-bold mb-1 tabular-nums", n.color || "text-[#F0EDE8]")}>{n.val}%</div>
                   <div className="text-[10px] text-[#5C6B5F] uppercase font-semibold">{n.label.substring(0, 1)}</div>
                </div>
             ))}
          </div>
        </motion.div>

        {/* Card B: Market Intelligence */}
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }} className="bg-[#0F1510] rounded-2xl p-5 border border-white/[0.09] flex flex-col shadow-sm hover:border-white/[0.14]">
          <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-2 text-[#F0EDE8] font-semibold">
               <TrendingUp className="size-5 text-amber-500" /> Market Intelligence
             </div>
          </div>
          <div className="mb-4">
             <div className="text-sm text-[#9BA89D]">Wheat</div>
             <div className="text-2xl font-bold text-[#F0EDE8] tabular-nums">
               ₹2,350<span className="text-sm font-normal text-[#5C6B5F]">/quintal</span>
             </div>
          </div>
          <div className="bg-[#141B15] rounded-2xl p-4 mb-4">
             <div className="h-[120px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={chartData}>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#141B15', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px' }} 
                        itemStyle={{ color: '#F0EDE8', fontWeight: 'bold' }} 
                        labelStyle={{ color: '#9BA89D', marginBottom: '4px', fontSize: '12px' }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="price" 
                        stroke="#10B981" 
                        strokeWidth={2} 
                        dot={false} 
                        activeDot={{ r: 4, fill: '#10B981', stroke: '#0F1510', strokeWidth: 2 }} 
                      />
                   </LineChart>
                </ResponsiveContainer>
             </div>
          </div>
          <div className="mt-auto bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-semibold px-3 py-2 rounded-lg text-center uppercase tracking-wide">
             Sell Now — Price Peaked
          </div>
        </motion.div>

        {/* Card C: Government Schemes */}
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.2 }} className="bg-[#0F1510] rounded-2xl p-5 border border-white/[0.09] flex flex-col shadow-sm hover:border-white/[0.14]">
          <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-2 text-[#F0EDE8] font-semibold">
               <Award className="size-5 text-sky-500" /> Eligible Schemes
             </div>
          </div>
          <div className="space-y-3 flex-1">
             {[ 
               { name: 'PM-KISAN Samman Nidhi', match: '95%', desc: 'Income support of ₹6000/year in 3 equal installments.' }, 
               { name: 'Kisan Credit Card (KCC)', match: '88%', desc: 'Adequate and timely credit support from banking system.' }
             ].map((scheme, idx) => (
                <div key={idx} className="bg-[#141B15] rounded-xl p-3 border border-white/[0.06]">
                   <div className="flex items-start justify-between mb-1 gap-2">
                      <div className="text-sm font-semibold text-[#F0EDE8] text-balance">{scheme.name}</div>
                      <div className="inline-flex items-center gap-1 bg-emerald-500/[0.10] text-emerald-400 border border-emerald-500/20 rounded-full px-2.5 py-0.5 text-xs font-medium shrink-0">
                        {scheme.match} Match
                      </div>
                   </div>
                   <div className="text-xs text-[#9BA89D] mb-3 line-clamp-1">{scheme.desc}</div>
                   <button className="text-xs font-semibold text-emerald-500 hover:text-[#F0EDE8] transition-colors focus:outline-none">
                     Apply Now →
                   </button>
                </div>
             ))}
          </div>
          <button className="w-full mt-3 text-xs font-semibold text-[#9BA89D] hover:text-[#F0EDE8] transition-colors pt-3 border-t border-white/[0.06] text-center focus:outline-none">
             View All Schemes
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
