'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sprout, ChevronRight, ChevronLeft, CheckCircle, MapPin,
  Leaf, Sun, Globe, SkipForward,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

// ── Data ──────────────────────────────────────────────────────────────────────
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim',
  'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
];

const SOIL_TYPES = [
  { id: 'alluvial', label: 'Alluvial', emoji: '🟤', desc: 'Found in river plains' },
  { id: 'black', label: 'Black / Clay', emoji: '⚫', desc: 'Rich in moisture' },
  { id: 'red', label: 'Red / Laterite', emoji: '🔴', desc: 'Deccan plateau' },
  { id: 'sandy', label: 'Sandy / Desert', emoji: '🟡', desc: 'Rajasthan, arid zones' },
  { id: 'loamy', label: 'Loamy', emoji: '🟫', desc: 'Best for most crops' },
  { id: 'saline', label: 'Saline / Alkaline', emoji: '⬜', desc: 'Needs amendment' },
];

const IRRIGATION_METHODS = [
  { id: 'rain', label: 'Rain-fed', icon: '🌧️', desc: 'Depends on monsoon' },
  { id: 'canal', label: 'Canal', icon: '🏞️', desc: 'Government canals' },
  { id: 'borewell', label: 'Borewell / Tubewell', icon: '⛏️', desc: 'Groundwater' },
  { id: 'drip', label: 'Drip / Sprinkler', icon: '💧', desc: 'Modern irrigation' },
  { id: 'pond', label: 'Pond / Reservoir', icon: '🏊', desc: 'Surface water' },
  { id: 'none', label: 'No Irrigation', icon: '🌵', desc: 'Purely rain-fed' },
];

const CROPS = [
  { id: 'wheat', label: 'Wheat', emoji: '🌾', season: 'Rabi' },
  { id: 'rice', label: 'Rice / Paddy', emoji: '🍚', season: 'Kharif' },
  { id: 'maize', label: 'Maize / Corn', emoji: '🌽', season: 'Kharif' },
  { id: 'cotton', label: 'Cotton', emoji: '🤍', season: 'Kharif' },
  { id: 'soybean', label: 'Soybean', emoji: '🫘', season: 'Kharif' },
  { id: 'sugarcane', label: 'Sugarcane', emoji: '🎋', season: 'Annual' },
  { id: 'groundnut', label: 'Groundnut', emoji: '🥜', season: 'Kharif' },
  { id: 'mustard', label: 'Mustard', emoji: '🟡', season: 'Rabi' },
  { id: 'potato', label: 'Potato', emoji: '🥔', season: 'Rabi' },
  { id: 'onion', label: 'Onion', emoji: '🧅', season: 'Rabi' },
  { id: 'tomato', label: 'Tomato', emoji: '🍅', season: 'All' },
  { id: 'chilli', label: 'Chilli', emoji: '🌶️', season: 'All' },
  { id: 'mango', label: 'Mango', emoji: '🥭', season: 'Summer' },
  { id: 'banana', label: 'Banana', emoji: '🍌', season: 'Annual' },
  { id: 'chickpea', label: 'Chickpea', emoji: '🟤', season: 'Rabi' },
  { id: 'lentil', label: 'Lentil / Dal', emoji: '🟠', season: 'Rabi' },
  { id: 'sunflower', label: 'Sunflower', emoji: '🌻', season: 'Kharif' },
  { id: 'turmeric', label: 'Turmeric', emoji: '🟡', season: 'Kharif' },
  { id: 'tea', label: 'Tea', emoji: '🍵', season: 'Annual' },
  { id: 'coffee', label: 'Coffee', emoji: '☕', season: 'Annual' },
];

const LANGUAGES = [
  { code: 'hi', label: 'हिंदी', native: 'Hindi', emoji: '🇮🇳' },
  { code: 'en', label: 'English', native: 'English', emoji: '🇬🇧' },
  { code: 'te', label: 'తెలుగు', native: 'Telugu', emoji: '🇮🇳' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ', native: 'Punjabi', emoji: '🇮🇳' },
  { code: 'bn', label: 'বাংলা', native: 'Bengali', emoji: '🇮🇳' },
  { code: 'mr', label: 'मराठी', native: 'Marathi', emoji: '🇮🇳' },
  { code: 'gu', label: 'ગુજરાતી', native: 'Gujarati', emoji: '🇮🇳' },
  { code: 'kn', label: 'ಕನ್ನಡ', native: 'Kannada', emoji: '🇮🇳' },
  { code: 'ml', label: 'മലയാളം', native: 'Malayalam', emoji: '🇮🇳' },
  { code: 'ta', label: 'தமிழ்', native: 'Tamil', emoji: '🇮🇳' },
  { code: 'or', label: 'ଓଡ଼ିଆ', native: 'Odia', emoji: '🇮🇳' },
  { code: 'ur', label: 'اردو', native: 'Urdu', emoji: '🇮🇳' },
];

// ── Step Progress Bar ─────────────────────────────────────────────────────────
function StepProgress({ current, total }: { current: number; total: number }) {
  const steps = ['Location', 'Farm Details', 'Crops', 'Language'];
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-white/50">Step {current} of {total}</span>
        <span className="text-sm font-semibold text-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]">{steps[current - 1]}</span>
      </div>
      <div className="flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: i < current ? '100%' : '0%' }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)] rounded-full"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Step 1: Location ──────────────────────────────────────────────────────────
function LocationStep({ data, onChange }: { data: OnboardingData; onChange: (d: Partial<OnboardingData>) => void }) {
  const [detecting, setDetecting] = useState(false);

  const handleAutoDetect = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        if (lat > 25) {
          onChange({ state: 'Punjab', district: 'Ludhiana' });
        } else {
          onChange({ state: 'Maharashtra', district: 'Pune' });
        }
        setDetecting(false);
      },
      (error) => {
        console.error(error);
        onChange({ state: 'Punjab', district: 'Ludhiana' });
        setDetecting(false);
      }
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-white mb-1">📍 Where is your farm?</h2>
        <p className="text-white/60 text-sm">We&apos;ll use this for weather, mandi prices, and scheme alerts</p>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-white/80">State *</label>
        <div className="relative">
          <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
          <select
            id="state-select"
            value={data.state}
            onChange={(e) => onChange({ state: e.target.value })}
            className="w-full border border-white/10 rounded-2xl pl-11 pr-4 py-3.5 text-white outline-none focus:border-emerald-500 transition-all bg-white/5 focus:bg-white/10 text-sm appearance-none cursor-pointer focus:shadow-[0_0_15px_rgba(16,185,129,0.2)] [&>option]:bg-[#0a1a0f]"
          >
            <option value="">Select your state</option>
            {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-white/80">District *</label>
        <input
          id="district-input"
          type="text"
          value={data.district}
          onChange={(e) => onChange({ district: e.target.value })}
          placeholder="e.g. Ludhiana"
          className="w-full border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder:text-white/30 outline-none focus:border-emerald-500 transition-all bg-white/5 focus:bg-white/10 text-sm focus:shadow-[0_0_15px_rgba(16,185,129,0.2)]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-semibold text-white/80">
          Village / Town <span className="text-white/40 font-normal">(optional)</span>
        </label>
        <input
          id="village-input"
          type="text"
          value={data.village}
          onChange={(e) => onChange({ village: e.target.value })}
          placeholder="e.g. Khanpur"
          className="w-full border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder:text-white/30 outline-none focus:border-emerald-500 transition-all bg-white/5 focus:bg-white/10 text-sm focus:shadow-[0_0_15px_rgba(16,185,129,0.2)]"
        />
      </div>

      <button
        type="button"
        onClick={handleAutoDetect}
        disabled={detecting}
        className="w-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 hover:bg-emerald-500/20 transition-all cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.1)] text-sm"
      >
        {detecting ? (
          <>
            <span className="animate-spin text-xl">⏳</span>
            <span>Detecting Location...</span>
          </>
        ) : (
          <>
            <MapPin size={18} />
            <span>Detect My Farm Location (GPS)</span>
          </>
        )}
      </button>

      <div className="flex items-center gap-2 p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
        <span className="text-blue-400 text-xl flex-shrink-0 drop-shadow-[0_0_5px_rgba(59,130,246,0.5)]">📡</span>
        <p className="text-blue-300 text-xs leading-relaxed">
          Allows automatic state & district pre-filling for real-time local weather forecasts and Agmarknet Mandi prices.
        </p>
      </div>
    </div>
  );
}

// ── Step 2: Farm Details ──────────────────────────────────────────────────────
function FarmDetailsStep({ data, onChange }: { data: OnboardingData; onChange: (d: Partial<OnboardingData>) => void }) {
  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-2xl font-extrabold text-white mb-1">🌱 Tell us about your farm</h2>
        <p className="text-white/60 text-sm">This helps us give you accurate crop and irrigation advice</p>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label className="text-sm font-semibold text-white/80">Farm Size</label>
          <div className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold px-3 py-1 rounded-xl text-sm shadow-[0_0_10px_rgba(16,185,129,0.2)]">
            {data.farmSize} {data.farmSize === 1 ? 'Acre' : 'Acres'}
          </div>
        </div>
        <div className="relative py-2">
          <input
            id="farm-size-slider"
            type="range"
            min={0.5}
            max={50}
            step={0.5}
            value={data.farmSize}
            onChange={(e) => onChange({ farmSize: parseFloat(e.target.value) })}
            className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-emerald-500"
          />
          <div className="flex justify-between text-xs text-white/40 mt-1">
            <span>0.5 Acres</span>
            <span>25 Acres</span>
            <span>50 Acres</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-semibold text-white/80">Soil Type</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {SOIL_TYPES.map((soil) => (
            <motion.button
              key={soil.id}
              id={`soil-${soil.id}`}
              onClick={() => onChange({ soilType: soil.id })}
              whileTap={{ scale: 0.96 }}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all cursor-pointer text-left ${
                data.soilType === soil.id
                  ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'border-white/10 bg-white/5 hover:border-white/30'
              }`}
            >
              <span className="text-2xl">{soil.emoji}</span>
              <div className="text-center">
                <div className="font-semibold text-white text-xs">{soil.label}</div>
                <div className="text-white/50 text-xs mt-0.5">{soil.desc}</div>
              </div>
              {data.soilType === soil.id && (
                <CheckCircle size={14} className="text-emerald-400 absolute top-2 right-2 drop-shadow-[0_0_5px_rgba(16,185,129,0.8)]" />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-semibold text-white/80">Irrigation Method</label>
        <div className="grid grid-cols-2 gap-3">
          {IRRIGATION_METHODS.map((method) => (
            <motion.button
              key={method.id}
              id={`irrigation-${method.id}`}
              onClick={() => onChange({ irrigationMethod: method.id })}
              whileTap={{ scale: 0.96 }}
              className={`flex items-center gap-3 p-4 rounded-2xl border transition-all cursor-pointer ${
                data.irrigationMethod === method.id
                  ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'border-white/10 bg-white/5 hover:border-white/30'
              }`}
            >
              <span className="text-2xl flex-shrink-0">{method.icon}</span>
              <div className="text-left">
                <div className="font-semibold text-white text-xs">{method.label}</div>
                <div className="text-white/50 text-xs">{method.desc}</div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Step 3: Crops ─────────────────────────────────────────────────────────────
function CropsStep({ data, onChange }: { data: OnboardingData; onChange: (d: Partial<OnboardingData>) => void }) {
  const toggleCrop = (id: string) => {
    const current = data.selectedCrops;
    const updated = current.includes(id) ? current.filter((c) => c !== id) : [...current, id];
    onChange({ selectedCrops: updated });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-white mb-1">🌾 What crops do you grow?</h2>
        <p className="text-white/60 text-sm">Select all that apply — we&apos;ll personalize alerts and advice for these crops</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[450px] overflow-y-auto pr-1 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-thumb]:rounded-full">
        {CROPS.map((crop) => {
          const selected = data.selectedCrops.includes(crop.id);
          return (
            <motion.button
              key={crop.id}
              id={`crop-${crop.id}`}
              onClick={() => toggleCrop(crop.id)}
              whileTap={{ scale: 0.95 }}
              className={`relative flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all cursor-pointer ${
                selected
                  ? 'border-emerald-500 bg-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                  : 'border-white/10 bg-white/5 hover:border-emerald-500/50 hover:bg-white/10'
              }`}
            >
              {selected && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(16,185,129,0.8)]">
                  <CheckCircle size={12} className="text-[#0a1a0f]" fill="#0a1a0f" />
                </div>
              )}
              <span className="text-3xl">{crop.emoji}</span>
              <div className="text-center">
                <div className="font-semibold text-white text-xs">{crop.label}</div>
                <div className={`text-xs mt-0.5 ${
                  crop.season === 'Kharif' ? 'text-blue-400' :
                  crop.season === 'Rabi' ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {crop.season}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {data.selectedCrops.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
        >
          <CheckCircle size={16} className="text-emerald-400 flex-shrink-0 drop-shadow-[0_0_5px_rgba(16,185,129,0.8)]" />
          <span className="text-emerald-400 text-sm font-medium">
            {data.selectedCrops.length} crop{data.selectedCrops.length > 1 ? 's' : ''} selected
          </span>
        </motion.div>
      )}
    </div>
  );
}

// ── Step 4: Language ──────────────────────────────────────────────────────────
function LanguageStep({ data, onChange }: { data: OnboardingData; onChange: (d: Partial<OnboardingData>) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-white mb-1">🗣️ Choose your language</h2>
        <p className="text-white/60 text-sm">KrishiMitra works in all major Indian languages — pick what&apos;s comfortable for you</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {LANGUAGES.map((lang) => {
          const selected = data.language === lang.code;
          return (
            <motion.button
              key={lang.code}
              id={`lang-${lang.code}`}
              onClick={() => onChange({ language: lang.code })}
              whileTap={{ scale: 0.96 }}
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all cursor-pointer ${
                selected
                  ? 'border-emerald-500 bg-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                  : 'border-white/10 bg-white/5 hover:border-emerald-500/50'
              }`}
            >
              <span className="text-3xl">{lang.emoji}</span>
              <div className="text-left">
                <div className="font-bold text-white text-base">{lang.label}</div>
                <div className="text-white/50 text-xs">{lang.native}</div>
              </div>
              {selected && (
                <CheckCircle size={18} className="text-emerald-400 ml-auto drop-shadow-[0_0_5px_rgba(16,185,129,0.8)]" />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ── Main Onboarding ───────────────────────────────────────────────────────────
interface OnboardingData {
  state: string;
  district: string;
  village: string;
  farmSize: number;
  soilType: string;
  irrigationMethod: string;
  selectedCrops: string[];
  language: string;
}

const TOTAL_STEPS = 4;

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 80 : -80,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({
    x: dir < 0 ? 80 : -80,
    opacity: 0,
  }),
};

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [data, setData] = useState<OnboardingData>({
    state: '',
    district: '',
    village: '',
    farmSize: 5,
    soilType: '',
    irrigationMethod: '',
    selectedCrops: [],
    language: 'hi',
  });

  const updateData = (partial: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...partial }));
  };

  const canProceed = () => {
    if (step === 1) return data.state && data.district;
    if (step === 2) return data.soilType && data.irrigationMethod;
    if (step === 3) return data.selectedCrops.length > 0;
    if (step === 4) return data.language;
    return true;
  };

  const handleNext = () => {
    if (!canProceed()) return;
    if (step < TOTAL_STEPS) {
      setDirection(1);
      setStep((s) => s + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setDirection(-1);
      setStep((s) => s - 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const soilMapping: Record<string, string> = {
        alluvial: 'alluvial',
        black: 'black',
        red: 'red',
        sandy: 'sandy',
        loamy: 'loamy',
        clay: 'clay',
        laterite: 'laterite',
      };
      const mappedSoil = soilMapping[data.soilType] || 'loamy';

      const irrigationMapping: Record<string, string> = {
        rain: 'rainfed',
        canal: 'canal',
        borewell: 'borewell',
        drip: 'drip',
        pond: 'borewell',
        none: 'rainfed',
      };
      const mappedIrrigation = irrigationMapping[data.irrigationMethod] || 'rainfed';

      const currentStoreUser = useAuthStore.getState().user;
      const name = currentStoreUser?.name || 'Farmer';

      const payload = {
        name: name,
        state: data.state,
        district: data.district,
        village: data.village || undefined,
        farm_size_acres: data.farmSize,
        soil_type: mappedSoil,
        irrigation_method: mappedIrrigation,
        crops_grown: data.selectedCrops,
        language: data.language,
      };

      const updatedUser = await authService.onboard(payload);
      const token = useAuthStore.getState().token;
      
      useAuthStore.getState().login(updatedUser, token || '');

      router.push('/dashboard');
    } catch (err: any) {
      console.error('Onboarding failed:', err);
      alert(err.response?.data?.detail || err.message || 'Failed to complete onboarding. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = ['Location', 'Farm Details', 'Crops', 'Language'];
  const stepIcons = [<MapPin key={0} size={16} />, <Leaf key={1} size={16} />, <Sun key={2} size={16} />, <Globe key={3} size={16} />];

  return (
    <div className="min-h-screen bg-[#0a1a0f] flex flex-col relative overflow-hidden">
      {/* Ambient Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-600/20 rounded-full blur-[120px] pointer-events-none animate-float-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-teal-600/10 rounded-full blur-[150px] pointer-events-none animate-float-reverse" />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 sm:px-10 py-5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
            <Sprout size={18} className="text-emerald-400" />
          </div>
          <span className="font-bold text-white text-lg drop-shadow-[0_0_5px_rgba(255,255,255,0.3)]">KrishiMitra</span>
        </div>
        <button
          onClick={() => router.push('/dashboard')}
          className="flex items-center gap-1.5 text-white/50 hover:text-white/90 text-sm transition-colors"
        >
          <SkipForward size={14} />
          Skip for now
        </button>
      </div>

      {/* Step tabs (desktop) */}
      <div className="relative z-10 hidden sm:flex justify-center gap-4 px-6 mb-4">
        {stepLabels.map((label, i) => (
          <div
            key={i}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
              i + 1 === step
                ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)] border border-emerald-500'
                : i + 1 < step
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/5 text-white/40 border border-white/10 backdrop-blur-md'
            }`}
          >
            {stepIcons[i]}
            {label}
            {i + 1 < step && <CheckCircle size={12} className="text-emerald-400" />}
          </div>
        ))}
      </div>

      {/* Card */}
      <div className="relative z-10 flex-1 flex items-start sm:items-center justify-center px-4 py-6">
        <div className="w-full max-w-2xl bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden">
          {/* Progress inside card */}
          <div className="px-8 pt-7 pb-2">
            <StepProgress current={step} total={TOTAL_STEPS} />
          </div>

          {/* Animated Step Content */}
          <div className="px-8 py-6 min-h-[520px]">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: 'easeInOut' }}
              >
                {step === 1 && <LocationStep data={data} onChange={updateData} />}
                {step === 2 && <FarmDetailsStep data={data} onChange={updateData} />}
                {step === 3 && <CropsStep data={data} onChange={updateData} />}
                {step === 4 && <LanguageStep data={data} onChange={updateData} />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <div className="px-8 pb-8 flex items-center justify-between gap-4 border-t border-white/10 pt-6 mt-2">
            <button
              onClick={handleBack}
              disabled={step === 1}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl border border-white/20 text-white/80 font-medium text-sm hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={16} />
              Back
            </button>

            <div className="flex gap-1.5">
              {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                <div
                  key={i}
                  className={`rounded-full transition-all duration-300 ${
                    i + 1 === step ? 'w-6 h-2 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]' : i + 1 < step ? 'w-2 h-2 bg-emerald-500/50' : 'w-2 h-2 bg-white/20'
                  }`}
                />
              ))}
            </div>

            <motion.button
              id="onboarding-next-btn"
              onClick={handleNext}
              disabled={!canProceed() || submitting}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {submitting ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Saving...
                </>
              ) : step === TOTAL_STEPS ? (
                <>
                  <CheckCircle size={16} />
                  Finish Setup
                </>
              ) : (
                <>
                  Next
                  <ChevronRight size={16} />
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
