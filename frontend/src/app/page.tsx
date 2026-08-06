'use client';

import { motion, useInView, useReducedMotion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import {
  CloudSun, TrendingUp, Microscope, Landmark, ArrowRight, Play, Star, Sprout, Users, Globe, MapPin,
  Menu, X, CheckCircle, Bell, ShieldCheck, Brain, Zap, BarChart3, Award, Download
} from 'lucide-react';
import Link from 'next/link';

// ─── Social Icons ──────────────────────────────────────────────────────────────
const Twitter = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.259 5.63L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
  </svg>
);

const Instagram = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const Youtube = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
  </svg>
);

// ─── Animated Counter ──────────────────────────────────────────────────────────
function AnimatedCounter({ target, suffix = '', prefix = '' }: { target: number; suffix?: string; prefix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-50px' });

  useEffect(() => {
    if (!inView) return;
    const duration = 2000;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [inView, target]);

  return <span ref={ref}>{prefix}{count.toLocaleString('en-IN')}{suffix}</span>;
}

// ─── Section Reveal Wrapper ────────────────────────────────────────────────────
function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const prefersReduced = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={prefersReduced ? {} : { opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : (prefersReduced ? {} : {})}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── App Phone Mockup ──────────────────────────────────────────────────────────
function PhoneMockup() {
  const mandiData = [
    { crop: '🌾 Wheat', price: '₹2,315', change: '+1.2%', up: true },
    { crop: '☁️ Cotton', price: '₹4,250', change: '+2.1%', up: true },
    { crop: '🫘 Soybean', price: '₹3,890', change: '-0.8%', up: false },
  ];

  const prefersReduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Rotate client mockups up to 12 degrees on mouse move
  const rotateX = useTransform(y, [-280, 280], [12, -12]);
  const rotateY = useTransform(x, [-140, 140], [-12, 12]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left - width / 2;
    const mouseY = e.clientY - rect.top - height / 2;
    x.set(mouseX);
    y.set(mouseY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div 
      style={{ perspective: 1000 }} 
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave}
      className="relative"
    >
      <motion.div
        initial={{ opacity: 0, y: 40, rotate: -3 }}
        animate={{ opacity: 1, y: 0, rotate: -3 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        style={{
          rotateX: prefersReduced ? 0 : rotateX,
          rotateY: prefersReduced ? 0 : rotateY,
          transformStyle: 'preserve-3d',
          width: 280
        }}
        className="relative mx-auto cursor-default will-change-transform"
      >
      {/* Glow beneath */}
      <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-56 h-24 bg-emerald-500/20 blur-3xl rounded-full" />

      {/* Phone frame */}
      <div className="relative rounded-[44px] bg-[#0C0C0C] border-4 border-[#1A1A1A] shadow-2xl overflow-hidden" style={{ height: 560 }}>
        {/* Status bar */}
        <div className="bg-[#0F1510] px-6 pt-4 pb-2 flex items-center justify-between">
          <span className="text-[11px] font-semibold text-[#F0EDE8]">9:41</span>
          <div className="w-20 h-5 bg-[#0C0C0C] rounded-full mx-auto absolute left-1/2 -translate-x-1/2 top-2" />
          <div className="flex gap-1 items-center">
            <div className="w-3 h-2 border border-[#F0EDE8]/60 rounded-sm"><div className="h-full w-3/4 bg-[#F0EDE8]/60 rounded-sm" /></div>
          </div>
        </div>

        {/* App content */}
        <div className="bg-[#0A0F0D] h-full overflow-hidden">
          {/* App header */}
          <div className="px-4 pt-3 pb-2 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-[#9BA89D]">Good Morning 🌱</p>
              <p className="text-sm font-bold text-[#F0EDE8]">Ramesh Ji</p>
            </div>
            <div className="relative">
              <Bell size={18} className="text-[#9BA89D]" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border border-[#0A0F0D]" />
            </div>
          </div>

          {/* Farm Score + Weather */}
          <div className="px-3 grid grid-cols-2 gap-2 mb-2">
            {/* AI Score */}
            <div className="bg-[#0F1510] rounded-2xl p-3 border border-white/5">
              <p className="text-[9px] text-[#9BA89D] mb-1">AI Farm Score</p>
              <div className="flex items-center gap-2">
                <svg width="40" height="40" viewBox="0 0 40 40">
                  <circle cx="20" cy="20" r="16" fill="none" stroke="#1A2219" strokeWidth="4" />
                  <circle cx="20" cy="20" r="16" fill="none" stroke="#10B981" strokeWidth="4"
                    strokeDasharray={`${(87 / 100) * 100.5} 100.5`}
                    strokeLinecap="round"
                    transform="rotate(-90 20 20)" />
                  <text x="20" y="24" textAnchor="middle" fontSize="10" fontWeight="700" fill="#F0EDE8">87</text>
                </svg>
                <div>
                  <p className="text-[10px] font-bold text-[#F0EDE8]">Excellent</p>
                  <p className="text-[8px] text-[#9BA89D]">out of 100</p>
                </div>
              </div>
            </div>

            {/* Weather */}
            <div className="bg-[#0F1510] rounded-2xl p-3 border border-white/5">
              <p className="text-[9px] text-[#9BA89D] mb-1">Weather</p>
              <div className="flex items-center gap-1">
                <span className="text-xl">⛅</span>
                <div>
                  <p className="text-base font-bold text-[#F0EDE8]">28°</p>
                  <p className="text-[8px] text-sky-400">Rain in 2d</p>
                </div>
              </div>
            </div>
          </div>

          {/* AI Copilot Banner */}
          <div className="mx-3 mb-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-2.5">
            <div className="flex items-start gap-2">
              <Brain size={12} className="text-emerald-400 mt-0.5 shrink-0" />
              <p className="text-[9px] text-[#F0EDE8] leading-relaxed">
                Soil moisture optimal. Schedule irrigation for Thursday after rain clears.
              </p>
            </div>
          </div>

          {/* Mandi Prices */}
          <div className="px-3">
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[10px] font-semibold text-[#F0EDE8]">Live Mandi Prices</p>
              <p className="text-[8px] text-emerald-400">View All</p>
            </div>
            <div className="space-y-1.5">
              {mandiData.map((item, i) => (
                <motion.div
                  key={item.crop}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="bg-[#0F1510] rounded-xl px-3 py-2 flex items-center justify-between border border-white/5"
                >
                  <span className="text-[10px] text-[#9BA89D]">{item.crop}</span>
                  <div className="text-right">
                    <p className="text-[11px] font-bold text-[#F0EDE8] tabular-nums">{item.price}</p>
                    <p className={`text-[8px] font-semibold ${item.up ? 'text-emerald-400' : 'text-red-400'}`}>{item.change}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Bottom nav */}
          <div className="absolute bottom-4 left-3 right-3 bg-[#141B15] rounded-2xl px-4 py-2.5 flex items-center justify-around border border-white/5">
            {[
              { icon: '🏠', label: 'Home', active: true },
              { icon: '📈', label: 'Mandi', active: false },
              { icon: '🤖', label: 'AI', active: false },
              { icon: '🌿', label: 'Crop', active: false },
            ].map(item => (
              <div key={item.label} className="flex flex-col items-center gap-0.5">
                <span className="text-sm">{item.icon}</span>
                <span className={`text-[7px] font-medium ${item.active ? 'text-emerald-400' : 'text-[#5C6B5F]'}`}>{item.label}</span>
                {item.active && <div className="w-1 h-1 rounded-full bg-emerald-400" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
    </div>
  );
}

// ─── Navbar ────────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Testimonials', href: '#testimonials' },
    { label: 'Download', href: '#download' },
  ];

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className={`transition-all duration-500 ${
        scrolled
          ? 'bg-[#0A0F0D]/90 backdrop-blur-xl border-b border-white/5 shadow-lg'
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 bg-emerald-500/[0.15] border border-emerald-500/30 rounded-xl flex items-center justify-center group-hover:border-emerald-500/60 transition-colors">
                <Sprout size={16} className="text-emerald-400" />
              </div>
              <span className="text-lg font-bold text-[#F0EDE8] tracking-tight">KrishiMitra</span>
            </Link>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-8">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm font-medium text-[#9BA89D] hover:text-[#F0EDE8] transition-colors duration-200"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* CTA cluster */}
            <div className="hidden md:flex items-center gap-3">
              <button className="flex items-center gap-1.5 text-sm text-[#9BA89D] hover:text-[#F0EDE8] transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5">
                <Globe size={14} />
                <span>EN</span>
              </button>
              <Link
                href="/login"
                className="text-sm font-medium text-[#9BA89D] hover:text-[#F0EDE8] px-4 min-h-[44px] inline-flex items-center justify-center rounded-xl hover:bg-white/5 transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="text-sm font-semibold px-5 min-h-[44px] inline-flex items-center justify-center bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl transition-all duration-200 active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              >
                Get Started Free
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden size-11 rounded-xl bg-white/5 border border-white/[0.09] text-[#9BA89D] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="md:hidden mx-4 mt-1 bg-[#0F1510] border border-white/[0.09] rounded-2xl overflow-hidden shadow-xl"
          >
            <div className="p-4 space-y-1">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2.5 text-sm font-medium text-[#9BA89D] hover:text-[#F0EDE8] hover:bg-white/5 rounded-xl transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 border-t border-white/5 space-y-2">
                <Link href="/login" onClick={() => setMenuOpen(false)} className="block text-center py-2.5 text-sm font-medium border border-white/[0.09] text-[#F0EDE8] rounded-xl hover:bg-white/5 transition-colors">
                  Login
                </Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="block text-center py-2.5 text-sm font-semibold bg-emerald-500 text-white rounded-xl">
                  Get Started Free
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

// ─── Hero Section ──────────────────────────────────────────────────────────────
function HeroSection() {
  const prefersReduced = useReducedMotion();
  
  const stats = [
    { value: 10, suffix: 'L+', label: 'Farmers', icon: <Users size={14} /> },
    { value: 28, suffix: '', label: 'States', icon: <MapPin size={14} /> },
    { value: 500, suffix: 'Cr+', label: '₹ Saved', icon: <TrendingUp size={14} /> },
    { value: 4, suffix: '.8★', label: 'Rating', icon: <Star size={14} /> },
  ];

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-[#0A0F0D] pt-16">
      {/* Ambient bg */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-emerald-950/60 rounded-full blur-[120px] animate-float-slow" />
        <div className="absolute top-1/3 right-0 w-[400px] h-[400px] bg-teal-950/40 rounded-full blur-[100px] animate-float-reverse" />
        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — Copy */}
          <div className="space-y-8">
            {/* AI badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="inline-flex items-center gap-2 bg-emerald-500/[0.08] border border-emerald-500/20 rounded-full px-4 py-1.5"
            >
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-emerald-400 text-sm font-medium">Powered by AI</span>
            </motion.div>

            {/* Headline */}
            <div className="space-y-2">
              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="text-6xl sm:text-7xl lg:text-8xl font-extrabold text-[#F0EDE8] leading-none tracking-tight text-balance"
                style={{ fontFamily: 'system-ui, sans-serif' }}
              >
                खेती की
                <br />
                <span className="text-emerald-400">नई शुरुआत</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.35 }}
                className="text-xl sm:text-2xl font-semibold text-[#9BA89D] text-pretty"
              >
                The Future of Indian Agriculture
              </motion.p>
            </div>

            {/* Body */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="text-base text-[#9BA89D] leading-relaxed max-w-lg text-pretty"
            >
              AI-powered crop intelligence, real-time Mandi prices, leaf disease detection, 
              and direct government scheme access — all in your language. 
              Built for 10 lakh+ Indian farmers.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.55 }}
              className="flex flex-wrap gap-3"
            >
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold rounded-xl transition-all duration-200 active:scale-[0.97] shadow-lg shadow-emerald-500/20"
              >
                Get Started Free
                <ArrowRight size={16} />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/[0.09] text-[#F0EDE8] font-medium rounded-xl transition-all duration-200"
              >
                <Play size={14} className="text-emerald-400" />
                Watch Demo
              </a>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.65 }}
              className="flex flex-wrap gap-6"
            >
              {stats.map((stat, i) => (
                <div key={stat.label} className="flex items-center gap-2">
                  <div className="text-emerald-400">{stat.icon}</div>
                  <div>
                    <p className="text-sm font-bold text-[#F0EDE8]">
                      <span className="tabular-nums">
                        <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                      </span>
                    </p>
                    <p className="text-xs text-[#9BA89D]">{stat.label}</p>
                  </div>
                  {i < stats.length - 1 && <div className="w-px h-6 bg-white/10 ml-4" />}
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right — Phone */}
          <div className="flex justify-center lg:justify-end">
            <PhoneMockup />
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <p className="text-xs text-[#5C6B5F] font-medium">Scroll to explore</p>
        <motion.div
          animate={prefersReduced ? {} : { y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-0.5 h-6 bg-gradient-to-b from-emerald-500/60 to-transparent rounded-full"
        />
      </motion.div>
    </section>
  );
}

// ─── Shared TickerItem ─────────────────────────────────────────────────────────
function TickerItem({ item, hideAria }: { item: { crop: string; price: string; change: string; up: boolean }, hideAria?: boolean }) {
  return (
    <div className="flex items-center gap-2 shrink-0" aria-hidden={hideAria ? "true" : undefined}>
      <span className="text-sm text-[#9BA89D]">{item.crop}</span>
      <span className="text-sm font-bold text-[#F0EDE8] tabular-nums">{item.price}</span>
      <span className={`text-xs font-semibold ${item.up ? 'text-emerald-400' : 'text-red-400'}`}>
        {item.up ? '↑' : '↓'} {item.change}
      </span>
      <span className="text-[#5C6B5F] text-sm">·</span>
    </div>
  );
}

// ─── Marquee Ticker ────────────────────────────────────────────────────────────
function MandiTicker() {
  const items = [
    { crop: '🌾 Wheat', price: '₹2,315', change: '+1.2%', up: true },
    { crop: '🌾 Basmati', price: '₹4,120', change: '+3.1%', up: true },
    { crop: '☁️ Cotton', price: '₹6,480', change: '+1.8%', up: true },
    { crop: '🌽 Maize', price: '₹1,950', change: '-0.5%', up: false },
    { crop: '🫘 Soybean', price: '₹4,380', change: '+4.2%', up: true },
    { crop: '🥔 Potato', price: '₹1,420', change: '+1.5%', up: true },
    { crop: '🧅 Onion', price: '₹2,800', change: '-2.1%', up: false },
    { crop: '🍅 Tomato', price: '₹1,100', change: '+5.4%', up: true },
  ];

  const veggieItems = [
    { crop: '🥕 Carrot', price: '₹980', change: '+2.3%', up: true },
    { crop: '🌽 Maize', price: '₹1,820', change: '-0.3%', up: false },
    { crop: '🍅 Tomato', price: '₹1,240', change: '+8.1%', up: true },
    { crop: '🥔 Potato', price: '₹1,150', change: '+1.2%', up: true },
    { crop: '🧅 Onion', price: '₹2,640', change: '-1.8%', up: false },
    { crop: '🫑 Chilli', price: '₹5,400', change: '+3.7%', up: true },
    { crop: '🥦 Cabbage', price: '₹820', change: '+0.9%', up: true },
    { crop: '🍆 Brinjal', price: '₹1,320', change: '-2.4%', up: false },
  ];

  const doubled = [...items, ...items];
  const doubledVeggies = [...veggieItems, ...veggieItems];

  return (
    <div className="border-y border-white/5 bg-[#0F1510] py-0 overflow-hidden" aria-label="Live market prices ticker">
      {/* Row 1 — scrolls left */}
      <div className="flex items-center gap-6 py-3 border-b border-white/[0.04]">
        <div className="shrink-0 pl-4 pr-3 border-r border-white/10 flex items-center gap-1.5">
          <span className="size-1.5 bg-red-500 rounded-full animate-pulse" />
          <span className="text-[11px] font-bold text-[#F0EDE8] uppercase tracking-wider">Live Mandi</span>
        </div>
        <div className="overflow-hidden flex-1">
          <motion.div
            className="flex gap-8 whitespace-nowrap"
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          >
            {doubled.map((item, i) => (
              <TickerItem key={i} item={item} hideAria={i >= items.length} />
            ))}
          </motion.div>
        </div>
      </div>
      {/* Row 2 — scrolls right (vegetables/fruits) */}
      <div className="flex items-center gap-6 py-3">
        <div className="shrink-0 pl-4 pr-3 border-r border-white/10 flex items-center gap-1.5">
          <Sprout size={12} className="text-emerald-400" />
          <span className="text-[11px] font-bold text-emerald-400/70 uppercase tracking-wider">Sabzi Mandi</span>
        </div>
        <div className="overflow-hidden flex-1">
          <motion.div
            className="flex gap-8 whitespace-nowrap"
            animate={{ x: ['-50%', '0%'] }}
            transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          >
            {doubledVeggies.map((item, i) => (
              <TickerItem key={i} item={item} hideAria={i >= veggieItems.length} />
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// ─── Features Section ──────────────────────────────────────────────────────────
function FeaturesSection() {
  const features = [
    {
      icon: <Brain className="text-emerald-400" size={24} />,
      iconBg: 'bg-emerald-500/10 border-emerald-500/20',
      title: 'AI Crop Advisor',
      desc: '24/7 conversational AI expert. Ask in Hindi or English about pests, diseases, irrigation, fertilizers — get instant, precise advice.',
      tag: 'Most Used',
      tagColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    },
    {
      icon: <TrendingUp className="text-amber-400" size={24} />,
      iconBg: 'bg-amber-500/10 border-amber-500/20',
      title: 'Live Mandi Prices',
      desc: 'Real-time commodity prices from 500+ mandis across India. Price trend charts, alerts when rates peak, and nearby market finder.',
      tag: 'Real-time',
      tagColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    },
    {
      icon: <Microscope className="text-sky-400" size={24} />,
      iconBg: 'bg-sky-500/10 border-sky-500/20',
      title: 'Leaf Disease Scanner',
      desc: 'Point your camera at any leaf. Our AI identifies diseases within seconds with 95%+ accuracy and suggests both chemical and organic remedies.',
      tag: 'AI Vision',
      tagColor: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    },
    {
      icon: <CloudSun className="text-blue-400" size={24} />,
      iconBg: 'bg-blue-500/10 border-blue-500/20',
      title: 'Weather Intelligence',
      desc: 'Hyperlocal 7-day forecasts with AI-generated farming recommendations. Know exactly when to irrigate, spray, or harvest.',
      tag: 'Hyperlocal',
      tagColor: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    },
    {
      icon: <Landmark className="text-purple-400" size={24} />,
      iconBg: 'bg-purple-500/10 border-purple-500/20',
      title: 'Government Schemes',
      desc: 'Automatically matched government subsidies and programs based on your farm profile. Never miss PM-KISAN, PMFBY, or state schemes.',
      tag: '20+ Schemes',
      tagColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    },
    {
      icon: <BarChart3 className="text-rose-400" size={24} />,
      iconBg: 'bg-rose-500/10 border-rose-500/20',
      title: 'Farm Financial Ledger',
      desc: 'Track income, expenses, and profit. Get beautiful reports to show banks for Kisan Credit Card loans. Offline-first, works without internet.',
      tag: 'Offline',
      tagColor: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    },
  ];

  return (
    <section id="features" className="py-24 bg-[#0A0F0D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center mb-16">
          <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-3 text-pretty">Features</p>
          <h2 className="text-4xl sm:text-5xl font-bold text-[#F0EDE8] text-balance leading-tight">
            Everything a farmer needs,
            <br />
            <span className="text-[#9BA89D]">in one intelligent app</span>
          </h2>
        </Reveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature, i) => (
            <Reveal key={feature.title} delay={i * 0.08}>
              <motion.div
                whileHover={{ y: -4, transition: { duration: 0.25, ease: 'easeOut' } }}
                className="bg-[#0F1510] rounded-2xl border border-white/5 p-6 group cursor-default hover:border-white/10 transition-colors h-full"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${feature.iconBg}`}>
                    {feature.icon}
                  </div>
                  <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${feature.tagColor}`}>
                    {feature.tag}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#F0EDE8] mb-2 text-balance">{feature.title}</h3>
                <p className="text-sm text-[#9BA89D] leading-relaxed text-pretty">{feature.desc}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── How It Works ──────────────────────────────────────────────────────────────
function HowItWorksSection() {
  const steps = [
    {
      num: '01',
      title: 'Create your farm profile',
      desc: 'Enter your location, land area, soil type, and current crops. Takes 2 minutes. We set up everything automatically.',
      icon: <Sprout size={20} className="text-emerald-400" />,
    },
    {
      num: '02',
      title: 'Get instant AI insights',
      desc: 'Your personalized dashboard shows crop health, weather forecasts, and today\'s mandi prices — all tailored to your farm.',
      icon: <Brain size={20} className="text-emerald-400" />,
    },
    {
      num: '03',
      title: 'Grow smarter every day',
      desc: 'Follow AI-recommended tasks, monitor soil health, and sell at the right time with market intelligence.',
      icon: <Zap size={20} className="text-emerald-400" />,
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-[#0F1510]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <Reveal>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-3 text-pretty">How It Works</p>
            <h2 className="text-4xl sm:text-5xl font-bold text-[#F0EDE8] leading-tight text-balance mb-6">
              Start farming smarter
              <br />
              <span className="text-[#9BA89D]">in minutes, not months</span>
            </h2>
            <p className="text-[#9BA89D] text-base leading-relaxed text-pretty">
              KrishiMitra is designed for every farmer — whether you own a smartphone or not. 
              Simple interface, available in Hindi, English, Punjabi, Marathi, and Tamil.
            </p>
          </Reveal>

          <div className="space-y-4">
            {steps.map((step, i) => (
              <Reveal key={step.num} delay={i * 0.12}>
                <motion.div
                  whileHover={{ x: 4, transition: { duration: 0.2 } }}
                  className="flex gap-5 bg-[#141B15] border border-white/5 rounded-2xl p-5 group hover:border-white/10 transition-colors"
                >
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    {step.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-emerald-400 tabular-nums">{step.num}</span>
                      <h3 className="text-sm font-semibold text-[#F0EDE8]">{step.title}</h3>
                    </div>
                    <p className="text-sm text-[#9BA89D] leading-relaxed text-pretty">{step.desc}</p>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── AI Copilot Showcase ───────────────────────────────────────────────────────
function AICopilotSection() {
  const insights = [
    { icon: '🌧️', text: 'Rain expected in 2 days. Skip today\'s irrigation to save ₹800.', time: '2 min ago' },
    { icon: '📈', text: 'Wheat prices up 4.2% — ideal window to sell in next 3 days.', time: '15 min ago' },
    { icon: '🌿', text: 'Nitrogen levels optimal. No fertilizer needed this week.', time: '1 hr ago' },
    { icon: '🐛', text: 'Early signs of aphid activity detected in north field. Spray neem oil tonight.', time: '3 hr ago' },
  ];

  return (
    <section className="py-24 bg-[#0A0F0D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0F1510] border border-white/5 rounded-3xl overflow-hidden">
          <div className="grid lg:grid-cols-2">
            {/* Left — copy */}
            <div className="p-10 lg:p-14 flex flex-col justify-center">
              <Reveal>
                <div className="inline-flex items-center gap-2 bg-emerald-500/[0.08] border border-emerald-500/20 rounded-full px-3 py-1 mb-6">
                  <Brain size={12} className="text-emerald-400" />
                  <span className="text-emerald-400 text-xs font-semibold">AI Copilot</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-[#F0EDE8] leading-tight text-balance mb-4">
                  Your AI farm advisor,
                  always one step ahead
                </h2>
                <p className="text-[#9BA89D] text-base leading-relaxed mb-8 text-pretty">
                  KrishiMitra doesn't wait for you to ask. It proactively monitors your crops, 
                  weather, and markets — sending you actionable insights before problems arise.
                </p>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold rounded-xl transition-all duration-200 active:scale-[0.97] w-fit"
                >
                  Try AI Copilot Free
                  <ArrowRight size={16} />
                </Link>
              </Reveal>
            </div>

            {/* Right — chat feed */}
            <div className="bg-[#141B15] border-l border-white/5 p-8 lg:p-10">
              <Reveal>
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                  <span className="text-xs font-semibold text-[#F0EDE8]">Live Insights — Ramesh Ji's Farm</span>
                </div>
                <div className="space-y-3">
                  {insights.map((item, i) => (
                    <Reveal key={i} delay={i * 0.1}>
                      <div className="bg-[#0F1510] rounded-xl p-4 border border-white/5 flex gap-3">
                        <span className="text-xl shrink-0">{item.icon}</span>
                        <div className="flex-1">
                          <p className="text-sm text-[#F0EDE8] text-pretty leading-relaxed">{item.text}</p>
                          <p className="text-xs text-[#5C6B5F] mt-1">{item.time}</p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ──────────────────────────────────────────────────────────────
function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Ramesh Patel',
      location: 'Ludhiana, Punjab',
      crop: 'Wheat & Paddy · 5.5 acres',
      avatar: 'RP',
      color: 'from-emerald-600 to-teal-700',
      text: 'KrishiMitra ki AI ne mujhe bataya ki mere field mein nitrogen ki kami hai. 2 hafte mein fasal green ho gayi. Pehle doctor ko dikhata tha, ab app se puchh leta hoon.',
      stars: 5,
      highlight: 'Yield improved 28%',
    },
    {
      name: 'Sunita Devi',
      location: 'Varanasi, Uttar Pradesh',
      crop: 'Sugarcane · 3 acres',
      avatar: 'SD',
      color: 'from-amber-600 to-orange-700',
      text: 'Mandi rates app mein live dekhti hoon. Pehle bekar rate mein bech deti thi. Ab sahi waqt mein bech ke ₹15,000 zyada kamaye is baar.',
      stars: 5,
      highlight: '₹15,000 extra earned',
    },
    {
      name: 'Gurpreet Singh',
      location: 'Bathinda, Punjab',
      crop: 'Cotton · 8 acres',
      avatar: 'GS',
      color: 'from-sky-600 to-blue-700',
      text: 'Disease scanner ne meri cotton ki bimari ek second mein pakad li. Jo pesticide suggest kiya, woh bilkul sahi tha. 40% crop save ho gayi.',
      stars: 5,
      highlight: '40% crop saved',
    },
  ];

  return (
    <section id="testimonials" className="py-24 bg-[#0F1510]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center mb-16">
          <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-3 text-pretty">Testimonials</p>
          <h2 className="text-4xl sm:text-5xl font-bold text-[#F0EDE8] text-balance leading-tight">
            Trusted by farmers
            <br />
            <span className="text-[#9BA89D]">across all 28 states</span>
          </h2>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-4">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <motion.div
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="bg-[#141B15] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-colors h-full flex flex-col"
              >
                {/* Stars */}
                <div className="flex gap-0.5 mb-4">
                  {[...Array(t.stars)].map((_, j) => (
                    <Star key={j} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-sm text-[#F0EDE8] leading-relaxed flex-1 text-pretty mb-5">"{t.text}"</p>

                {/* Highlight badge */}
                <div className="bg-emerald-500/[0.08] border border-emerald-500/20 rounded-lg px-3 py-1.5 mb-4 inline-flex items-center gap-1.5 w-fit">
                  <CheckCircle size={12} className="text-emerald-400" />
                  <span className="text-xs font-semibold text-emerald-400">{t.highlight}</span>
                </div>

                {/* Author */}
                <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-white text-xs font-bold shrink-0`}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#F0EDE8]">{t.name}</p>
                    <p className="text-xs text-[#9BA89D]">{t.location}</p>
                    <p className="text-xs text-[#5C6B5F]">{t.crop}</p>
                  </div>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Download CTA ──────────────────────────────────────────────────────────────
function DownloadSection() {
  return (
    <section id="download" className="py-24 bg-[#0A0F0D]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <Reveal>
          <div className="bg-[#0F1510] border border-white/5 rounded-3xl p-12 relative overflow-hidden">
            {/* Bg glow */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
              <div className="absolute -top-20 -right-20 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-teal-500/10 rounded-full blur-3xl" />
            </div>

            <div className="relative z-10">
              <div className="w-16 h-16 bg-emerald-500/[0.15] border border-emerald-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Sprout size={28} className="text-emerald-400" />
              </div>

              <h2 className="text-3xl sm:text-4xl font-bold text-[#F0EDE8] text-balance mb-4">
                Start your smarter farming
                <br />journey today — it's free
              </h2>
              <p className="text-[#9BA89D] text-base mb-8 max-w-md mx-auto text-pretty">
                Join 10 lakh+ Indian farmers already using KrishiMitra.
                No credit card. No hidden charges. Just better farming.
              </p>

              <div className="flex flex-wrap gap-3 justify-center mb-8">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold rounded-xl transition-all duration-200 active:scale-[0.97]"
                >
                  Get Started Free
                  <ArrowRight size={16} />
                </Link>
                <a
                  href="#"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-white/5 border border-white/[0.09] hover:bg-white/10 text-[#F0EDE8] font-medium rounded-xl transition-all duration-200"
                >
                  <Download size={16} className="text-emerald-400" />
                  Download App
                </a>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#5C6B5F]">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={13} className="text-emerald-400" />
                  <span>100% Free</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Globe size={13} className="text-emerald-400" />
                  <span>5 Languages</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap size={13} className="text-emerald-400" />
                  <span>Works Offline</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Award size={13} className="text-emerald-400" />
                  <span>Govt. Verified</span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────────
function Footer() {
  const cols = [
    {
      title: 'Product',
      links: ['Features', 'AI Advisor', 'Mandi Prices', 'Disease Scanner', 'Download'],
    },
    {
      title: 'Farmers',
      links: ['Getting Started', 'Help Center', 'Community Forum', 'Crop Calendar', 'Government Schemes'],
    },
    {
      title: 'Company',
      links: ['About Us', 'Blog', 'Press Kit', 'Careers', 'Contact'],
    },
  ];

  return (
    <footer className="bg-[#0A0F0D] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-emerald-500/[0.15] border border-emerald-500/30 rounded-xl flex items-center justify-center">
                <Sprout size={16} className="text-emerald-400" />
              </div>
              <span className="text-base font-bold text-[#F0EDE8]">KrishiMitra</span>
            </div>
            <p className="text-sm text-[#9BA89D] leading-relaxed text-pretty mb-5">
              Empowering Indian farmers with AI-powered intelligence. From seed to success.
            </p>
            <div className="flex gap-3">
              {[
                { icon: <Twitter size={16} />, label: 'Twitter' },
                { icon: <Instagram size={16} />, label: 'Instagram' },
                { icon: <Youtube size={16} />, label: 'YouTube' }
              ].map((social, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label={social.label}
                  className="w-8 h-8 rounded-lg bg-white/5 border border-white/[0.09] flex items-center justify-center text-[#9BA89D] hover:text-[#F0EDE8] hover:bg-white/10 transition-colors"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {cols.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-semibold text-[#F0EDE8] uppercase tracking-widest mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-[#9BA89D] hover:text-[#F0EDE8] transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#5C6B5F]">
            © 2026 KrishiMitra Technologies Pvt. Ltd. · Made with ❤️ for Indian Farmers
          </p>
          <div className="flex gap-6">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((link) => (
              <a key={link} href="#" className="text-xs text-[#5C6B5F] hover:text-[#9BA89D] transition-colors">
                {link}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <div className="bg-[#0A0F0D] min-h-screen">
      <Navbar />
      <HeroSection />
      <MandiTicker />
      <FeaturesSection />
      <HowItWorksSection />
      <AICopilotSection />
      <TestimonialsSection />
      <DownloadSection />
      <Footer />
    </div>
  );
}
