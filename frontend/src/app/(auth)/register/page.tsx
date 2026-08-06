'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sprout, ChevronRight, CheckCircle, Globe, Loader2,
  ShieldCheck, Smartphone, Star, Users, MapPin, TrendingUp,
  ArrowLeft, User, Mail
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';
import { useTranslation } from '@/i18n/translations';

const LANGUAGES_MAP = [
  { code: 'hi', label: 'हिंदी' },
  { code: 'en', label: 'English' },
  { code: 'mr', label: 'मराठी' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ' },
  { code: 'ta', label: 'தமிழ்' }
] as const;

// ── Left Panel ───────────────────────────────────────────
function AuthLeftPanel() {
  const STATS = [
    { icon: <Users size={18} />, value: '10L+', label: 'Farmers' },
    { icon: <MapPin size={18} />, value: '28', label: 'States' },
    { icon: <TrendingUp size={18} />, value: '₹500Cr+', label: 'Saved' },
    { icon: <Star size={18} />, value: '4.8★', label: 'Rating' },
  ];

  return (
    <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-[#0a1a0f] overflow-hidden border-r border-white/10">
      {/* Ambient Orbs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-600/20 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2 pointer-events-none animate-float-slow" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-600/20 rounded-full blur-[120px] translate-x-1/2 translate-y-1/2 pointer-events-none animate-float-reverse" />

      {/* Logo */}
      <div className="relative z-10 flex items-center gap-3">
        <div className="w-11 h-11 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
          <Sprout size={24} className="text-emerald-400" />
        </div>
        <div>
          <div className="text-white font-extrabold text-xl">KrishiMitra</div>
          <div className="text-white/60 text-xs font-semibold">Smart Farming Platform</div>
        </div>
      </div>

      {/* Center content */}
      <div className="relative z-10 space-y-8">
        <div className="space-y-4">
          <h2 className="text-4xl font-extrabold text-white leading-tight">
            आज से शुरू करें
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]">
              स्मार्ट खेती
            </span>
          </h2>
          <p className="text-white/70 leading-relaxed max-w-xs font-semibold">
            Register in just 60 seconds and join lakhs of farmers transforming their agriculture with technology.
          </p>
        </div>

        {/* Benefits list */}
        <div className="space-y-3">
          {[
            'Free forever for all farmers',
            'Works in 12+ Indian languages',
            'AI-powered crop advice',
            'Live mandi prices daily',
            'Government scheme alerts',
          ].map((benefit, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-5 h-5 bg-emerald-500/20 border border-emerald-500/50 rounded-full flex items-center justify-center flex-shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                <CheckCircle size={12} className="text-emerald-400" />
              </div>
              <span className="text-white/80 text-sm font-semibold">{benefit}</span>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          {STATS.map((stat, i) => (
            <div key={i} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex items-center gap-3 shadow-lg">
              <div className="w-9 h-9 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                {stat.icon}
              </div>
              <div>
                <div className="text-white font-extrabold text-lg leading-none">{stat.value}</div>
                <div className="text-white/60 text-xs font-semibold">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom quote */}
      <div className="relative z-10 bg-[rgba(10,26,15,0.8)] backdrop-blur-2xl border border-white/10 rounded-3xl p-5 shadow-2xl">
        <div className="flex gap-1 mb-2">
          {[...Array(5)].map((_, i) => <Star key={i} size={12} className="text-emerald-400 fill-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.8)]" />)}
        </div>
        <p className="text-white/80 text-sm italic mb-3 font-semibold">&ldquo;Registration liya 2 minute mein, fayda ho raha hai roz. KrishiMitra best hai!&rdquo;</p>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-[0_0_10px_rgba(16,185,129,0.5)]">SP</div>
          <div>
            <div className="text-white font-semibold text-xs">Sunita Patel</div>
            <div className="text-white/50 text-xs font-semibold">Vegetable Farmer, Gujarat</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── OTP Input ────────────────────────────────────────────────────────────────
function OTPInput({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const handleChange = (index: number, char: string) => {
    const cleaned = char.replace(/\D/g, '');
    if (!cleaned && char !== '') return;

    const newDigits = [...digits];
    newDigits[index] = cleaned.slice(-1);
    onChange(newDigits.join(''));

    if (cleaned && index < 5) {
      inputs.current[index + 1]?.focus();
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
  };

  return (
    <div className="flex gap-2 justify-center">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className={`w-12 h-14 text-center text-xl font-bold border rounded-xl outline-none transition-all bg-white/5 backdrop-blur-md ${
            digit 
              ? 'border-emerald-400 bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
              : 'border-white/10 text-white focus:border-emerald-400 focus:shadow-[0_0_10px_rgba(16,185,129,0.2)]'
          }`}
        />
      ))}
    </div>
  );
}

// ── Register Page ─────────────────────────────────────────────────────────────
export default function RegisterPage() {
  const router = useRouter();
  const { t, language } = useTranslation();
  const { setLanguage } = useAppStore();
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const [error, setError] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    terms: false,
  });

  const { isAuthenticated } = useAuthStore();
  const [isMounted, setIsMounted] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (useAuthStore.persist?.hasHydrated()) {
      setHasHydrated(true);
    } else {
      const unsub = useAuthStore.persist?.onFinishHydration(() => {
        setHasHydrated(true);
      });
      return () => {
        if (unsub) unsub();
      };
    }
  }, []);

  useEffect(() => {
    if (isMounted && hasHydrated && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isMounted, hasHydrated, isAuthenticated, router]);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const updateField = (field: keyof typeof formData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSendOTP = async () => {
    if (formData.phone.length !== 10) return setError('Enter valid 10-digit phone number');
    setOtpLoading(true);
    setError('');
    try {
      const formattedPhone = `+91${formData.phone}`;
      await authService.sendOtp(formattedPhone);
      setStep('otp');
      setTimer(60);
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || err.message || 'Failed to send OTP. Please try again.';
      setError(errMsg);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) return setError('Enter complete 6-digit OTP');
    setOtpLoading(true);
    setError('');
    try {
      const formattedPhone = `+91${formData.phone}`;
      const tokenRes = await authService.verifyOtp(formattedPhone, otp);
      
      useAuthStore.getState().setToken(tokenRes.access_token);
      const user = await authService.getMe();
      useAuthStore.getState().login(user, tokenRes.access_token);
      
      setOtpVerified(true);
      setStep('form');
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || err.message || 'Verification failed. Please check the code and try again.';
      setError(errMsg);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) return setError('Please enter your full name');
    if (!otpVerified) return setError('Please verify your phone number first');
    if (!formData.terms) return setError('Please accept terms and conditions');
    setLoading(true);
    try {
      const updatePayload: any = { name: formData.name };
      if (formData.email.trim()) {
        updatePayload.email = formData.email;
      }
      
      const updatedUser = await authService.updateProfile(updatePayload);
      
      const token = useAuthStore.getState().token;
      useAuthStore.getState().login(updatedUser, token || '');
      
      router.push('/onboarding');
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || err.message || 'Registration failed. Please try again.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0a1a0f]">
      <AuthLeftPanel />

      {/* Right */}
      <div className="flex-1 flex flex-col min-h-screen relative overflow-hidden">
        {/* Right Ambient Orbs */}
        <div className="absolute top-1/4 right-0 w-80 h-80 bg-emerald-600/10 rounded-full blur-[100px] pointer-events-none animate-float-slow" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-[120px] pointer-events-none animate-float-reverse" />

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between px-6 sm:px-10 py-5">
          <Link href="/" className="flex items-center gap-2 lg:hidden">
            <div className="w-9 h-9 bg-emerald-500/20 border border-emerald-500/30 rounded-xl flex items-center justify-center shadow-[0_0_10px_rgba(16,185,129,0.3)]">
              <Sprout size={18} className="text-emerald-400" />
            </div>
            <span className="font-bold text-white text-lg">KrishiMitra</span>
          </Link>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 border border-white/10 bg-white/5 backdrop-blur-md rounded-xl px-3 py-1.5">
              <Globe size={14} className="text-white/60" />
              <select value={language} onChange={(e) => setLanguage(e.target.value as any)} className="text-sm text-white/90 bg-transparent outline-none cursor-pointer [&>option]:bg-[#0a1a0f] [&>option]:text-white">
                {LANGUAGES_MAP.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </div>
            <Link href="/login" className="text-sm font-medium text-white/60 hover:text-emerald-400 transition-colors">
              {language === 'hi' ? (
                <>पहले से पंजीकृत हैं? <span className="text-emerald-400 font-semibold drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]">लॉगिन करें</span></>
              ) : (
                <>Already a farmer? <span className="text-emerald-400 font-semibold drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]">Login</span></>
              )}
            </Link>
          </div>
        </div>

        {/* Form */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-6 sm:px-10 py-8">
          <div className="w-full max-w-md bg-white/5 backdrop-blur-2xl border border-white/10 p-8 rounded-3xl shadow-2xl">
            <AnimatePresence mode="wait">
              {step === 'form' ? (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-3xl font-extrabold text-white mb-1">{t('registerTitle', 'auth')}</h2>
                    <p className="text-white/60 text-sm">{t('registerDesc', 'auth')}</p>
                  </div>

                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-white/80">{t('fullName', 'auth')} *</label>
                    <div className="relative">
                      <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                      <input
                        id="name-input"
                        type="text"
                        value={formData.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        placeholder={t('enterFullName', 'auth')}
                        className="w-full border border-white/10 rounded-2xl pl-11 pr-4 py-3.5 text-white placeholder:text-white/30 outline-none focus:border-emerald-500 transition-all bg-white/5 focus:bg-white/10 text-sm focus:shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-white/80">{t('mobileNumber', 'auth')} *</label>
                    <div className="flex gap-2">
                      <div className="flex items-center gap-2 border border-white/10 rounded-2xl px-4 py-3.5 bg-white/5 min-w-max">
                        <span className="text-xl">🇮🇳</span>
                        <span className="text-white/90 font-semibold text-sm">+91</span>
                      </div>
                      <div className="relative flex-1">
                        <input
                          id="phone-input"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                          placeholder={t('enter10Digit', 'auth')}
                          className="w-full border border-white/10 rounded-2xl pl-4 pr-28 py-3.5 text-white placeholder:text-white/30 outline-none focus:border-emerald-500 transition-all bg-white/5 focus:bg-white/10 text-sm focus:shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                        />
                        <motion.button
                          id="send-otp-btn"
                          type="button"
                          onClick={handleSendOTP}
                          disabled={formData.phone.length !== 10 || otpVerified || otpLoading}
                          whileTap={{ scale: 0.96 }}
                          className={`absolute right-1.5 top-1.5 bottom-1.5 px-3 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center justify-center ${
                            otpVerified
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                              : 'bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                          }`}
                        >
                          {otpLoading ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : otpVerified ? (
                            language === 'hi' ? 'सत्यापित' : 'Verified'
                          ) : (
                            t('sendOtp', 'auth')
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-white/80">
                      {t('emailOpt', 'auth')}
                    </label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                      <input
                        id="email-input"
                        type="email"
                        value={formData.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="your@email.com"
                        className="w-full border border-white/10 rounded-2xl pl-11 pr-4 py-3.5 text-white placeholder:text-white/30 outline-none focus:border-emerald-500 transition-all bg-white/5 focus:bg-white/10 text-sm focus:shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                      />
                    </div>
                  </div>

                  {/* Terms */}
                  <div className="flex items-start gap-3">
                    <div className="relative mt-0.5 flex-shrink-0">
                      <input
                        id="terms-checkbox"
                        type="checkbox"
                        checked={formData.terms}
                        onChange={(e) => updateField('terms', e.target.checked)}
                        className="sr-only"
                      />
                      <div
                        onClick={() => updateField('terms', !formData.terms)}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center cursor-pointer transition-all ${
                          formData.terms ? 'bg-emerald-500 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'border-white/30 bg-white/5'
                        }`}
                      >
                        {formData.terms && <CheckCircle size={12} className="text-[#0a1a0f]" fill="#0a1a0f" />}
                      </div>
                    </div>
                    <p className="text-sm text-white/60 leading-relaxed">
                      I agree to KrishiMitra&apos;s <Link href="/terms" className="text-emerald-400 hover:underline font-medium">Terms of Service</Link> and <Link href="/privacy" className="text-emerald-400 hover:underline font-medium">Privacy Policy</Link>
                    </p>
                  </div>

                  {error && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-xs flex items-center gap-1">
                      ⚠️ {error}
                    </motion.p>
                  )}

                  {/* Submit */}
                  <motion.button
                    id="register-submit-btn"
                    onClick={handleSubmit}
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading && <Loader2 size={18} className="animate-spin" />}
                    {loading ? t('registering', 'auth') : t('registerButton', 'auth')}
                    {!loading && <ChevronRight size={18} />}
                  </motion.button>

                  <div className="flex items-center justify-center gap-6">
                    <div className="flex items-center gap-1.5 text-xs text-white/50">
                      <ShieldCheck size={13} className="text-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
                      {t('securePrivate', 'auth')}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-white/50">
                      <Smartphone size={13} className="text-teal-400 drop-shadow-[0_0_5px_rgba(45,212,191,0.5)]" />
                      Mobile First
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-white/50">
                      <CheckCircle size={13} className="text-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
                      {t('freeForever', 'auth')}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="otp"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-7"
                >
                  <button onClick={() => setStep('form')} className="flex items-center gap-1.5 text-white/50 hover:text-white/90 text-sm transition-colors">
                    <ArrowLeft size={16} /> {t('back', 'common')}
                  </button>

                  <div>
                    <h2 className="text-3xl font-extrabold text-white mb-1">{t('verifyOtp', 'auth')}</h2>
                    <p className="text-white/60 text-sm">
                      {t('sentCode', 'auth')} <span className="font-semibold text-white">+91 {formData.phone}</span>
                    </p>
                  </div>

                  <OTPInput value={otp} onChange={setOtp} />

                  {error && <p className="text-red-400 text-xs">⚠️ {error}</p>}

                  <motion.button
                    id="verify-otp-btn"
                    onClick={handleVerifyOTP}
                    disabled={otpLoading || otp.length !== 6}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {otpLoading ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <CheckCircle size={18} />
                    )}
                    {otpLoading ? t('verifying', 'auth') : t('verifyLogin', 'auth')}
                  </motion.button>

                  <div className="text-center text-sm text-white/50">
                    {timer > 0 ? (
                      <>
                        {t('resendIn', 'auth')}{' '}
                        <span className="font-bold text-emerald-400">
                          00:{String(timer).padStart(2, '0')}
                        </span>
                      </>
                    ) : (
                      <button onClick={handleSendOTP} className="text-emerald-400 font-semibold hover:text-emerald-300 transition-colors drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]">
                        {t('resendOtp', 'auth')}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="relative z-10 px-6 sm:px-10 py-5 text-center">
          <p className="text-xs text-white/40">
            By registering, you agree to KrishiMitra&apos;s{' '}
            <Link href="/terms" className="text-emerald-400 hover:underline">Terms</Link> and{' '}
            <Link href="/privacy" className="text-emerald-400 hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
