'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cropService } from '@/lib/api';
import {
  Calendar as CalendarIcon,
  Plus,
  Bell,
  BellOff,
  ChevronLeft,
  ChevronRight,
  Info,
  Clock,
  X
} from 'lucide-react';

interface EventItem {
  id: string;
  title: string;
  type: 'Sowing' | 'Irrigation' | 'Fertilization' | 'Harvesting' | 'PestControl';
  date: number; // Day of month
  field: string;
  remindMe: boolean;
}

export default function CropCalendarPage() {
  const queryClient = useQueryClient();
  const [remindersGloballyActive, setRemindersGloballyActive] = useState(true);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<EventItem['type']>('Sowing');
  const [newDate, setNewDate] = useState(1);
  const [newField, setNewField] = useState('');
  const [newRemind, setNewRemind] = useState(true);

  // Queries
  const { data: rawEvents = [], isLoading } = useQuery({
    queryKey: ['cropCalendarEvents'],
    queryFn: () => cropService.getCalendarEvents(),
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (event: any) => cropService.createCalendarEvent(event),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cropCalendarEvents'] });
      setShowModal(false);
      // Reset form
      setNewTitle('');
      setNewType('Sowing');
      setNewDate(1);
      setNewField('');
      setNewRemind(true);
    },
  });

  // Update mutation (for reminder toggling)
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => cropService.updateCalendarEvent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cropCalendarEvents'] });
    },
  });

  // Map backend events to frontend items
  const events: EventItem[] = rawEvents.map((item: any) => {
    let type: EventItem['type'] = 'Sowing';
    if (item.event_type === 'irrigation') type = 'Irrigation';
    else if (item.event_type === 'fertilizer') type = 'Fertilization';
    else if (item.event_type === 'harvest') type = 'Harvesting';
    else if (item.event_type === 'pesticide') type = 'PestControl';

    const day = item.scheduled_date ? new Date(item.scheduled_date).getDate() : 1;

    return {
      id: item.id,
      title: item.notes || `${type} task for ${item.crop_name}`,
      type,
      date: day,
      field: item.crop_name || 'Fields',
      remindMe: item.sms_reminder
    };
  });

  // Calendar dates mock helper (July 2026: starts on Wednesday, 31 days)
  const daysInMonth = 31;
  const startOffset = 3; // Wednesday (Sunday is 0, Mon 1, Tue 2, Wed 3)
  const calendarCells: (number | null)[] = [];
  
  for (let i = 0; i < startOffset; i++) {
    calendarCells.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarCells.push(i);
  }

  const getEventBorderColor = (type: EventItem['type']) => {
    switch (type) {
      case 'Sowing': return 'border-amber-500';
      case 'Irrigation': return 'border-cyan-500';
      case 'Fertilization': return 'border-yellow-500';
      case 'Harvesting': return 'border-emerald-500';
      case 'PestControl': return 'border-rose-500';
    }
  };

  const getEventColor = (type: EventItem['type']) => {
    switch (type) {
      case 'Sowing': return 'bg-amber-500';
      case 'Irrigation': return 'bg-cyan-500';
      case 'Fertilization': return 'bg-yellow-500';
      case 'Harvesting': return 'bg-emerald-500';
      case 'PestControl': return 'bg-rose-500';
    }
  };

  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    // Map EventItem['type'] to backend CalendarEventTypeEnum
    const typeMap: Record<string, string> = {
      'Sowing': 'sowing',
      'Irrigation': 'irrigation',
      'Fertilization': 'fertilizer',
      'Harvesting': 'harvest',
      'PestControl': 'pesticide'
    };

    // Calculate scheduled date (using June/July 2026)
    const year = 2026;
    const month = 6; // July is index 6
    const scheduledDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(newDate).padStart(2, '0')}`;

    createMutation.mutate({
      crop_name: newField || 'General Crop',
      event_type: typeMap[newType] || 'other',
      scheduled_date: scheduledDateStr,
      notes: newTitle,
      sms_reminder: newRemind,
      field_area_acres: 2.0
    });
  };

  const toggleEventReminder = (id: string) => {
    const ev = events.find(e => e.id === id);
    if (!ev) return;
    updateMutation.mutate({
      id,
      data: { sms_reminder: !ev.remindMe }
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0A0F0D]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-t-2 border-transparent border-t-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 min-h-screen bg-[#0A0F0D]">
      {/* Page Header */}
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Schedule</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance flex items-center gap-2">
              <CalendarIcon className="w-6 h-6 text-emerald-400" aria-hidden="true" />
              Crop Operations Calendar
            </h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Schedule sowing, watering, chemical applications, and harvesting events</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setRemindersGloballyActive(!remindersGloballyActive)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors duration-200 border ${
                remindersGloballyActive
                  ? 'bg-emerald-500/[0.10] border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/[0.15]'
                  : 'bg-transparent border-white/[0.09] text-[#9BA89D] hover:border-white/[0.18] hover:text-[#F0EDE8]'
              }`}
            >
              {remindersGloballyActive ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
              <span>{remindersGloballyActive ? 'Reminders Active' : 'Reminders Off'}</span>
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Event</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar Grid */}
        <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.12] transition-colors duration-200 lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#F0EDE8] text-lg text-balance">July 2026</h3>
            <div className="flex gap-2">
              <button aria-label="Previous month" className="p-2 border border-white/[0.09] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8] rounded-lg transition-colors duration-200">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button aria-label="Next month" className="p-2 border border-white/[0.09] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8] rounded-lg transition-colors duration-200">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-semibold text-xs text-[#9BA89D] uppercase tracking-wider mb-2">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarCells.map((day, idx) => {
              const dayEvents = events.filter(e => e.date === day);
              const isToday = day === 15; // Mock today
              return (
                <div
                  key={idx}
                  className={`min-h-[6rem] p-2 border rounded-xl flex flex-col justify-start transition-colors duration-200 ${
                    day 
                      ? isToday 
                        ? 'bg-emerald-500/[0.05] border-emerald-500/40 ring-1 ring-emerald-500/20' 
                        : 'bg-[#141B15] border-white/[0.06] hover:border-white/[0.12]' 
                      : 'bg-transparent border-transparent'
                  }`}
                >
                  {day ? (
                    <>
                      <span className={`text-xs font-bold self-start tabular-nums mb-2 ${isToday ? 'text-emerald-400' : 'text-[#9BA89D]'}`}>
                        {day}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {dayEvents.map(ev => (
                          <div
                            key={ev.id}
                            className={`w-2 h-2 rounded-full ${getEventColor(ev.type)}`}
                            title={ev.title}
                          />
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Color Key Legend */}
          <div className="flex flex-wrap gap-4 pt-6 border-t border-white/[0.06] justify-center">
            {['Sowing', 'Irrigation', 'Fertilization', 'Harvesting', 'PestControl'].map(type => (
              <span key={type} className="text-[11px] font-bold text-[#9BA89D] flex items-center gap-2 uppercase tracking-wider">
                <span className={`w-2 h-2 rounded-full ${getEventColor(type as EventItem['type'])}`} />
                {type.replace('Control', ' Control')}
              </span>
            ))}
          </div>
        </div>

        {/* Schedule Task List Sidebar */}
        <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.12] transition-colors duration-200 flex flex-col h-full">
          <h3 className="font-bold text-[#F0EDE8] text-lg mb-4 text-balance">Tasks in July</h3>
          
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
            {events.sort((a,b)=>a.date - b.date).map(ev => (
              <div
                key={ev.id}
                className={`p-4 rounded-xl bg-[#141B15] border border-white/[0.06] border-l-4 ${getEventBorderColor(ev.type)} flex flex-col gap-3 hover:border-white/[0.12] transition-colors duration-200`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="font-semibold text-sm text-[#F0EDE8] text-pretty">{ev.title}</p>
                    <p className="text-xs text-[#9BA89D] flex items-center gap-1.5 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="tabular-nums">July {ev.date}, 2026</span> • {ev.field}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleEventReminder(ev.id)}
                    aria-label={ev.remindMe ? "Disable reminder" : "Enable reminder"}
                    className="p-1.5 hover:bg-white/[0.06] rounded-lg transition-colors duration-200 text-[#9BA89D] hover:text-[#F0EDE8]"
                  >
                    {ev.remindMe ? (
                      <Bell className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <BellOff className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-white/[0.06] flex items-start gap-3 bg-emerald-500/[0.05] border border-emerald-500/20 p-4 rounded-xl">
            <Info className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <p className="text-xs text-emerald-400/80 leading-relaxed text-pretty">
              Notifications are broadcasted to registered phone number <strong className="text-emerald-400 tabular-nums">+91 98XXX-XX104</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Add Event Modal */}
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
                <h4 className="font-bold text-lg text-[#F0EDE8] text-balance">Schedule New Task</h4>
                <button
                  onClick={() => setShowModal(false)}
                  aria-label="Close modal"
                  className="p-2 text-[#9BA89D] hover:text-[#F0EDE8] hover:bg-white/[0.06] rounded-full transition-colors duration-200"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleAddEventSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#9BA89D]" htmlFor="event-title">Task Title</label>
                  <input
                    id="event-title"
                    type="text"
                    required
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="e.g. Apply NPK Fertilizer"
                    className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#9BA89D]" htmlFor="event-type">Activity Type</label>
                    <select
                      id="event-type"
                      value={newType}
                      onChange={e => setNewType(e.target.value as any)}
                      className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200 appearance-none"
                    >
                      <option value="Sowing">Sowing</option>
                      <option value="Irrigation">Irrigation</option>
                      <option value="Fertilization">Fertilization</option>
                      <option value="Harvesting">Harvesting</option>
                      <option value="PestControl">Pest Control</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-[#9BA89D]" htmlFor="event-date">Day in July</label>
                    <input
                      id="event-date"
                      type="number"
                      min={1}
                      max={31}
                      required
                      value={newDate}
                      onChange={e => setNewDate(Number(e.target.value))}
                      className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200 tabular-nums"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-[#9BA89D]" htmlFor="event-field">Field / Area</label>
                  <input
                    id="event-field"
                    type="text"
                    value={newField}
                    onChange={e => setNewField(e.target.value)}
                    placeholder="e.g. North Field A, Fruit Patch"
                    className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="modal-remind"
                    checked={newRemind}
                    onChange={e => setNewRemind(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-500 bg-[#141B15] border-white/[0.09] focus:ring-emerald-500/20 focus:ring-offset-[#0F1510]"
                  />
                  <label htmlFor="modal-remind" className="text-sm font-medium text-[#F0EDE8] cursor-pointer">
                    Enable SMS reminder
                  </label>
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
                    Save Event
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
