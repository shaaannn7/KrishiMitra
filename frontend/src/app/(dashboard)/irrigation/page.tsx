'use client';

import React, { useState } from 'react';
import {
  Droplets,
  Power,
  Calendar,
  AlertCircle,
  TrendingUp,
  Clock,
  CheckCircle,
  Plus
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

interface ScheduleItem {
  id: number;
  field: string;
  method: 'Drip' | 'Sprinkler' | 'Flood';
  time: string;
  volume: string;
  status: 'Scheduled' | 'Completed';
}

const consumptionData = [
  { week: 'Week 1', Drip: 12000, Flood: 45000, Sprinkler: 22000 },
  { week: 'Week 2', Drip: 15000, Flood: 42000, Sprinkler: 20000 },
  { week: 'Week 3', Drip: 11000, Flood: 55000, Sprinkler: 26000 },
  { week: 'Week 4', Drip: 14000, Flood: 48000, Sprinkler: 21000 }
];

const initialSchedules: ScheduleItem[] = [
  { id: 1, field: 'North Paddy Fields A', method: 'Flood', time: 'Tomorrow, 06:00 AM', volume: '15,000 Liters', status: 'Scheduled' },
  { id: 2, field: 'Orchard Patch B', method: 'Drip', time: 'June 24, 05:00 PM', volume: '2,500 Liters', status: 'Scheduled' },
  { id: 3, field: 'Vegetable Gardens', method: 'Sprinkler', time: 'June 25, 08:30 AM', volume: '5,000 Liters', status: 'Scheduled' }
];

export default function IrrigationPage() {
  const [pumpOn, setPumpOn] = useState(false);
  const [schedules, setSchedules] = useState<ScheduleItem[]>(initialSchedules);
  
  const [logField, setLogField] = useState('');
  const [logMethod, setLogMethod] = useState<'Drip' | 'Sprinkler' | 'Flood'>('Drip');
  const [logVolume, setLogVolume] = useState('');

  const togglePump = () => {
    setPumpOn(!pumpOn);
  };

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logField.trim() || !logVolume.trim()) return;

    const newSched: ScheduleItem = {
      id: Date.now(),
      field: logField,
      method: logMethod,
      time: 'Scheduled (Today)',
      volume: logVolume,
      status: 'Scheduled'
    };

    setSchedules([...schedules, newSched]);
    setLogField('');
    setLogVolume('');
  };

  return (
    <div className="min-h-screen bg-[#0A0F0D]">
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Water Management</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Smart Irrigation</h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Monitor soil hydration status, pump operation, and schedule water conservation maps</p>
          </div>
          <button onClick={() => {
            document.getElementById('schedule-form')?.scrollIntoView({ behavior: 'smooth' });
          }} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Schedule</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Pump Control */}
          <div className={`bg-[#0F1510] border ${pumpOn ? 'border-emerald-500/40' : 'border-white/[0.06] hover:border-white/[0.12]'} rounded-2xl p-5 transition-colors duration-200 flex flex-col justify-between col-span-1`}>
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className={`inline-flex items-center gap-1 border rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  pumpOn ? 'bg-emerald-500/[0.10] text-emerald-400 border-emerald-500/20' : 'bg-white/[0.03] text-[#9BA89D] border-white/[0.06]'
                }`}>
                  Borewell #1
                </span>
                <Power className={`w-4 h-4 ${pumpOn ? 'text-emerald-500' : 'text-[#5C6B5F]'}`} aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-[#F0EDE8] text-balance">Remote Pump</h3>
              <p className={`text-sm text-pretty mt-1 ${pumpOn ? 'text-emerald-400' : 'text-[#9BA89D]'}`}>
                {pumpOn ? 'Pump active. Flow rate: 45L/min.' : 'Pump idle. Grid power available.'}
              </p>
            </div>

            <div className="my-8 flex justify-center">
              <button
                onClick={togglePump}
                aria-label={pumpOn ? "Turn off pump" : "Turn on pump"}
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                  pumpOn
                    ? 'bg-emerald-500 text-white shadow-[0_0_24px_rgba(16,185,129,0.4)] scale-105'
                    : 'bg-[#141B15] text-[#5C6B5F] border border-white/[0.09] hover:border-white/[0.18] hover:text-[#F0EDE8]'
                }`}
              >
                <Power className="w-8 h-8" aria-hidden="true" />
              </button>
            </div>

            <div className="flex justify-between items-center text-xs pt-4 border-t border-white/[0.06] font-medium text-[#9BA89D]">
              <span>State: <span className={pumpOn ? 'text-emerald-400' : ''}>{pumpOn ? 'ACTIVE' : 'IDLE'}</span></span>
              <span className="tabular-nums">415V (3-Phase)</span>
            </div>
          </div>

          {/* Soil Moisture Metrics */}
          <div className="col-span-1 lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[#9BA89D] text-sm font-medium">Paddy field A (Clayey)</span>
                  <Droplets className="w-5 h-5 text-[#5C6B5F]" aria-hidden="true" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-[#F0EDE8] tabular-nums">42</span>
                  <span className="text-[#9BA89D] text-sm">%</span>
                </div>
              </div>
              <div className="mt-6 w-full bg-[#141B15] rounded-full h-1 border border-white/[0.06]">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '42%' }}></div>
              </div>
            </div>

            <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[#9BA89D] text-sm font-medium">Orchard Patch B (Loam)</span>
                  <Droplets className="w-5 h-5 text-[#5C6B5F]" aria-hidden="true" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-[#F0EDE8] tabular-nums">24</span>
                  <span className="text-[#9BA89D] text-sm">%</span>
                </div>
              </div>
              <div className="mt-6 w-full bg-[#141B15] rounded-full h-1 border border-white/[0.06]">
                <div className="bg-[#F59E0B] h-full rounded-full" style={{ width: '24%' }}></div>
              </div>
            </div>

            <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3">
                <AlertCircle className="w-5 h-5 text-[#F59E0B]" aria-hidden="true" />
              </div>
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[#9BA89D] text-sm font-medium">Veg Gardens (Sandy)</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-[#F0EDE8] tabular-nums">12</span>
                  <span className="text-[#9BA89D] text-sm">%</span>
                </div>
              </div>
              <div className="mt-6 w-full bg-[#141B15] rounded-full h-1 border border-white/[0.06]">
                <div className="bg-[#F59E0B] h-full rounded-full" style={{ width: '12%' }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart */}
          <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200 flex flex-col">
            <h3 className="text-[#F0EDE8] font-bold text-lg mb-6 flex items-center gap-2 text-balance">
              <TrendingUp className="w-5 h-5 text-emerald-500" aria-hidden="true" />
              <span>Weekly Volume (Liters)</span>
            </h3>
            <div className="h-64 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={consumptionData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="week" stroke="#9BA89D" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9BA89D" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                    contentStyle={{ backgroundColor: '#0F1510', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '12px', color: '#F0EDE8' }}
                  />
                  <Bar dataKey="Drip" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Sprinkler" fill="#047857" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Flood" fill="rgba(255,255,255,0.1)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Schedule */}
          <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200">
            <h3 className="text-[#F0EDE8] font-bold text-lg mb-6 flex items-center gap-2 text-balance">
              <Calendar className="w-5 h-5 text-emerald-500" aria-hidden="true" />
              <span>Upcoming Schedules</span>
            </h3>
            
            <div className="space-y-3">
              {schedules.map(sched => (
                <div key={sched.id} className="bg-[#141B15] border border-white/[0.06] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:border-white/[0.12]">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="inline-flex items-center gap-1 bg-emerald-500/[0.10] text-emerald-400 border border-emerald-500/20 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
                        {sched.method}
                      </span>
                      {sched.status === 'Completed' ? (
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-[#5C6B5F]" aria-hidden="true" />
                      )}
                    </div>
                    <p className="font-medium text-[#F0EDE8] text-sm">{sched.field}</p>
                    <p className="text-xs text-[#9BA89D] mt-0.5 flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      {sched.time}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-[#F0EDE8] tabular-nums">{sched.volume}</p>
                    <p className="text-[10px] text-[#5C6B5F] uppercase tracking-wider mt-0.5">Est. Volume</p>
                  </div>
                </div>
              ))}
            </div>

            <div id="schedule-form" className="mt-6 pt-6 border-t border-white/[0.06]">
              <h4 className="text-sm font-semibold text-[#F0EDE8] mb-4 text-balance">Add New Schedule</h4>
              <form onSubmit={handleAddSchedule} className="space-y-4">
                <div>
                  <label htmlFor="logField" className="text-xs font-medium text-[#9BA89D] block mb-1.5">Field / Crop Area</label>
                  <input
                    id="logField"
                    type="text"
                    required
                    value={logField}
                    onChange={e => setLogField(e.target.value)}
                    placeholder="e.g. North Field A"
                    className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="logMethod" className="text-xs font-medium text-[#9BA89D] block mb-1.5">Method</label>
                    <select
                      id="logMethod"
                      value={logMethod}
                      onChange={e => setLogMethod(e.target.value as any)}
                      className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200 appearance-none"
                    >
                      <option value="Drip">Drip</option>
                      <option value="Sprinkler">Sprinkler</option>
                      <option value="Flood">Flood</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="logVolume" className="text-xs font-medium text-[#9BA89D] block mb-1.5">Volume</label>
                    <input
                      id="logVolume"
                      type="text"
                      required
                      value={logVolume}
                      onChange={e => setLogVolume(e.target.value)}
                      placeholder="e.g. 5,000 L"
                      className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200 tabular-nums"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full flex justify-center items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Create Schedule</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

