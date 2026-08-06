'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { aiAssistantService } from '@/lib/api';
import { useTranslation } from '@/i18n/translations';
import { Bot, Send, Mic, MicOff, Camera, ArrowRight, Sprout, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

const quickPrompts = [
  'Wheat disease cure',
  'Urea calculator',
  'Rain forecast impact',
  'Best selling time',
  'Pest control'
];

export default function AiAssistantPage() {
  const { language, setLanguage } = useTranslation();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-1',
      sender: 'user',
      text: 'My wheat crop has small yellow powder spots on the leaves. What should I do?',
      timestamp: '10:00 AM'
    },
    {
      id: 'msg-2',
      sender: 'ai',
      text: 'Based on your description, this appears to be **Yellow Rust** (Stripe Rust), a common fungal disease in wheat. \n\nI recommend applying a fungicide like Propiconazole 25% EC at 200ml per acre mixed in 200 liters of water. Spray it as soon as the weather is clear (no rain expected for 24 hours). Keep monitoring the unaffected areas of your field.',
      timestamp: '10:01 AM'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputValue;
    if (!text.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const res = await aiAssistantService.chat(text, 'session-1', language || 'en');
      const aiReply = res?.content || 'I can help with that. Make sure to check the weather forecast before applying fertilizers or pesticides. Would you like a detailed schedule?';
      setMessages(prev => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: aiReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: 'Based on the latest data for your region, I suggest a balanced NPK application. Let me know if you need exact quantities per acre.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoiceRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      setTimeout(() => {
        setIsRecording(false);
        setInputValue('How much Urea fertilizer should I apply after rain?');
      }, 3000);
    }
  };

  const adjustTextareaHeight = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-theme(spacing.16))] sm:h-dvh bg-[#0A0F0D]">
      {/* Page Header */}
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06] shrink-0 sticky top-0 z-10 bg-[#0A0F0D]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">AI Assistant</p>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">
                KrishiMitra AI
              </h1>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">
              Agricultural Expert · Powered by AI
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-emerald-500/[0.10] text-emerald-400 border border-emerald-500/20 rounded-full px-2.5 py-0.5 text-xs font-medium">
              GPT-4o
            </span>
          </div>
        </div>
      </header>

      {/* Quick Prompt Chips */}
      <div className="shrink-0 bg-[#0A0F0D] border-b border-white/[0.06] px-4 py-3">
        <div className="max-w-7xl mx-auto flex gap-2 overflow-x-auto scrollbar-none snap-x pb-1 -mb-1">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              className="snap-start shrink-0 bg-[#141B15] border border-white/[0.09] rounded-full px-3.5 py-1.5 text-xs font-medium text-[#9BA89D] hover:border-emerald-500/30 hover:text-emerald-400 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 scrollbar-thin scrollbar-thumb-white/[0.10] scrollbar-track-transparent">
        <div className="max-w-3xl mx-auto space-y-6">
          <AnimatePresence initial={false}>
            {messages.map(msg => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className={cn(
                  "flex items-end gap-3",
                  msg.sender === 'user' ? "justify-end" : "justify-start"
                )}
              >
                {msg.sender === 'ai' && (
                  <div className="size-8 rounded-full bg-emerald-500/[0.10] border border-emerald-500/20 flex items-center justify-center shrink-0 mb-1">
                    <Sprout className="size-4 text-emerald-500" />
                  </div>
                )}
                
                <div
                  className={cn(
                    "p-3.5 sm:p-4 text-sm text-[#F0EDE8] shadow-sm",
                    msg.sender === 'user'
                      ? "bg-emerald-500/[0.12] border border-emerald-500/20 rounded-2xl rounded-br-sm max-w-[80%]"
                      : "bg-[#141B15] border border-white/[0.06] rounded-2xl rounded-bl-sm max-w-[90%] text-pretty"
                  )}
                >
                  <div className="whitespace-pre-wrap leading-relaxed tabular-nums">{msg.text}</div>
                  <div className={cn(
                    "text-[10px] text-[#5C6B5F] mt-2 tabular-nums",
                    msg.sender === 'user' ? "text-right text-emerald-500/60" : "text-left"
                  )}>
                    {msg.timestamp}
                  </div>
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-end gap-3 justify-start"
              >
                <div className="size-8 rounded-full bg-emerald-500/[0.10] border border-emerald-500/20 flex items-center justify-center shrink-0 mb-1">
                  <Sprout className="size-4 text-emerald-500" />
                </div>
                <div className="bg-[#141B15] border border-white/[0.06] rounded-2xl rounded-bl-sm p-4 max-w-[90%] flex items-center gap-1.5 h-[52px]">
                  <span className="size-1.5 bg-[#5C6B5F] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="size-1.5 bg-[#5C6B5F] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="size-1.5 bg-[#5C6B5F] rounded-full animate-bounce"></span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} className="h-px w-full" />
        </div>
      </div>

      {/* Input Area */}
      <div className="shrink-0 sticky bottom-0 bg-[#0A0F0D] border-t border-white/[0.06] p-4 sm:px-6">
        <div className="max-w-3xl mx-auto flex items-end gap-3 bg-[#0F1510] border border-white/[0.06] hover:border-white/[0.12] rounded-2xl p-3 transition-colors duration-200">
          <button
            type="button"
            className="size-10 flex items-center justify-center rounded-xl text-[#9BA89D] hover:text-[#F0EDE8] hover:bg-white/[0.06] transition-colors focus:outline-none shrink-0"
            aria-label="Attach photo"
          >
            <Camera className="size-5" />
          </button>
          
          <textarea
            value={inputValue}
            onChange={adjustTextareaHeight}
            onKeyDown={handleKeyDown}
            placeholder={isRecording ? "Recording..." : "Ask about your crops..."}
            rows={1}
            className="flex-1 bg-transparent border-0 px-2 py-2.5 text-sm text-[#F0EDE8] placeholder:text-[#5C6B5F] resize-none focus:outline-none focus:ring-0 min-h-[44px] max-h-[120px] scrollbar-none"
          />

          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleVoiceRecording}
              className={cn(
                "size-10 flex items-center justify-center rounded-full transition-colors duration-200 focus:outline-none",
                isRecording 
                  ? "bg-amber-500/20 text-amber-500 animate-pulse" 
                  : "bg-[#141B15] border border-white/[0.09] text-[#9BA89D] hover:text-[#F0EDE8] hover:border-white/[0.18]"
              )}
              aria-label={isRecording ? "Recording voice input..." : "Voice input"}
            >
              {isRecording ? <MicOff className="size-5" /> : <Mic className="size-5" />}
            </button>

            <button
              onClick={() => handleSendMessage()}
              disabled={!inputValue.trim() && !isRecording}
              className="size-10 shrink-0 flex items-center justify-center rounded-xl bg-emerald-500 text-white hover:bg-emerald-400 focus:outline-none transition-colors duration-200 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Send message"
            >
              <ArrowRight className="size-5" />
            </button>
          </div>
        </div>
        {isRecording && (
          <div className="max-w-3xl mx-auto mt-2 text-center text-xs font-medium text-amber-500 animate-pulse">
            Listening...
          </div>
        )}
      </div>
    </div>
  );
}
