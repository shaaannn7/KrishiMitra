'use client';

import React, { useState } from 'react';
import {
  CloudSun,
  MapPin,
  Droplets,
  Wind,
  Sun,
  Eye,
  CloudRain,
  CloudLightning,
  Sparkles,
  Cloud
} from 'lucide-react';
import { cn } from '@/lib/utils';

const getIconComponent = (status: string) => {
  switch (status.toLowerCase()) {
    case 'rain': case 'rainy': return CloudRain;
    case 'clear': case 'sunny': return Sun;
    case 'partly cloudy': case 'cloudy': return CloudSun;
    case 'storm': return CloudLightning;
    default: return Cloud;
  }
};

const forecast7Day = [
  { day: 'Today', tempMax: 28, tempMin: 18, status: 'Partly Cloudy', icon: CloudSun },
  { day: 'Tue', tempMax: 30, tempMin: 19, status: 'Sunny', icon: Sun },
  { day: 'Wed', tempMax: 31, tempMin: 20, status: 'Sunny', icon: Sun },
  { day: 'Thu', tempMax: 29, tempMin: 21, status: 'Cloudy', icon: Cloud },
  { day: 'Fri', tempMax: 26, tempMin: 19, status: 'Rain', icon: CloudRain },
  { day: 'Sat', tempMax: 25, tempMin: 18, status: 'Rain', icon: CloudRain },
  { day: 'Sun', tempMax: 27, tempMin: 17, status: 'Partly Cloudy', icon: CloudSun },
];

export default function WeatherPage() {
  const [location, setLocation] = useState('Ludhiana, Punjab');

  return (
    <div className="min-h-screen bg-[#0A0F0D] text-[#F0EDE8] pb-24">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        
        {/* Header */}
        <header className="px-6 pt-8 pb-6 border-b border-white/[0.06] mb-8">
          <div className="max-w-7xl mx-auto flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Agriculture Weather</p>
              <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Weather Intelligence</h1>
              <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Hyper-local forecasting and agricultural advisory.</p>
            </div>
          </div>
        </header>

        {/* Hero Weather Card */}
        <div className="bg-[#0F1510] rounded-2xl border border-white/[0.09] p-6 md:p-8 relative overflow-hidden hover:border-white/[0.12] transition-colors duration-200">
          {/* Subtle gradient blob background */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 size-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-1.5 text-[#9BA89D] mb-4">
                <MapPin className="size-4 text-sky-500" />
                <span className="font-medium">{location}</span>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="flex text-7xl md:text-8xl font-bold tracking-tighter tabular-nums text-[#F0EDE8]">
                  28<span className="text-3xl md:text-4xl text-[#5C6B5F] mt-2 block">°C</span>
                </div>
              </div>
              <p className="text-xl text-[#9BA89D] mt-2 font-medium">Partly Cloudy</p>
            </div>

            <div className="flex flex-wrap gap-2 md:gap-3">
              <div className="px-4 py-2 bg-[#141B15] rounded-xl border border-white/[0.06] text-sm font-medium">
                <span className="text-[#5C6B5F]">Feels like</span> <span className="text-[#F0EDE8] ml-1 tabular-nums">30°</span>
              </div>
              <div className="px-4 py-2 bg-[#141B15] rounded-xl border border-white/[0.06] text-sm font-medium">
                <span className="text-[#5C6B5F]">H</span> <span className="text-[#F0EDE8] ml-1 tabular-nums">32°</span>
                <span className="text-[#5C6B5F] ml-3">L</span> <span className="text-[#F0EDE8] ml-1 tabular-nums">18°</span>
              </div>
            </div>
          </div>
        </div>

        {/* Weather Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Humidity', value: '62%', icon: Droplets, color: 'text-sky-500' },
            { label: 'Wind', value: '12 km/h', icon: Wind, color: 'text-emerald-500' },
            { label: 'UV Index', value: '6 (High)', icon: Sun, color: 'text-amber-500' },
            { label: 'Visibility', value: '10 km', icon: Eye, color: 'text-slate-400' },
          ].map((stat, i) => (
            <div key={i} className="bg-[#0F1510] rounded-2xl p-5 flex flex-col md:flex-row md:items-center gap-3 border border-white/[0.09] hover:border-white/[0.12] transition-colors duration-200">
              <stat.icon className={cn("size-5", stat.color)} />
              <div>
                <p className="text-xs text-[#5C6B5F] font-medium uppercase tracking-wider">{stat.label}</p>
                <p className="text-sm font-semibold text-[#F0EDE8] tabular-nums">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* AI Weather Insights */}
          <div className="md:col-span-2 bg-[#0F1510] rounded-2xl p-5 border border-white/[0.09] relative overflow-hidden hover:border-white/[0.12] transition-colors duration-200">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="size-5 text-emerald-500" />
              <h3 className="text-base font-semibold text-[#F0EDE8]">AI Farm Weather Analysis</h3>
            </div>
            
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <div className="size-2 rounded-full bg-emerald-500 mt-2 shrink-0" />
                <p className="text-sm text-[#9BA89D] leading-relaxed text-pretty">
                  <strong className="text-[#F0EDE8] font-medium">Irrigation Advice:</strong> Soil moisture is currently adequate. Delay next irrigation cycle by 2 days due to expected rain on Friday.
                </p>
              </li>
              <li className="flex items-start gap-3">
                <div className="size-2 rounded-full bg-amber-500 mt-2 shrink-0" />
                <p className="text-sm text-[#9BA89D] leading-relaxed text-pretty">
                  <strong className="text-[#F0EDE8] font-medium">Spray Timing:</strong> Current wind speed (12 km/h) is marginal for spraying. Early morning tomorrow offers ideal calm conditions.
                </p>
              </li>
              <li className="flex items-start gap-3">
                <div className="size-2 rounded-full bg-sky-500 mt-2 shrink-0" />
                <p className="text-sm text-[#9BA89D] leading-relaxed text-pretty">
                  <strong className="text-[#F0EDE8] font-medium">Harvest Window:</strong> Clear skies over the next 3 days provide an optimal window for harvesting mature crops before the weekend rain.
                </p>
              </li>
            </ul>
          </div>

          {/* Sunrise / Sunset */}
          <div className="bg-[#0F1510] rounded-2xl p-5 border border-white/[0.09] flex flex-col items-center justify-center text-center hover:border-white/[0.12] transition-colors duration-200">
            <h3 className="text-sm font-semibold text-[#9BA89D] mb-6 self-start w-full text-left">Sun & Moon</h3>
            
            <div className="relative w-full max-w-[200px] aspect-[2/1] overflow-hidden mb-2">
              <div className="absolute w-full h-[200%] border-t-2 border-dashed border-[#5C6B5F] rounded-full top-0 left-0" />
              {/* Sun icon positioned on the arc */}
              <div className="absolute top-[20%] left-[65%] -translate-x-1/2 -translate-y-1/2">
                <Sun className="size-6 text-amber-500 fill-amber-500/20" />
              </div>
            </div>

            <div className="flex justify-between w-full max-w-[240px] text-sm tabular-nums font-medium">
              <div>
                <span className="text-[#F0EDE8] block">06:12 AM</span>
                <span className="text-[#5C6B5F] text-xs uppercase tracking-wider">Sunrise</span>
              </div>
              <div className="text-right">
                <span className="text-[#F0EDE8] block">07:38 PM</span>
                <span className="text-[#5C6B5F] text-xs uppercase tracking-wider">Sunset</span>
              </div>
            </div>
          </div>
        </div>

        {/* 7-Day Forecast */}
        <div className="bg-[#0F1510] rounded-2xl p-5 border border-white/[0.09] hover:border-white/[0.12] transition-colors duration-200">
          <h3 className="text-base font-semibold text-[#F0EDE8] mb-5">7-Day Forecast</h3>
          
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
            {forecast7Day.map((day, i) => (
              <div 
                key={i} 
                className={cn(
                  "flex flex-col items-center justify-center p-4 rounded-xl border transition-colors",
                  i === 0 
                    ? "bg-[#141B15] border-emerald-500/30" 
                    : "bg-[#141B15] border-white/[0.06] hover:border-white/[0.14]"
                )}
              >
                <span className="text-sm font-medium text-[#9BA89D] mb-3">{day.day}</span>
                <day.icon className={cn("size-6 mb-3", i === 0 ? "text-emerald-500" : "text-[#F0EDE8]")} />
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="text-sm font-semibold text-[#F0EDE8] tabular-nums">{day.tempMax}°</span>
                  <span className="text-xs font-medium text-[#5C6B5F] tabular-nums">{day.tempMin}°</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
