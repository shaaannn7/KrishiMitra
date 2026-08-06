'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  ThumbsUp,
  Plus,
  Tag,
  CheckCircle,
  X,
  Search,
  Sparkles,
  MapPin
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ForumThread {
  id: number;
  title: string;
  body: string;
  author: string;
  avatar: string;
  location: string;
  tag: string;
  votes: number;
  commentsCount: number;
  date: string;
  hasVoted?: boolean;
  isVerified?: boolean;
}

const initialThreads: ForumThread[] = [
  {
    id: 1,
    title: 'How to apply Propiconazole for yellow rust in Wheat crop? My crop is 45 days old.',
    body: 'Noticeable yellow striping starting in the south field patches. Is it safe to spray now or should I wait for dry wind conditions tomorrow? I have already watered the field yesterday.',
    author: 'Gurpreet Singh',
    avatar: 'GS',
    location: 'Punjab',
    tag: 'Disease',
    votes: 24,
    commentsCount: 7,
    date: '2h ago',
    hasVoted: false,
    isVerified: true,
  },
  {
    id: 2,
    title: 'Basmati Rice price expectations in Khanna Mandi this season?',
    body: 'Heard exports might increase. Last season average was ₹3,850/quintal. What varieties are looking best in terms of buyers arriving early?',
    author: 'Satnam Dhillon',
    avatar: 'SD',
    location: 'Punjab',
    tag: 'Market',
    votes: 38,
    commentsCount: 14,
    date: '5h ago',
    hasVoted: true,
  },
  {
    id: 3,
    title: 'DAP fertilizer shortage - any good organic alternatives for potato planting?',
    body: 'The local societies are out of DAP again. Looking for bio-fertilizer mixes or alternative combinations to maintain tuber size and yield. Soil test showed slight phosphorus deficiency.',
    author: 'Rajiv Kumar',
    avatar: 'RK',
    location: 'UP',
    tag: 'Fertilizer',
    votes: 12,
    commentsCount: 3,
    date: '1d ago',
    hasVoted: false,
  },
  {
    id: 4,
    title: 'IMD forecasting unseasonal rain next week. Should I delay harvesting mustard?',
    body: 'Pods are almost 80% brown, but moisture is still a bit high. If I cut now and leave in field, risk of rotting. If I leave standing, risk of shattering from heavy rain. Suggestions?',
    author: 'Amit Patel',
    avatar: 'AP',
    location: 'Gujarat',
    tag: 'Weather',
    votes: 45,
    commentsCount: 21,
    date: '2d ago',
    hasVoted: false,
    isVerified: true,
  },
  {
    id: 5,
    title: 'New tractor subsidy (SMAM) application timeline?',
    body: 'When does the portal open for the next financial year for the 45HP tractor category? Last time the quota filled up in 2 hours.',
    author: 'Harpreet Kaur',
    avatar: 'HK',
    location: 'Haryana',
    tag: 'Subsidy',
    votes: 19,
    commentsCount: 6,
    date: '3d ago',
    hasVoted: false,
  }
];

export default function CommunityPage() {
  const [threads, setThreads] = useState<ForumThread[]>(initialThreads);
  const [activeTab, setActiveTab] = useState<'Trending' | 'Latest' | 'Unanswered'>('Trending');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newTag, setNewTag] = useState('Disease');

  const availableTags = ['Disease', 'Market', 'Weather', 'Fertilizer', 'Subsidy'];

  const toggleVote = (id: number) => {
    setThreads(prev =>
      prev.map(t => {
        if (t.id === id) {
          return {
            ...t,
            votes: t.hasVoted ? t.votes - 1 : t.votes + 1,
            hasVoted: !t.hasVoted
          };
        }
        return t;
      })
    );
  };

  const handlePost = () => {
    if (!newTitle.trim() || !newBody.trim()) return;

    const post: ForumThread = {
      id: Date.now(),
      title: newTitle.trim(),
      body: newBody.trim(),
      author: 'You',
      avatar: 'U',
      location: 'Local',
      tag: newTag,
      votes: 1,
      commentsCount: 0,
      date: 'Just now',
      hasVoted: true
    };

    setThreads([post, ...threads]);
    setNewTitle('');
    setNewBody('');
    setIsComposeOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0A0F0D] text-[#F0EDE8] pb-24">
      
      {/* Page Header */}
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-3xl mx-auto flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Forum</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Expert Community</h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Connect with verified experts and fellow farmers across India.</p>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-8">
        
        {/* Compose Area (Collapsible) */}
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {isComposeOpen ? (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-[#0F1510] rounded-2xl border border-white/[0.06] hover:border-white/[0.12] transition-colors duration-200 p-5 space-y-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium text-[#F0EDE8] text-balance">Ask a Question</h3>
                    <button onClick={() => setIsComposeOpen(false)} className="text-[#9BA89D] hover:text-[#F0EDE8] transition-colors duration-200 p-1" aria-label="Close compose">
                      <X className="size-5" />
                    </button>
                  </div>
                  
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Question title..."
                    className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-3 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
                  />

                  <textarea
                    value={newBody}
                    onChange={(e) => setNewBody(e.target.value)}
                    placeholder="Share knowledge with the farming community..."
                    rows={4}
                    className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-3 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200 resize-none"
                  />
                  
                  <div className="flex flex-wrap gap-2">
                    {availableTags.map(tag => (
                      <button
                        key={tag}
                        onClick={() => setNewTag(tag)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 border",
                          newTag === tag 
                            ? "bg-emerald-500/[0.10] border-emerald-500/20 text-emerald-400" 
                            : "bg-[#141B15] border-white/[0.09] text-[#9BA89D] hover:text-[#F0EDE8]"
                        )}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handlePost}
                      disabled={!newTitle.trim() || !newBody.trim()}
                      className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-6 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Post Question
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {/* Feed Tabs */}
        <div className="flex gap-6 border-b border-white/[0.09]">
          {(['Trending', 'Latest', 'Unanswered'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "pb-3 text-sm font-medium transition-colors duration-200 relative",
                activeTab === tab ? "text-[#F0EDE8]" : "text-[#9BA89D] hover:text-[#F0EDE8]"
              )}
            >
              {tab}
              {activeTab === tab && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500"
                />
              )}
            </button>
          ))}
        </div>

        {/* Post Cards */}
        <div className="space-y-4">
          {threads.map((thread) => (
            <div key={thread.id} className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200">
              {/* Top row */}
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-full bg-gradient-to-br from-[#141B15] to-[#1A2219] border border-white/[0.09] flex items-center justify-center text-sm font-semibold text-[#F0EDE8] shrink-0">
                    {thread.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[#F0EDE8] text-sm">{thread.author}</span>
                      {thread.isVerified && (
                        <CheckCircle className="size-3.5 text-emerald-500" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#5C6B5F] tabular-nums">
                      <span>{thread.date}</span>
                      <span>·</span>
                      <span className="flex items-center gap-0.5">
                        <MapPin className="size-3" />
                        {thread.location}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 bg-emerald-500/[0.10] text-emerald-400 border border-emerald-500/20 rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider shrink-0">
                  {thread.tag}
                </span>
              </div>

              {/* Content */}
              <div className="mb-4">
                <h3 className="text-base font-semibold text-[#F0EDE8] text-balance mb-1.5 leading-snug">{thread.title}</h3>
                <p className="text-sm text-[#9BA89D] line-clamp-2 text-pretty leading-relaxed">
                  {thread.body}
                </p>
              </div>

              {/* Bottom row */}
              <div className="flex items-center gap-4 border-t border-white/[0.06] pt-4">
                <button
                  onClick={() => toggleVote(thread.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors duration-200 border",
                    thread.hasVoted
                      ? "bg-emerald-500/[0.10] border-emerald-500/20 text-emerald-400"
                      : "bg-[#141B15] border-transparent text-[#9BA89D] hover:bg-white/[0.06]"
                  )}
                >
                  <ThumbsUp className={cn("size-4", thread.hasVoted && "fill-emerald-400/20")} />
                  <span className="tabular-nums">{thread.votes}</span>
                </button>

                <button className="flex items-center gap-1.5 bg-[#141B15] px-3 py-1.5 rounded-full text-sm font-medium text-[#9BA89D] hover:text-[#F0EDE8] hover:bg-white/[0.06] transition-colors duration-200">
                  <MessageSquare className="size-4" />
                  <span className="tabular-nums">{thread.commentsCount}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAB (Mobile optimized) */}
      {!isComposeOpen && (
        <button
          onClick={() => setIsComposeOpen(true)}
          className="fixed bottom-6 right-6 md:bottom-10 md:right-10 size-14 rounded-full bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center hover:bg-emerald-400 hover:scale-105 active:scale-95 transition-all z-40"
          aria-label="New post"
        >
          <Plus className="size-6" />
        </button>
      )}
    </div>
  );
}
