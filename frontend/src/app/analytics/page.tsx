'use client';

import React, { useState, useEffect } from 'react';

interface AnalyticsData {
  current_kw: number;
  inverter_temp: number;
  ev_charging_speed: number;
  timestamp: string;
}

export default function AnalyticsAndBillingPage() {
  const [telemetry, setTelemetry] = useState<AnalyticsData>({
    current_kw: 4.57,
    inverter_temp: 39.7,
    ev_charging_speed: 9.10,
    timestamp: '',
  });

  const [timeRange, setTimeRange] = useState<'monthly' | 'yearly'>('monthly');
  const [showAdModal, setShowAdModal] = useState<boolean>(true);
  const [showPricingModal, setShowPricingModal] = useState<boolean>(false);
  const [selectedPlan, setSelectedPlan] = useState('pro');

  useEffect(() => {
    const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://127.0.0.1:8080';
    const ws = new WebSocket(`${WS_URL}/ws/telemetry`);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setTelemetry(data);
      } catch (err) {
        console.error('Failed to parse telemetry', err);
      }
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
    };
  }, []);

  const totalPanels = 6;
  const kwPerPanel = (telemetry.current_kw / totalPanels).toFixed(2);
  const estimatedDailySavingsUSD = (telemetry.current_kw * 4.2 * 0.18).toFixed(2); 
  const estimatedMonthlySavingsUSD = (Number(estimatedDailySavingsUSD) * 30).toFixed(2);

  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen w-full bg-[#07090e] text-white flex flex-col p-4 sm:p-6 gap-6 box-border relative overflow-y-auto">
      
      {/* 1. AUTOMATIC SUBSCRIPTION PROMOTION AD POPUP MODAL */}
      {showAdModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xl z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative flex flex-col items-center text-center">
            
            <button 
              onClick={() => setShowAdModal(false)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
            >
              ✕
            </button>

            <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-emerald-400 text-xs font-semibold mb-4">
               Elitecore Solar Infrastructure Offer
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">Upgrade to Elitecore Pro Intelligence</h2>
            <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
              Unlock advanced SLA guarantees, automated cloud telemetry synchronization, and elite multi-site solar grid responsibilities.
            </p>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 w-full mb-6 flex flex-col gap-2">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Standard Infrastructure:</span>
                <span className="line-through">$49 / mo</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-emerald-400">
                <span>Elitecore Special Offer:</span>
                <span>$29 / mo (Save 40%)</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <button 
                onClick={() => {
                  setShowAdModal(false);
                  setShowPricingModal(true);
                }}
                className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl transition shadow-lg cursor-pointer"
              >
                Claim Upgrade Now 🚀
              </button>
              <button 
                onClick={() => setShowAdModal(false)}
                className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs sm:text-sm rounded-xl transition cursor-pointer border border-slate-700"
              >
                Skip
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 2. APPLE-STYLE GLASSMORPHIC SUBSCRIPTION PLANS POPUP MODAL */}
      {showPricingModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xl z-50 flex items-center justify-center p-4 animate-in fade-in duration-300 overflow-y-auto">
          <div className="bg-slate-900/90 border border-white/10 rounded-3xl p-6 sm:p-10 max-w-5xl w-full shadow-2xl backdrop-blur-2xl relative flex flex-col items-center text-center my-auto">
            
            <button 
              onClick={() => setShowPricingModal(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
            >
              ✕
            </button>

            <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-400 text-xs font-semibold mb-3">
               Elitecore Solar Infrastructure Tiers
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">Feature Requirements & Responsibilities</h2>
            <p className="text-xs sm:text-sm text-slate-400 mb-8 max-w-lg">
              Select your enterprise tier to define system responsibilities, telemetry bandwidth, and hardware maintenance guarantees.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full mb-8 text-left">
              
              <div 
                onClick={() => setSelectedPlan('starter')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${selectedPlan === 'starter' ? 'bg-amber-500/10 border-amber-400/60 shadow-lg' : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'}`}
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-300 mb-1">Starter Site Package</h3>
                  <div className="text-2xl font-extrabold text-white mb-3">$12 <span className="text-xs font-normal text-slate-400">/ mo</span></div>
                  <div className="text-[11px] font-semibold text-amber-400 mb-2 uppercase tracking-wide">Feature Requirements:</div>
                  <ul className="space-y-1.5 text-xs text-slate-300 mb-4">
                    <li>✓ Single Solar Array Monitoring</li>
                    <li>✓ Basic Web WebSocket Feed</li>
                  </ul>
                  <div className="text-[11px] font-semibold text-slate-400 mb-2 uppercase tracking-wide">Responsibility SLA:</div>
                  <ul className="space-y-1.5 text-xs text-slate-400 mb-4">
                    <li>• 48-hour email support response</li>
                  </ul>
                </div>
                <button className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition">Select Starter</button>
              </div>

              <div 
                onClick={() => setSelectedPlan('pro')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between relative overflow-hidden ${selectedPlan === 'pro' ? 'bg-gradient-to-b from-amber-500/20 to-slate-900/90 border-amber-400 shadow-xl' : 'bg-slate-950/40 border-slate-800'}`}
              >
                <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 text-[9px] font-extrabold px-3 py-1 rounded-bl-xl uppercase tracking-wider">Elitecore Standard</div>
                <div>
                  <h3 className="text-sm font-bold text-amber-400 mb-1">Enterprise Pro</h3>
                  <div className="text-3xl font-extrabold text-white mb-3">$29 <span className="text-xs font-normal text-slate-400">/ mo</span></div>
                  <div className="text-[11px] font-semibold text-amber-400 mb-2 uppercase tracking-wide">Feature Requirements:</div>
                  <ul className="space-y-1.5 text-xs text-slate-200 mb-4">
                    <li>✓ Unlimited 3D Digital Twins</li>
                    <li>✓ Real-time Low-Latency Stream</li>
                    <li>✓ AI Predictive Fault Analysis</li>
                  </ul>
                  <div className="text-[11px] font-semibold text-slate-400 mb-2 uppercase tracking-wide">Responsibility SLA:</div>
                  <ul className="space-y-1.5 text-xs text-slate-300 mb-4">
                    <li>• 99.8% Uptime Guarantee</li>
                    <li>• 4-hour emergency support SLA</li>
                  </ul>
                </div>
                <button className="w-full py-2.5 bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl transition shadow-md">Active Selection</button>
              </div>

              <div 
                onClick={() => setSelectedPlan('ultimate')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${selectedPlan === 'ultimate' ? 'bg-emerald-500/10 border-emerald-400/60 shadow-lg' : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'}`}
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-300 mb-1">Global Ultimate Grid</h3>
                  <div className="text-2xl font-extrabold text-white mb-3">$79 <span className="text-xs font-normal text-slate-400">/ mo</span></div>
                  <div className="text-[11px] font-semibold text-emerald-400 mb-2 uppercase tracking-wide">Feature Requirements:</div>
                  <ul className="space-y-1.5 text-xs text-slate-300 mb-4">
                    <li>✓ Multi-Site Enterprise Grids</li>
                    <li>✓ Dedicated Cloud Instance</li>
                  </ul>
                  <div className="text-[11px] font-semibold text-slate-400 mb-2 uppercase tracking-wide">Responsibility SLA:</div>
                  <ul className="space-y-1.5 text-xs text-slate-400 mb-4">
                    <li>• 24/7 Dedicated Lead Engineer</li>
                  </ul>
                </div>
                <button className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition">Select Ultimate</button>
              </div>

            </div>

            <div className="flex gap-3 w-full max-w-md">
              <button 
                onClick={() => {
                  alert(`Elitecore Infrastructure Contract Confirmed for ${selectedPlan.toUpperCase()} Plan!`);
                  setShowPricingModal(false);
                }}
                className="flex-1 py-3 bg-gradient-to-r from-amber-400 to-emerald-400 hover:opacity-90 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl transition shadow-lg cursor-pointer"
              >
                Confirm & Initialize SLA 
              </button>
              <button 
                onClick={() => setShowPricingModal(false)}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm rounded-xl transition cursor-pointer border border-white/10"
              >
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 3. Header & Navigation */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950/70 px-5 py-4 rounded-2xl border border-slate-800/80 backdrop-blur-xl shadow-lg shrink-0">
        <div className="flex items-center gap-4">
          <a href="/dashboard" className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-xl transition shadow-md border border-slate-700">
            ← Back to Dashboard
          </a>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-emerald-400 tracking-wide">Elitecore Enterprise Analytics & Billing</h1>
            <p className="text-xs text-slate-400">Comprehensive site telemetry, financial savings, and infrastructure SLA management.</p>
          </div>
        </div>

        {/* Time Toggle */}
        <div className="flex bg-slate-900/90 p-1.5 rounded-xl border border-slate-800">
          <button 
            onClick={() => setTimeRange('monthly')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${timeRange === 'monthly' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Monthly View
          </button>
          <button 
            onClick={() => setTimeRange('yearly')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${timeRange === 'yearly' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Yearly View
          </button>
        </div>
      </div>

      {/* 4. Top Summary Grid: Subscription & System Health */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        
        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-xl backdrop-blur-md flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Elitecore Contract Tier</span>
            <h3 className="text-lg font-extrabold text-white mt-1">Enterprise Pro (US Site)</h3>
            <p className="text-xs text-emerald-400 mt-0.5">Active SLA & Auto-Renewing</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex justify-between text-xs text-slate-400">
            <span>Next Billing:</span>
            <span className="text-white font-semibold">Aug 28, 2026</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-xl backdrop-blur-md flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">System Health Status</span>
            <h3 className="text-lg font-extrabold text-emerald-400 mt-1 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              99.8% Optimal
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Zero critical faults recorded</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex justify-between text-xs text-slate-400">
            <span>Inverter Temp:</span>
            <span className="text-orange-400 font-semibold">{telemetry.inverter_temp.toFixed(1)} °C</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-xl backdrop-blur-md flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Estimated Financial Savings</span>
            <h3 className="text-xl font-extrabold text-amber-400 mt-1">${estimatedMonthlySavingsUSD} <span className="text-xs font-normal text-slate-400">/ mo</span></h3>
            <p className="text-xs text-slate-400 mt-0.5">Calculated via live feed</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex justify-between text-xs text-slate-400">
            <span>Daily Average:</span>
            <span className="text-white font-semibold">${estimatedDailySavingsUSD}</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-xl backdrop-blur-md flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Active Output Feed</span>
            <h3 className="text-xl font-extrabold text-emerald-400 mt-1">{telemetry.current_kw.toFixed(2)} <span className="text-xs font-normal text-slate-400">kW</span></h3>
            <p className="text-xs text-slate-400 mt-0.5">Real-time  telemetry</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex justify-between text-xs text-slate-400">
            <span>EV Station Draw:</span>
            <span className="text-purple-400 font-semibold">{telemetry.ev_charging_speed.toFixed(2)} kW/h</span>
          </div>
        </div>

      </div>

      {/* 5. Detailed Site Breakdown & Panel Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 shrink-0">
        
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-xl flex flex-col gap-6">
          <div className="flex justify-between items-center border-b pb-4 border-slate-800">
            <div>
              <h3 className="font-extrabold text-base text-white">Avanger House — Site Telemetry & Panel Breakdown</h3>
              <p className="text-xs text-slate-400 mt-0.5">Property Address: 742 Evergreen Terrace, Springfield, US</p>
            </div>
            <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold rounded-full">Model ID: AV-US-02</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400">Total Installed Panels</span>
              <h4 className="text-xl font-bold text-white mt-1">{totalPanels} Units</h4>
              <span className="text-[10px] text-emerald-400 mt-1 block">Monocrystalline High-Eff</span>
            </div>
            <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400">Per Panel Yield</span>
              <h4 className="text-xl font-bold text-amber-400 mt-1">{kwPerPanel} kW</h4>
              <span className="text-[10px] text-slate-400 mt-1 block">Instantaneous output</span>
            </div>
            <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-400">Inverter Current Output</span>
              <h4 className="text-xl font-bold text-orange-400 mt-1">{(telemetry.current_kw * 13.5).toFixed(1)} A</h4>
              <span className="text-[10px] text-slate-400 mt-1 block">AC Grid Synchronized</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Individual Solar Panel Array Status</h4>
            {[1, 2, 3, 4, 5, 6].map((panelIdx) => (
              <div key={panelIdx} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-xl border border-slate-800/60 text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span className="font-semibold text-white">Solar Panel Unit #{panelIdx} (Avanger Roof)</span>
                </div>
                <div className="flex items-center gap-6">
                  <span className="text-slate-400">Efficiency: <strong className="text-emerald-400">98.4%</strong></span>
                  <span className="text-amber-400 font-bold">{(Number(kwPerPanel) * (0.95 + panelIdx * 0.01)).toFixed(2)} kW</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-base text-white mb-1">Financial & Billing Overview</h3>
            <p className="text-xs text-slate-400 mb-6">Subscription fees and net savings summary.</p>

            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center py-2 border-b border-slate-800">
                <span className="text-slate-400">Gross Energy Generated:</span>
                <span className="text-white font-bold">{(telemetry.current_kw * 140).toFixed(1)} kWh ({timeRange})</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-800">
                <span className="text-slate-400">Grid Export Savings:</span>
                <span className="text-emerald-400 font-bold">+${(Number(estimatedMonthlySavingsUSD) * 0.8).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-800">
                <span className="text-slate-400">Elitecore Platform License:</span>
                <span className="text-slate-300 font-bold">$29.00 / mo</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-800">
                <span className="text-slate-400 font-bold">Net Monthly Profit:</span>
                <span className="text-amber-400 font-extrabold text-sm">${(Number(estimatedMonthlySavingsUSD) - 29).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800">
            <button 
              onClick={handleDownloadPDF}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs rounded-xl transition shadow-lg cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Download Detailed PDF Report</span> 📄
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}