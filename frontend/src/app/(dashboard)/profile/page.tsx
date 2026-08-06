'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Sprout,
  Bell,
  MapPin,
  Save,
  ShieldCheck,
  Compass,
  LogOut,
  Map
} from 'lucide-react';

export default function ProfilePage() {
  const [name, setName] = useState('Ramesh Kumar');
  const [phone, setPhone] = useState('+91 98765-43210');
  const [email, setEmail] = useState('ramesh.kumar@agrilink.in');
  const [farmName, setFarmName] = useState('Ramesh Organic Farms');
  const [state, setState] = useState('Punjab');
  const [district, setDistrict] = useState('Ludhiana');
  const [pinCode, setPinCode] = useState('141001');

  const [acreage, setAcreage] = useState(5);
  const [fieldsCount, setFieldsCount] = useState(3);
  const [mainCrop, setMainCrop] = useState('Basmati Paddy');
  const [soilType, setSoilType] = useState('Loam / Clayey');

  const [smsAlerts, setSmsAlerts] = useState(true);
  const [weatherAlerts, setWeatherAlerts] = useState(true);
  const [mandiAlerts, setMandiAlerts] = useState(false);
  const [pestWarnings, setPestWarnings] = useState(true);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Success: Profile and agricultural settings updated successfully!');
  };

  const InputField = ({ label, value, onChange, type = "text", id }: any) => (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-[#9BA89D] text-xs font-semibold block">{label}</label>
      <input
        id={id}
        type={type}
        required
        value={value}
        onChange={onChange}
        className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl px-4 py-2.5 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
      />
    </div>
  );

  return (
    <div className="space-y-6 pb-12 min-h-screen bg-[#0A0F0D]">
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Account</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Profile & Settings</h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Manage your personal details and app preferences</p>
          </div>
          <button
            className="flex items-center gap-2 border border-rose-500/30 hover:border-rose-500/60 hover:bg-rose-500/10 text-rose-400 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 space-y-6">
        <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 to-emerald-700 p-0.5 shrink-0 flex items-center justify-center shadow-lg">
            <div className="w-full h-full rounded-full bg-[#141B15] flex items-center justify-center relative overflow-hidden">
               <User className="w-8 h-8 text-emerald-400 relative z-10" />
            </div>
          </div>
          <div className="text-center sm:text-left flex-1">
            <h2 className="text-2xl font-bold text-[#F0EDE8] text-balance">{name}</h2>
            <p className="text-[#9BA89D] text-sm mt-1 flex items-center justify-center sm:justify-start gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-400" /> {district}, {state}
            </p>
          </div>
          
          <div className="grid grid-cols-3 gap-4 sm:gap-6 w-full sm:w-auto border-t sm:border-t-0 sm:border-l border-white/[0.06] pt-4 sm:pt-0 sm:pl-8 text-center">
            <div>
              <p className="text-xs text-[#9BA89D] font-medium uppercase tracking-wider mb-1">Crops</p>
              <p className="text-xl font-bold text-[#F0EDE8] tabular-nums">2</p>
            </div>
            <div>
              <p className="text-xs text-[#9BA89D] font-medium uppercase tracking-wider mb-1">Fields</p>
              <p className="text-xl font-bold text-[#F0EDE8] tabular-nums">{fieldsCount}</p>
            </div>
            <div>
              <p className="text-xs text-[#9BA89D] font-medium uppercase tracking-wider mb-1">Acres</p>
              <p className="text-xl font-bold text-[#F0EDE8] tabular-nums">{acreage}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.12] transition-colors duration-200">
              <h3 className="font-bold text-lg text-[#F0EDE8] flex items-center gap-2 border-b border-white/[0.06] pb-4 mb-5 text-balance">
                <User className="w-5 h-5 text-emerald-400" />
                <span>Personal Information</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <InputField id="input-name" label="Farmer Name" value={name} onChange={(e:any) => setName(e.target.value)} />
                <InputField id="input-phone" label="Phone Number (Aadhaar Linked)" value={phone} onChange={(e:any) => setPhone(e.target.value)} />
                <InputField id="input-email" label="Email Address (Optional)" type="email" value={email} onChange={(e:any) => setEmail(e.target.value)} />
                <InputField id="input-farm" label="Farm / Registry Name" value={farmName} onChange={(e:any) => setFarmName(e.target.value)} />
              </div>
            </div>

            <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.12] transition-colors duration-200">
              <h3 className="font-bold text-lg text-[#F0EDE8] flex items-center gap-2 border-b border-white/[0.06] pb-4 mb-5 text-balance">
                <Map className="w-5 h-5 text-emerald-400" />
                <span>Location Details</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <InputField id="input-state" label="State" value={state} onChange={(e:any) => setState(e.target.value)} />
                <InputField id="input-district" label="District" value={district} onChange={(e:any) => setDistrict(e.target.value)} />
                <InputField id="input-pin" label="PIN Code" value={pinCode} onChange={(e:any) => setPinCode(e.target.value)} />
              </div>
            </div>

            <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.12] transition-colors duration-200">
              <h3 className="font-bold text-lg text-[#F0EDE8] flex items-center gap-2 border-b border-white/[0.06] pb-4 mb-5 text-balance">
                <Sprout className="w-5 h-5 text-emerald-400" />
                <span>Farm Land Specs</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <InputField id="input-acreage" label="Total Area (Acres)" type="number" value={acreage} onChange={(e:any) => setAcreage(Number(e.target.value))} />
                <InputField id="input-fields" label="Number of Fields" type="number" value={fieldsCount} onChange={(e:any) => setFieldsCount(Number(e.target.value))} />
                <InputField id="input-crop" label="Main Sown Crop" value={mainCrop} onChange={(e:any) => setMainCrop(e.target.value)} />
                <InputField id="input-soil" label="Soil Category" value={soilType} onChange={(e:any) => setSoilType(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-[#0F1510] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.12] transition-colors duration-200">
              <h3 className="font-bold text-lg text-[#F0EDE8] flex items-center gap-2 border-b border-white/[0.06] pb-4 mb-5 text-balance">
                <Bell className="w-5 h-5 text-[#F59E0B]" />
                <span>Notification Settings</span>
              </h3>

              <div className="space-y-2">
                {[
                  { id: 'toggle-sms', label: 'SMS Reminders', desc: 'Receive calendar crop water tasks', state: smsAlerts, setter: setSmsAlerts },
                  { id: 'toggle-weather', label: 'Severe Weather Alerts', desc: 'Rain, storms, heat waves alerts', state: weatherAlerts, setter: setWeatherAlerts },
                  { id: 'toggle-mandi', label: 'Mandi Price Updates', desc: 'Daily favorite crops rate peaks', state: mandiAlerts, setter: setMandiAlerts },
                  { id: 'toggle-pest', label: 'Pest Rust Outbreaks', desc: 'Alerts in nearby 15km village blocks', state: pestWarnings, setter: setPestWarnings },
                ].map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 rounded-xl hover:bg-[#141B15] transition-colors duration-200 cursor-pointer group" onClick={() => item.setter(!item.state)}>
                    <div>
                      <p className="font-medium text-[#F0EDE8] text-sm group-hover:text-emerald-400 transition-colors duration-200">{item.label}</p>
                      <p className="text-[11px] text-[#9BA89D] mt-0.5">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer" onClick={e => e.stopPropagation()}>
                      <input id={item.id} type="checkbox" checked={item.state} onChange={e => item.setter(e.target.checked)} className="sr-only peer" />
                      <div className="w-9 h-5 bg-white/[0.09] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#9BA89D] peer-checked:after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-emerald-500/[0.05] border border-emerald-500/20 p-5 rounded-2xl text-sm space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <Compass className="w-5 h-5" />
                <span>Linked GPS coordinates:</span>
              </div>
              <p className="leading-relaxed bg-[#141B15] p-3 rounded-xl border border-white/[0.06] text-[#9BA89D]">
                Latitude: <strong className="text-[#F0EDE8] tabular-nums">30.9084° N</strong><br />
                Longitude: <strong className="text-[#F0EDE8] tabular-nums">75.8573° E</strong>
              </p>
              <div className="flex gap-1.5 items-center text-[10px] text-emerald-400/80 font-bold uppercase tracking-wide">
                <ShieldCheck className="w-4 h-4" />
                <span>Synced via Aadhaar card registry</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-3 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
            >
              <Save className="w-5 h-5" />
              <span>Save Profile Settings</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
