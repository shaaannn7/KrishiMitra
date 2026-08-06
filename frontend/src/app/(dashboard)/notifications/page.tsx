'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Trash2,
  Check,
  AlertTriangle,
  CloudSun,
  TrendingUp,
  Landmark,
  Calendar,
  CheckCircle2
} from 'lucide-react';

interface SystemNotification {
  id: number;
  title: string;
  body: string;
  category: 'Weather' | 'Mandi' | 'Schemes' | 'Tasks';
  severity: 'Critical' | 'Advisory' | 'Info';
  date: string;
  read: boolean;
}

const initialNotifications: SystemNotification[] = [
  {
    id: 1,
    title: 'Yellow Rust Epidemic Alert',
    body: 'Agricultural departments report yellow rust spreading in adjacent blocks. Inspect fields immediately and keep Tilt fungicide sprays ready.',
    category: 'Weather',
    severity: 'Critical',
    date: 'Today, 09:00 AM',
    read: false
  },
  {
    id: 2,
    title: 'Wheat Mandi Price Peak',
    body: 'Wheat (Kanak) average price in Sahnewal Mandi increased by ₹45 to hit ₹2,275/quintal, up 2.0% this week.',
    category: 'Mandi',
    severity: 'Info',
    date: 'Today, 11:30 AM',
    read: true
  },
  {
    id: 3,
    title: 'PMFBY Kharif Registration Deadline',
    body: 'Kharif crop insurance registry under PM Fasal Bima Yojana is open. Register before July 15th to protect crops against rain failure.',
    category: 'Schemes',
    severity: 'Advisory',
    date: 'Yesterday, 04:00 PM',
    read: false
  },
  {
    id: 4,
    title: 'Calendar Task Reminder: Water North Fields',
    body: 'Your scheduled flood irrigation task for Paddy fields is due tomorrow at 06:00 AM. Check pump connections.',
    category: 'Tasks',
    severity: 'Info',
    date: '2 days ago',
    read: false
  },
  {
    id: 5,
    title: 'Urea Fertilizer Subsidy distribution',
    body: 'New fertilizer stock has arrived at cooperative societies. Carry your Soil Health Card to receive urea sacks.',
    category: 'Schemes',
    severity: 'Advisory',
    date: '3 days ago',
    read: true
  }
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<SystemNotification[]>(initialNotifications);
  const [selectedCat, setSelectedCat] = useState<'All' | 'Weather' | 'Mandi' | 'Schemes' | 'Tasks'>('All');

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const handleToggleRead = (id: number) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  const handleDeleteNotification = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to delete all alert logs?')) {
      setNotifications([]);
    }
  };

  const getIcon = (cat: SystemNotification['category'], sev: SystemNotification['severity']) => {
    if (sev === 'Critical') return <AlertTriangle className="w-5 h-5" />;
    
    switch (cat) {
      case 'Weather': return <CloudSun className="w-5 h-5" />;
      case 'Mandi': return <TrendingUp className="w-5 h-5" />;
      case 'Schemes': return <Landmark className="w-5 h-5" />;
      case 'Tasks': return <Calendar className="w-5 h-5" />;
    }
  };

  const getIconColorClass = (cat: SystemNotification['category'], sev: SystemNotification['severity']) => {
    if (sev === 'Critical') return 'bg-rose-500/[0.10] text-rose-400 border-rose-500/20';
    switch (cat) {
      case 'Weather': return 'bg-sky-500/[0.10] text-sky-400 border-sky-500/20';
      case 'Mandi': return 'bg-emerald-500/[0.10] text-emerald-400 border-emerald-500/20';
      case 'Schemes': return 'bg-amber-500/[0.10] text-amber-400 border-amber-500/20';
      case 'Tasks': return 'bg-indigo-500/[0.10] text-indigo-400 border-indigo-500/20';
    }
  };

  const filteredNotifications = notifications.filter(n => {
    return selectedCat === 'All' || n.category === selectedCat;
  });

  return (
    <div className="space-y-6 pb-12 min-h-screen bg-[#0A0F0D]">
      {/* Title */}
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Inbox</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Alerts & Notifications Log</h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Stay updated with weather changes, pest alerts, and market prices</p>
          </div>
          
          <div className="flex gap-3">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="flex items-center gap-2 border border-white/[0.09] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8] rounded-xl px-4 py-2.5 text-sm font-medium transition-colors duration-200"
              >
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              onClick={handleClearAll}
              className="flex items-center gap-2 border border-rose-500/30 hover:border-rose-500/60 hover:bg-rose-500/10 text-rose-400 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors duration-200"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Logs</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stream */}
        <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 lg:col-span-2 space-y-5 hover:border-white/[0.12] transition-colors duration-200">
          <div className="flex justify-between items-center border-b border-white/[0.06] pb-4">
            <h3 className="font-bold text-[#F0EDE8] text-lg text-balance">Alert Timeline</h3>
            <span className="inline-flex items-center gap-1 bg-white/[0.03] text-[#9BA89D] border border-white/[0.06] rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums">
              {unreadCount} unread
            </span>
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 border-b border-white/[0.06] custom-scrollbar">
            {['All', 'Weather', 'Mandi', 'Schemes', 'Tasks'].map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat as any)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors duration-200 border ${
                  selectedCat === cat
                    ? 'bg-emerald-500/[0.10] border-emerald-500/20 text-emerald-400'
                    : 'bg-transparent border-white/[0.09] text-[#9BA89D] hover:border-white/[0.18] hover:text-[#F0EDE8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Stream timeline list */}
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map(notif => (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ ease: 'easeOut', duration: 0.2 }}
                    onClick={() => handleToggleRead(notif.id)}
                    className={`p-4 rounded-xl border flex items-start gap-4 cursor-pointer transition-colors duration-200 ${
                      notif.read ? 'bg-[#141B15] border-white/[0.06] hover:border-white/[0.12]' : 'bg-[#141B15] border-white/[0.06] border-l-2 !border-l-emerald-500 hover:border-white/[0.12]'
                    }`}
                  >
                    {/* Circle icon */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 ${getIconColorClass(notif.category, notif.severity)}`}>
                      {getIcon(notif.category, notif.severity)}
                    </div>

                    {/* Text Details */}
                    <div className="flex-1 text-sm space-y-1">
                      <div className="flex justify-between items-center gap-2 mb-1">
                        <span className="text-[11px] text-[#5C6B5F] font-medium tabular-nums uppercase tracking-wide">{notif.date}</span>
                        <div className="flex items-center gap-2">
                          {!notif.read && (
                            <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                          )}
                          <button
                            onClick={(e) => handleDeleteNotification(notif.id, e)}
                            aria-label="Remove notification"
                            className="p-1.5 text-[#5C6B5F] hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-colors duration-200"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <h4 className={`font-bold text-balance ${notif.read ? 'text-[#9BA89D]' : 'text-[#F0EDE8]'}`}>
                        {notif.title}
                      </h4>
                      <p className={`text-xs text-pretty ${notif.read ? 'text-[#5C6B5F]' : 'text-[#9BA89D]'}`}>
                        {notif.body}
                      </p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="py-12 flex flex-col items-center justify-center text-[#9BA89D] text-sm">
                  <div className="w-16 h-16 rounded-full bg-white/[0.03] flex items-center justify-center border border-white/[0.06] mb-4">
                    <Bell className="w-8 h-8 text-[#5C6B5F]" />
                  </div>
                  <span className="font-medium text-[#F0EDE8]">All caught up!</span>
                  <span className="mt-1">No notifications in this category.</span>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Sidebar Info alerts summary details */}
        <div className="space-y-6">
          <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.12] transition-colors duration-200">
            <h3 className="font-bold text-[#F0EDE8] text-lg mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Status Summary</span>
            </h3>

            <div className="space-y-4 text-sm leading-relaxed text-[#9BA89D] text-pretty">
              <p>
                Regional broadcasts are targeted to Ludhiana District, Punjab state. SMS alerts are currently linked to <strong className="text-[#F0EDE8] tabular-nums">+91 98XXX-XX104</strong>.
              </p>
              <p>
                To customize the threshold details of Mandi price changes or weather warnings, adjust your notification switches in your profile panel.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
