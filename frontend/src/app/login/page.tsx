'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuthStore } from '@/store/useAuthStore';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const setToken = useAuthStore((state) => state.setToken);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080';

    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        email,
        password,
      });
      setToken(res.data.token);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Authentication failed. Please verify your corporate credentials.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-[#030712] text-white px-4 relative overflow-hidden box-border font-sans">
      
      {/* CINEMATIC MESH GRADIENT SHADERS (Animated Background Glows) */}
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none animate-pulse"></div>
      <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none animate-pulse" style={{ animationDuration: '6s' }}></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[160px] pointer-events-none"></div>

      {/* Grid Pattern Overlay for High-End Tech Look */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none"></div>

      {/* Premium Glassmorphic Card Container */}
      <div className="w-full max-w-md p-8 sm:p-10 rounded-[2rem] bg-slate-900/40 backdrop-blur-2xl border border-white/15 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative z-10 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Top Brand Tag */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-emerald-500 p-0.5 mb-4 shadow-lg shadow-amber-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-xl">
              ⚡
            </div>
          </div>
          <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-amber-400 text-[11px] font-bold uppercase tracking-widest mb-3">
            Elitecore Enterprise
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Workspace Portal
          </h1>
          <p className="text-xs text-slate-400 mt-1.5 max-w-[280px]">
            Secure authentication for enterprise solar digital twins & telemetry feeds.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-xs text-center flex items-center justify-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Corporate Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3.5 rounded-xl bg-slate-950/60 border border-white/10 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white text-sm transition shadow-inner placeholder:text-slate-600"
              placeholder="engineer@elitecoresolar.com"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">Password</label>
              <span className="text-[11px] text-amber-400 hover:underline cursor-pointer font-medium">Forgot?</span>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3.5 rounded-xl bg-slate-950/60 border border-white/10 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white text-sm transition shadow-inner placeholder:text-slate-600"
              placeholder="••••••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 mt-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-emerald-400 hover:opacity-90 text-slate-950 font-black text-sm transition shadow-xl shadow-amber-500/20 cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin"></span>
                Verifying Session...
              </span>
            ) : (
              <span>Authenticate & Launch </span>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <p className="text-xs text-slate-400">
            Need hardware or node access?{' '}
            <span 
              className="text-amber-400 font-bold cursor-pointer hover:underline" 
              onClick={() => router.push('/signup')}
            >
              Request Provisioning
            </span>
          </p>
        </div>

      </div>
    </div>
  );
}