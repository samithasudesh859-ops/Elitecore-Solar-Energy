'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { useAuthStore } from '@/store/useAuthStore';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organization, setOrganization] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const setToken = useAuthStore((state) => state.setToken);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8080';

    try {
      // Backend signup endpoint request
      const res = await axios.post(`${API_URL}/api/auth/signup`, {
        name,
        email,
        password,
        organization,
      });
      
      if (res.data.token) {
        setToken(res.data.token);
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed. Please check your details.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-screen items-center justify-center bg-[#030712] text-white px-4 py-8 relative overflow-hidden box-border font-sans">
      
      {/* CINEMATIC MESH GRADIENT SHADERS (Animated Background Glows) */}
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none animate-pulse"></div>
      <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none animate-pulse" style={{ animationDuration: '6s' }}></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[160px] pointer-events-none"></div>

      {/* Grid Pattern Overlay for High-End Tech Look */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none"></div>

      {/* Premium Glassmorphic Card Container */}
      <div className="w-full max-w-md p-8 sm:p-10 rounded-[2rem] bg-slate-900/40 backdrop-blur-2xl border border-white/15 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative z-10 animate-in fade-in zoom-in-95 duration-500 my-auto">
        
        {/* Top Brand Tag */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-emerald-500 p-0.5 mb-3 shadow-lg shadow-amber-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-xl">
              ⚡
            </div>
          </div>
          <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-amber-400 text-[11px] font-bold uppercase tracking-widest mb-2">
            Elitecore Enterprise
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Provision Account
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-[280px]">
            Register your corporate organization and initialize digital twin telemetry.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-xs text-center flex items-center justify-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-white/10 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white text-sm transition shadow-inner placeholder:text-slate-600"
              placeholder="elitecore@ pvt/ltd"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Organization Name</label>
            <input
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-white/10 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white text-sm transition shadow-inner placeholder:text-slate-600"
              placeholder="elitecore"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Corporate Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-white/10 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white text-sm transition shadow-inner placeholder:text-slate-600"
              placeholder="admin@elitecoresolar.com"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-white/10 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 text-white text-sm transition shadow-inner placeholder:text-slate-600"
              placeholder="••••••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-emerald-400 hover:opacity-90 text-slate-950 font-black text-sm transition shadow-xl shadow-amber-500/20 cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin"></span>
                Creating Enterprise Node...
              </span>
            ) : (
              <span>Initialize & Register </span>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10 text-center">
          <p className="text-xs text-slate-400">
            Already have an active account?{' '}
            <span 
              className="text-amber-400 font-bold cursor-pointer hover:underline" 
              onClick={() => router.push('/login')}
            >
              Sign In
            </span>
          </p>
        </div>

      </div>
    </div>
  );
}