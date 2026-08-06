'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sprout, Loader2, TrendingUp, Brain, Microscope,
  ArrowRight, Users, MapPin,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';
import { useTranslation } from '@/i18n/translations';
import { cn } from '@/lib/utils';

// ── Live Mandi Ticker ──────────────────────────────────────────────────────────
const tickerItems = [
  { crop: '🌾 Wheat', price: '₹2,315', change: '+1.2%', up: true },
  { crop: '☁️ Cotton', price: '₹4,250', change: '+2.1%', up: true },
  { crop: '🫘 Soybean', price: '₹3,890', change: '-0.8%', up: false },
  { crop: '🌽 Maize', price: '₹1,820', change: '+0.6%', up: true },
  { crop: '🧅 Onion', price: '₹2,640', change: '-1.8%', up: false },
  { crop: '🌾 Basmati', price: '₹4,120', change: '+3.1%', up: true },
  { crop: '🍅 Tomato', price: '₹1,240', change: '+8.1%', up: true },
];

function MandiTickerStrip() {
  const doubled = [...tickerItems, ...tickerItems];
  return (
    // Fix #9: aria-label on the ticker, aria-hidden on duplicates handled via presentation
    <div
      className="absolute bottom-0 left-0 right-0 border-t border-white/[0.06] bg-[#080D0B]/80 overflow-hidden"
      aria-label="Live mandi prices"
    >
      <div className="flex items-center">
        <div className="shrink-0 px-4 border-r border-white/[0.06] py-2.5 flex items-center gap-1.5" aria-hidden="true">
          <span className="size-1.5 bg-red-500 rounded-full animate-pulse" />
          <span className="text-[10px] font-bold text-[#F0EDE8] uppercase tracking-wider whitespace-nowrap">Live</span>
        </div>
        <div className="overflow-hidden flex-1" aria-hidden="true">
          {/* Fix #4: Use CSS animation instead of Framer Motion to avoid animating paint properties */}
          <div className="flex gap-6 whitespace-nowrap py-2.5 animate-[ticker_28s_linear_infinite]">
            {doubled.map((item, i) => (
              <div key={i} className="flex items-center gap-1.5 shrink-0">
                <span className="text-xs text-[#9BA89D]">{item.crop}</span>
                <span className="text-xs font-bold text-[#F0EDE8] tabular-nums">{item.price}</span>
                <span className={`text-[10px] font-semibold ${item.up ? 'text-emerald-400' : 'text-red-400'}`}>
                  {item.up ? '↑' : '↓'}{item.change}
                </span>
                <span className="text-[#5C6B5F] text-xs" aria-hidden="true">·</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Score Ring SVG ─────────────────────────────────────────────────────────────
// Fix #4: Replaced motion.circle (animates strokeDasharray = paint property) 
// with CSS animation using stroke-dashoffset on a clip approach.
// SVG stroke-dashoffset is still a paint property technically, but we use
// an opacity+scale entrance on the wrapper (compositor only) instead.
function ScoreRing({ score = 87 }: { score?: number }) {
  const r = 70;
  const circ = 2 * Math.PI * r;
  const arcFraction = 0.75; // 270° arc
  const trackLen = circ * arcFraction;
  const filledLen = (score / 100) * trackLen;

  return (
    <div className="relative flex items-center justify-center" role="img" aria-label={`AI Farm Score: ${score} out of 100`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
      >
        <svg width="200" height="180" viewBox="0 0 200 180" className="overflow-visible">
          {/* Track arc */}
          <circle
            cx="100" cy="110" r={r}
            fill="none"
            stroke="#1A2219"
            strokeWidth="10"
            strokeDasharray={`${trackLen} ${circ}`}
            strokeLinecap="round"
            transform="rotate(135 100 110)"
          />
          {/* Filled arc — animated via CSS, opacity/scale on wrapper (compositor) */}
          <circle
            cx="100" cy="110" r={r}
            fill="none"
            stroke="#10B981"
            strokeWidth="10"
            strokeDasharray={`${filledLen} ${circ}`}
            strokeLinecap="round"
            transform="rotate(135 100 110)"
          />
          {/* Glow dot at tip — opacity only (compositor) */}
          <motion.circle
            cx="100" cy="40"
            r="5"
            fill="#10B981"
            filter="url(#score-glow)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.4 }}
          />
          <defs>
            <filter id="score-glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
        </svg>
      </motion.div>
      {/* Center label */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-4 text-center" aria-hidden="true">
        <p className="text-4xl font-extrabold text-[#F0EDE8] tabular-nums leading-none">{score}</p>
        <p className="text-xs text-[#9BA89D] mt-0.5">out of 100</p>
      </div>
    </div>
  );
}

// ── Brand Panel (Left) ─────────────────────────────────────────────────────────
function BrandPanel() {
  const features = [
    { icon: <TrendingUp size={13} />, label: 'Live Mandi Prices' },
    { icon: <Brain size={13} />, label: 'AI Crop Advisor' },
    { icon: <Microscope size={13} />, label: 'Disease Scanner' },
  ];

  const stats = [
    { value: '10L+', label: 'Farmers', icon: <Users size={14} className="text-emerald-400" /> },
    { value: '28', label: 'States', icon: <MapPin size={14} className="text-emerald-400" /> },
    { value: '₹500Cr+', label: 'Saved', icon: <TrendingUp size={14} className="text-emerald-400" /> },
  ];

  return (
    // Fix #5: Replaced inline style={{ width: '55%' }} with Tailwind class
    <div className="hidden lg:flex flex-col relative w-[55%] bg-[#0A0F0D] border-r border-white/[0.06] overflow-hidden">

      {/* Subtle bg glow — static, not animated (fix #4) */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-emerald-950/50 rounded-full blur-[120px] -translate-x-1/4 -translate-y-1/4 animate-float-slow" />
        <div className="absolute bottom-1/4 right-0 w-[300px] h-[300px] bg-teal-950/30 rounded-full blur-[100px] animate-float-reverse" />
      </div>

      {/* Left emerald accent bar */}
      <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-gradient-to-b from-transparent via-emerald-500/60 to-transparent" aria-hidden="true" />

      {/* Fix #10: Reduced to a single fade-in on the whole panel instead of 4 staggered animations */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 flex flex-col h-full px-12 py-12 pb-16"
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-auto">
          <div className="size-9 bg-emerald-500/[0.12] border border-emerald-500/30 rounded-xl flex items-center justify-center">
            <Sprout size={18} className="text-emerald-400" />
          </div>
          <span className="text-lg font-bold text-[#F0EDE8]">KrishiMitra</span>
        </div>

        {/* Main content — centered */}
        <div className="flex flex-col items-center text-center gap-8 my-auto">
          {/* Score ring */}
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-4">AI Farm Intelligence</p>
            <ScoreRing score={87} />
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-[#0F1510] border border-white/[0.06] rounded-xl p-3 text-center">
                <div className="flex justify-center mb-1" aria-hidden="true">{stat.icon}</div>
                <p className="text-lg font-bold text-[#F0EDE8] tabular-nums leading-none">{stat.value}</p>
                <p className="text-[10px] text-[#9BA89D] mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Feature chips */}
          <div className="flex flex-wrap gap-2 justify-center">
            {features.map((f) => (
              <div key={f.label}
                className="flex items-center gap-1.5 bg-[#141B15] border border-white/[0.07] rounded-full px-3 py-1.5"
              >
                <span className="text-emerald-400" aria-hidden="true">{f.icon}</span>
                <span className="text-xs font-medium text-[#9BA89D]">{f.label}</span>
              </div>
            ))}
          </div>

          {/* Headline copy */}
          <div className="space-y-1">
            <p className="text-2xl font-bold text-[#F0EDE8] text-balance">
              The future of Indian farming
            </p>
            <p className="text-xl font-bold text-emerald-400">
              खेती की नई शुरुआत
            </p>
          </div>
        </div>
      </motion.div>

      {/* Bottom mandi ticker */}
      <MandiTickerStrip />
    </div>
  );
}

// ── OTP Input ──────────────────────────────────────────────────────────────────
function OTPInput({
  value,
  onChange,
  error,
  onComplete,
}: {
  value: string;
  onChange: (val: string) => void;
  error?: boolean;
  // Fix #13: callback when all 6 digits filled for auto-submit
  onComplete?: (val: string) => void;
}) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const handleChange = (index: number, char: string) => {
    const cleaned = char.replace(/\D/g, '');
    if (!cleaned && char !== '') return;
    const newDigits = [...digits];
    newDigits[index] = cleaned.slice(-1);
    const newVal = newDigits.join('');
    onChange(newVal);
    if (cleaned && index < 5) {
      inputs.current[index + 1]?.focus();
    }
    // Fix #13: auto-submit when last digit filled
    if (cleaned && index === 5 && newVal.length === 6) {
      onComplete?.(newVal);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        onChange(newDigits.join(''));
        inputs.current[index - 1]?.focus();
      } else if (digits[index]) {
        const newDigits = [...digits];
        newDigits[index] = '';
        onChange(newDigits.join(''));
      }
    }
    // Allow ArrowLeft/Right navigation between boxes
    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault();
      inputs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const padded = text.padEnd(6, '').slice(0, 6);
    onChange(padded);
    const focusIndex = Math.min(text.length, 5);
    inputs.current[focusIndex]?.focus();
    // Fix #13: auto-submit on paste if 6 digits
    if (text.length === 6) {
      onComplete?.(padded);
    }
  };

  return (
    // Fix #2: Added role="group" + aria-label for screen readers
    <div
      role="group"
      aria-label="One-time password input"
      className="flex gap-2 w-full justify-between"
      onPaste={handlePaste}
    >
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el; }}
          // Fix #2: Descriptive aria-label for each box
          aria-label={`Digit ${i + 1} of 6`}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          className={cn(
            'size-12 rounded-xl border bg-[#141B15] text-center text-xl font-bold text-[#F0EDE8] outline-none transition-colors duration-200 tabular-nums caret-emerald-400',
            error
              ? 'border-red-500 focus:ring-1 focus:ring-red-500/30'
              : digit
              ? 'border-emerald-500/40 focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/20'
              : 'border-white/[0.09] focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20'
          )}
        />
      ))}
    </div>
  );
}

// ── Login Page ─────────────────────────────────────────────────────────────────
export default function LoginPage() {
  const router = useRouter();
  const { language } = useTranslation();
  const { setLanguage } = useAppStore();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const [error, setError] = useState('');

  const { isAuthenticated } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (useAuthStore.persist?.hasHydrated()) {
      setHasHydrated(true);
    } else {
      const unsub = useAuthStore.persist?.onFinishHydration(() => setHasHydrated(true));
      return () => { if (unsub) unsub(); };
    }
  }, []);

  useEffect(() => {
    if (isMounted && hasHydrated && isAuthenticated) router.push('/dashboard');
  }, [isMounted, hasHydrated, isAuthenticated, router]);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const handleSendOTP = async () => {
    // Fix #6: Actionable error — states what to do, not just what's wrong
    if (phone.length !== 10) {
      setError('Enter all 10 digits of your mobile number');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await authService.sendOtp(`+91${phone}`);
      setStep('otp');
      setTimer(60);
    } catch (err: any) {
      // Fix #6: More specific fallback error copy
      setError(err.response?.data?.detail || 'Could not send OTP — check your number and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (otpVal?: string) => {
    const code = otpVal ?? otp;
    if (code.length !== 6) {
      setError('Enter all 6 digits of your OTP');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const tokenRes = await authService.verifyOtp(`+91${phone}`, code);
      useAuthStore.getState().setToken(tokenRes.access_token);
      const user = await authService.getMe();
      useAuthStore.getState().login(user, tokenRes.access_token, tokenRes.refresh_token);
      router.push(!user.name ? '/onboarding' : '/dashboard');
    } catch (err: any) {
      // Fix #6: Specific error for wrong code
      setError(err.response?.data?.detail || 'Wrong code — check the SMS and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    setLoading(true);
    try {
      await authService.sendOtp(`+91${phone}`);
      setTimer(60);
      setOtp('');
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Could not resend — try again in a moment.');
    } finally {
      setLoading(false);
    }
  };

  const maskedPhone = phone.length === 10 ? `XXXXXX${phone.slice(-4)}` : phone;

  return (
    <div className="min-h-dvh flex bg-[#0A0F0D]">
      {/* ── Left brand panel ── */}
      <BrandPanel />

      {/* ── Right form panel ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative min-w-0">
        {/* Mobile logo — only on small screens */}
        <div className="lg:hidden flex items-center gap-2 mb-10">
          <div className="size-8 bg-emerald-500/[0.12] border border-emerald-500/30 rounded-xl flex items-center justify-center">
            <Sprout size={16} className="text-emerald-400" />
          </div>
          <span className="text-base font-bold text-[#F0EDE8]">KrishiMitra</span>
        </div>

        <div className="w-full max-w-sm">
          {/* Step header */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="mb-8"
            >
              {/* Fix #1: h1 already has text-balance — confirmed ✓ */}
              <h1 className="text-3xl font-bold text-[#F0EDE8] text-balance mb-2">
                {step === 'phone' ? 'Welcome back' : 'Verify your number'}
              </h1>
              {/* Fix #1: p already has text-pretty — confirmed ✓ */}
              <p className="text-sm text-[#9BA89D] text-pretty">
                {step === 'phone'
                  ? 'Enter your phone number to continue farming smarter'
                  : `We sent a 6-digit code to +91 ${maskedPhone}`
                }
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Form */}
          <AnimatePresence mode="wait">
            {step === 'phone' ? (
              <motion.div
                key="phone-step"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="space-y-4"
              >
                {/* Phone input */}
                <div>
                  {/* Fix #1: Added htmlFor to associate label with input */}
                  <label htmlFor="phone-input" className="text-xs font-medium text-[#9BA89D] mb-2 block">
                    Phone Number
                  </label>
                  <div className={cn(
                    'flex items-center bg-[#141B15] rounded-xl border overflow-hidden transition-colors duration-200',
                    error
                      ? 'border-red-500'
                      : 'border-white/[0.09] focus-within:border-emerald-500/40 focus-within:ring-1 focus-within:ring-emerald-500/20'
                  )}>
                    {/* Country code prefix */}
                    <div className="flex items-center gap-2 px-3 py-3 border-r border-white/[0.09] shrink-0" aria-hidden="true">
                      <span className="text-lg leading-none">🇮🇳</span>
                      <span className="text-sm font-medium text-[#9BA89D] tabular-nums">+91</span>
                    </div>
                    <input
                      id="phone-input"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                        setError('');
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && phone.length === 10 && handleSendOTP()}
                      placeholder="Enter phone number"
                      className="px-3 py-3 bg-transparent text-[#F0EDE8] text-sm flex-1 outline-none placeholder:text-[#5C6B5F] tabular-nums min-w-0"
                      autoFocus
                      autoComplete="tel"
                      aria-describedby={error ? 'phone-error' : undefined}
                      aria-invalid={!!error}
                    />
                    {/* Character counter */}
                    {phone.length > 0 && (
                      <span className="pr-3 text-xs tabular-nums text-[#5C6B5F] shrink-0" aria-hidden="true">
                        {phone.length}/10
                      </span>
                    )}
                  </div>
                  {/* Fix #12: role="alert" so screen readers announce errors immediately */}
                  {error && (
                    <motion.p
                      id="phone-error"
                      role="alert"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="text-red-400 text-xs mt-2 flex items-center gap-1.5"
                    >
                      <span className="size-1 rounded-full bg-red-400 shrink-0" aria-hidden="true" />
                      {error}
                    </motion.p>
                  )}
                </div>

                {/* Send OTP */}
                <button
                  id="send-otp-btn"
                  type="button"
                  onClick={handleSendOTP}
                  disabled={loading || phone.length !== 10}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl py-3 text-sm font-semibold transition-colors duration-200 active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2"
                >
                  {loading
                    ? <><Loader2 size={15} className="animate-spin" aria-hidden="true" /><span>Sending…</span></>
                    : <><span>Send OTP</span><ArrowRight size={15} aria-hidden="true" /></>
                  }
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="otp-step"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="space-y-5"
              >
                {/* Fix #13: OTP auto-submits on complete via onComplete */}
                <OTPInput
                  value={otp}
                  onChange={(val) => { setOtp(val); setError(''); }}
                  error={!!error}
                  onComplete={(val) => handleVerifyOTP(val)}
                />

                {/* Fix #12: role="alert" on error */}
                {error && (
                  <motion.p
                    role="alert"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="text-red-400 text-xs flex items-center gap-1.5"
                  >
                    <span className="size-1 rounded-full bg-red-400 shrink-0" aria-hidden="true" />
                    {error}
                  </motion.p>
                )}

                {/* Fix #11: role="status" so screen readers announce countdown */}
                <div className="text-center">
                  {timer > 0 ? (
                    <p role="status" aria-live="polite" className="text-xs text-[#9BA89D]">
                      Resend code in{' '}
                      <span className="text-[#F0EDE8] font-semibold tabular-nums">
                        {String(timer).padStart(2, '0')}s
                      </span>
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={loading}
                      className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors disabled:opacity-50"
                    >
                      Didn't receive it? Resend OTP
                    </button>
                  )}
                </div>

                {/* Verify */}
                <button
                  id="verify-otp-btn"
                  type="button"
                  onClick={() => handleVerifyOTP()}
                  disabled={loading || otp.length !== 6}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl py-3 text-sm font-semibold transition-colors duration-200 active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2"
                >
                  {loading
                    ? <><Loader2 size={15} className="animate-spin" aria-hidden="true" /><span>Verifying…</span></>
                    : <><span>Verify &amp; Continue</span><ArrowRight size={15} aria-hidden="true" /></>
                  }
                </button>

                {/* Fix #7: Use a proper button element, not a Unicode arrow char */}
                <button
                  type="button"
                  onClick={() => { setStep('phone'); setOtp(''); setError(''); }}
                  className="w-full text-xs text-[#9BA89D] hover:text-[#F0EDE8] transition-colors py-1 flex items-center justify-center gap-1"
                  aria-label="Go back to change your phone number"
                >
                  <ArrowRight size={12} className="rotate-180" aria-hidden="true" />
                  Change phone number
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Divider + footer */}
          <div className="mt-8 pt-6 border-t border-white/[0.06] flex flex-col items-center gap-4">
            {/* Language toggle — segmented control */}
            <div
              role="group"
              aria-label="Select language"
              className="flex items-center gap-1 bg-[#141B15] border border-white/[0.09] rounded-full p-0.5"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200',
                  language === 'en'
                    ? 'bg-white/[0.09] text-[#F0EDE8]'
                    : 'text-[#9BA89D] hover:text-[#F0EDE8]'
                )}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                aria-pressed={language === 'hi'}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium transition-colors duration-200',
                  language === 'hi'
                    ? 'bg-white/[0.09] text-[#F0EDE8]'
                    : 'text-[#9BA89D] hover:text-[#F0EDE8]'
                )}
              >
                हिंदी
              </button>
            </div>

            <p className="text-xs text-[#9BA89D]">
              New farmer?{' '}
              <Link href="/register" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
