'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import SolarCanvas from '@/canvas/SolarCanvas';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { token, logout } = useAuthStore();

  const [telemetry, setTelemetry] = useState({
    current_kw: 4.83,
    inverter_temp: 42.6,
    ev_charging_speed: 7.70,
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('pro');

  // Check Authentication
  useEffect(() => {
    if (!token) {
      router.push('/login');
    }
  }, [token, router]);

  // WebSocket Telemetry Connection
  useEffect(() => {
    const wsUrl = 'ws://127.0.0.1:8080/ws/telemetry';
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setTelemetry(data);
      } catch (err) {
        console.error('Failed to parse WS data', err);
      }
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
    };
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-screen bg-[#07090e] text-white overflow-hidden relative">
      
      {/* Mobile Top Header Bar */}
      <div className="lg:hidden flex justify-between items-center bg-slate-950/80 px-4 py-3 border-b border-slate-800/80 backdrop-blur-xl sticky top-0 z-40 shrink-0">
        <h1 className="text-lg font-bold bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
          Elitecore Solar 
        </h1>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
        >
          ☰
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 border-r border-slate-800/80 p-6 flex flex-col justify-between bg-slate-950/95 lg:bg-slate-950/70 backdrop-blur-2xl transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div>
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-xl font-extrabold bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent hidden lg:block">
              Elitecore Solar
            </h1>
            <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden text-slate-400 hover:text-white text-lg font-bold">✕</button>
          </div>

          <nav className="space-y-2">
            <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 rounded-xl bg-amber-500/10 text-amber-400 font-medium border border-amber-500/20">
              Dashboard
            </Link>
            <Link href="/3d-digital-twin" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 rounded-xl hover:bg-slate-900/60 text-slate-400 hover:text-white transition">
              3D Digital Twin
            </Link>
            <Link href="/analytics" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2.5 rounded-xl hover:bg-slate-900/60 text-slate-400 hover:text-white transition">
              Analytics & Billing
            </Link>
          </nav>
        </div>

        {/* Bottom Sidebar: Premium Pro Promotion */}
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-slate-900 to-emerald-500/10 border border-amber-500/30 shadow-lg relative overflow-hidden">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-sm"></span>
              <span className="text-xs font-extrabold text-amber-400 uppercase tracking-wider">PREMIUM PRO</span>
            </div>
            <p className="text-[11px] text-slate-300 mb-3 leading-relaxed">
              Unlock AI fault detection & multi-site monitoring.
            </p>
            <button 
              onClick={() => { setShowUpgradeModal(true); setMobileMenuOpen(false); }}
              className="w-full py-2 bg-gradient-to-r from-amber-400 to-emerald-400 hover:opacity-90 text-slate-950 font-extrabold text-xs rounded-xl transition shadow-md cursor-pointer"
            >
              Upgrade Now ✨
            </button>
          </div>

          <button
            onClick={handleLogout}
            className="w-full py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition text-sm font-medium shadow-lg cursor-pointer flex items-center justify-center gap-2"
          >
            <span>🚪</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto flex flex-col gap-6">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-800/80 shrink-0">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Workspace Overview</h2>
            <p className="text-xs sm:text-sm text-slate-400">Elitecore real-time telemetry and 3D environment monitoring.</p>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold rounded-full flex items-center gap-1.5">
              <span></span> Pro Tier Active
            </div>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold tracking-wide">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span>Live Stream Active</span>
            </div>
          </div>
        </header>

        {/* Live Telemetry Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 shrink-0">
          <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md shadow-xl relative overflow-hidden group hover:border-amber-500/40 transition">
            <h3 className="text-xs sm:text-sm font-medium text-slate-400 mb-2">Live Generation</h3>
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-400 tracking-tight">
              {Number(telemetry.current_kw).toFixed(2)} <span className="text-base sm:text-lg font-normal text-slate-400">kW</span>
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md shadow-xl relative overflow-hidden group hover:border-orange-500/40 transition">
            <h3 className="text-xs sm:text-sm font-medium text-slate-400 mb-2">Inverter Temperature</h3>
            <p className="text-2xl sm:text-3xl font-extrabold text-orange-400 tracking-tight">
              {Number(telemetry.inverter_temp).toFixed(1)} <span className="text-base sm:text-lg font-normal text-slate-400">°C</span>
            </p>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md shadow-xl relative overflow-hidden group hover:border-emerald-500/40 transition sm:col-span-2 lg:col-span-1">
            <h3 className="text-xs sm:text-sm font-medium text-slate-400 mb-2">EV Charging Speed</h3>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tracking-tight">
              {Number(telemetry.ev_charging_speed).toFixed(2)} <span className="text-base sm:text-lg font-normal text-slate-400">kW/h</span>
            </p>
          </div>
        </div>

        {/* 3D Digital Twin Environment Section (Fully Fitted Camera View without Clipping) */}
        <div className="flex-1 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md overflow-hidden shadow-2xl relative min-h-[350px] flex flex-col">
          <div className="absolute top-4 left-4 z-10 bg-slate-950/80 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-800 shadow-lg pointer-events-none">
            <h3 className="text-xs sm:text-sm font-bold text-white">3D Digital Twin Environment</h3>
            <p className="text-[11px] sm:text-xs text-slate-400">Elitecore Interactive R3F View</p>
          </div>
          <div className="w-full h-full">
            <SolarCanvas />
          </div>
        </div>
      </main>

      {/* APPLE-STYLE GLASSMORPHIC SUBSCRIPTION PLANS POPUP MODAL */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xl z-50 flex items-center justify-center p-4 animate-in fade-in duration-300 overflow-y-auto">
          <div className="bg-slate-900/90 border border-white/10 rounded-3xl p-6 sm:p-10 max-w-4xl w-full shadow-2xl backdrop-blur-2xl relative flex flex-col items-center text-center my-auto">
            
            {/* Close Button */}
            <button 
              onClick={() => setShowUpgradeModal(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
            >
              ✕
            </button>

            <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-400 text-xs font-semibold mb-3">
              ✨ Elitecore Infrastructure Tiers & SLA
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">Choose Your Power Intelligence</h2>
            <p className="text-xs sm:text-sm text-slate-400 mb-8 max-w-md">
              Upgrade your solar ecosystem with advanced real-time telemetry, automated reporting, and Elitecore infrastructure responsibilities.
            </p>

            {/* Pricing Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full mb-8 text-left">
              
              {/* Plan 1 */}
              <div 
                onClick={() => setSelectedPlan('starter')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${selectedPlan === 'starter' ? 'bg-amber-500/10 border-amber-400/60 shadow-lg' : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'}`}
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-300 mb-1">Starter Site</h3>
                  <div className="text-2xl font-extrabold text-white mb-3">$12 <span className="text-xs font-normal text-slate-400">/ mo</span></div>
                  <ul className="space-y-1.5 text-xs text-slate-300 mb-4">
                    <li>✓ 1 Solar Array Model</li>
                    <li>✓ Standard Telemetry</li>
                    <li>✓ 48-hour Support SLA</li>
                  </ul>
                </div>
                <button className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition">Select Starter</button>
              </div>

              {/* Plan 2: Pro */}
              <div 
                onClick={() => setSelectedPlan('pro')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between relative overflow-hidden ${selectedPlan === 'pro' ? 'bg-gradient-to-b from-amber-500/20 to-slate-900/90 border-amber-400 shadow-xl' : 'bg-slate-950/40 border-slate-800'}`}
              >
                <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 text-[9px] font-extrabold px-3 py-1 rounded-bl-xl uppercase tracking-wider">Most Popular</div>
                <div>
                  <h3 className="text-sm font-bold text-amber-400 mb-1">Enterprise Pro</h3>
                  <div className="text-3xl font-extrabold text-white mb-3">$29 <span className="text-xs font-normal text-slate-400">/ mo</span></div>
                  <ul className="space-y-1.5 text-xs text-slate-200 mb-4">
                    <li>✓ Unlimited 3D Twins</li>
                    
                    <li>✓ AI Fault Detection</li>
                    <li>✓ 99.8% Uptime SLA</li>
                  </ul>
                </div>
                <button className="w-full py-2.5 bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl transition shadow-md">Active Selection</button>
              </div>

              {/* Plan 3 */}
              <div 
                onClick={() => setSelectedPlan('ultimate')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${selectedPlan === 'ultimate' ? 'bg-emerald-500/10 border-emerald-400/60 shadow-lg' : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'}`}
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-300 mb-1">Global Ultimate</h3>
                  <div className="text-2xl font-extrabold text-white mb-3">$79 <span className="text-xs font-normal text-slate-400">/ mo</span></div>
                  <ul className="space-y-1.5 text-xs text-slate-300 mb-4">
                    <li>✓ Multi-Site Enterprise Grid</li>
                    <li>✓ Dedicated Cloud Instance</li>
                    <li>✓ 24/7 Priority Engineer</li>
                  </ul>
                </div>
                <button className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition">Select Ultimate</button>
              </div>

            </div>

            <div className="flex gap-3 w-full max-w-md">
              <button 
                onClick={() => {
                  alert(`Elitecore Infrastructure Contract Confirmed for ${selectedPlan.toUpperCase()} Plan!`);
                  setShowUpgradeModal(false);
                }}
                className="flex-1 py-3 bg-gradient-to-r from-amber-400 to-emerald-400 hover:opacity-90 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl transition shadow-lg cursor-pointer"
              >
                Confirm & Initialize SLA 💳
              </button>
              <button 
                onClick={() => setShowUpgradeModal(false)}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm rounded-xl transition cursor-pointer border border-white/10"
              >
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}