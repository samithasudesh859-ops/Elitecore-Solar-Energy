'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CameraControls, Html, Environment, useGLTF, Line } from '@react-three/drei';
import * as THREE from 'three';
import hotspotData from '@/data/hotspots.json';

interface TelemetryData {
  current_kw: number;
  inverter_temp: number;
  ev_charging_speed: number;
  timestamp: string;
}

// Proximity-based Visible/Invisible Hotspot Component (Optimized for Mobile & Desktop)
function HotspotLabel({ 
  item, 
  pos, 
  telemetry, 
  onSelect, 
  maxDistance = 16 
}: { 
  item: any; 
  pos: [number, number, number]; 
  telemetry: TelemetryData; 
  onSelect: (item: any) => void;
  maxDistance?: number;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const { camera } = useThree();

  useFrame(() => {
    const labelPos = new THREE.Vector3(...pos);
    const distance = camera.position.distanceTo(labelPos);
    setIsVisible(distance <= maxDistance);
  });

  if (!isVisible) return null;

  let liveValue = '';
  if (item.type === 'solar') liveValue = `${telemetry.current_kw.toFixed(2)} kW`;
  if (item.type === 'inverter') liveValue = `${telemetry.inverter_temp.toFixed(1)} °C`;
  if (item.type === 'ev') liveValue = `${telemetry.ev_charging_speed.toFixed(2)} kW/h`;

  const cardStyle = 
    item.color === 'emerald' ? 'bg-emerald-950/95 border-emerald-400/60 text-emerald-300 shadow-emerald-500/20' :
    item.color === 'blue' ? 'bg-blue-950/95 border-blue-400/60 text-blue-300 shadow-blue-500/20' : 
    'bg-purple-950/95 border-purple-400/60 text-purple-300 shadow-purple-500/20';

  return (
    <Html position={pos} center zIndexRange={[100, 0]}>
      <div 
        onClick={() => onSelect(item)}
        className={`w-32 sm:w-44 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl backdrop-blur-xl border shadow-2xl cursor-pointer transition-all duration-300 hover:scale-105 flex items-center gap-2 pointer-events-auto animate-in fade-in duration-200 ${cardStyle}`}
      >
        <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full animate-ping bg-emerald-400 shrink-0"></span>
        <div className="flex flex-col overflow-hidden">
          <span className="text-[8px] sm:text-[9px] uppercase tracking-wider font-semibold opacity-80 truncate">{item.name}</span>
          <span className="text-[11px] sm:text-xs font-extrabold text-white">{liveValue}</span>
        </div>
      </div>
    </Html>
  );
}

// 3D Studio Stage, House Model & Multi-Solar Energy Flow Lines
function HouseModel({ 
  onPositionsFound, 
  onSolarPositionsCollected,
  powerMode 
}: { 
  onPositionsFound: (positions: Record<string, [number, number, number]>) => void;
  onSolarPositionsCollected: (positions: [number, number, number][]) => void;
  powerMode: boolean;
}) {
  const { scene } = useGLTF('/solar-house.glb');
  const groupRef = useRef<THREE.Group>(null);
  
  const lineInverterToEvRef = useRef<any>(null);
  const solarLineRefs = useRef<any[]>([]);
  const isProcessedRef = useRef(false);

  const [positions, setPositions] = useState<Record<string, [number, number, number]>>({
    solar: [1.5, 3.3, 1.0],
    inverter: [1.1, 0.8, 1.1],
    ev: [-1.8, 0.4, 1.6],
  });

  const [solarPoints, setSolarPoints] = useState<[number, number, number][]>([
    [1.5, 3.3, 1.0]
  ]);

  useEffect(() => {
    if (!scene || isProcessedRef.current) return;

    const computedPositions: Record<string, [number, number, number]> = {};
    const collectedSolarCoords: [number, number, number][] = [];

    scene.traverse((child) => {
      const name = child.name.toLowerCase();

      if (name.includes('solar')) {
        const box = new THREE.Box3().setFromObject(child);
        const center = new THREE.Vector3();
        box.getCenter(center);
        const sPos: [number, number, number] = [center.x, center.y + 0.6, center.z];
        collectedSolarCoords.push(sPos);
      }

      if (name.includes('inverter')) {
        const box = new THREE.Box3().setFromObject(child);
        const center = new THREE.Vector3();
        box.getCenter(center);
        computedPositions['inverter'] = [center.x, center.y + 0.9, center.z + 0.2];
      }

      if (name.includes('ev')) {
        const box = new THREE.Box3().setFromObject(child);
        const center = new THREE.Vector3();
        box.getCenter(center);
        computedPositions['ev'] = [center.x, center.y + 1.2, center.z + 0.2];
      }
    });

    if (collectedSolarCoords.length > 0) {
      setSolarPoints(collectedSolarCoords);
      onSolarPositionsCollected(collectedSolarCoords);
      computedPositions['solar'] = collectedSolarCoords[0];
    }

    if (Object.keys(computedPositions).length > 0) {
      setPositions((prev) => ({ ...prev, ...computedPositions }));
      onPositionsFound(computedPositions);
      isProcessedRef.current = true;
    }
  }, [scene, onPositionsFound, onSolarPositionsCollected]);

  useFrame((state) => {
    if (!powerMode) return;
    const time = state.clock.getElapsedTime();
    
    solarLineRefs.current.forEach((line) => {
      if (line && line.material) {
        line.material.dashOffset = -time * 3.5;
      }
    });

    if (lineInverterToEvRef.current && lineInverterToEvRef.current.material) {
      lineInverterToEvRef.current.material.dashOffset = -time * 3.5;
    }
  });

  const inverterPos = positions['inverter'] || [1.1, 0.8, 1.1];
  const evPos = positions['ev'] || [-1.8, 0.4, 1.6];

  return (
    <group ref={groupRef}>
      <gridHelper args={[50, 50, '#1e293b', '#0f172a']} position={[0, -0.02, 0]} />
      <primitive object={scene} scale={1} position={[0, 0, 0]} />

      {powerMode && (
        <>
          {solarPoints.map((sPos, index) => (
            <Line 
              key={`solar-line-${index}`}
              ref={(el) => { if (el) solarLineRefs.current[index] = el; }}
              points={[sPos, inverterPos]} 
              color="#22c55e" 
              lineWidth={4} 
              transparent 
              opacity={0.85}
              dashed
              dashSize={0.35}
              gapSize={0.15}
            />
          ))}

          <Line 
            ref={lineInverterToEvRef}
            points={[inverterPos, evPos]} 
            color="#10b981" 
            lineWidth={5} 
            transparent 
            opacity={0.85}
            dashed
            dashSize={0.35}
            gapSize={0.15}
          />
        </>
      )}
    </group>
  );
}

useGLTF.preload('/solar-house.glb');

export default function DigitalTwinPage() {
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    current_kw: 0.0,
    inverter_temp: 0.0,
    ev_charging_speed: 0.0,
    timestamp: '',
  });

  const [solarHistory, setSolarHistory] = useState<number[]>([2.0, 3.2, 4.0, 3.5, 4.8, 4.5]);
  const [inverterHistory, setInverterHistory] = useState<number[]>([35.0, 36.2, 37.5, 38.0, 36.8, 37.0]);
  const [evHistory, setEvHistory] = useState<number[]>([6.5, 7.0, 7.8, 8.2, 7.9, 8.0]);

  const [hotspotPositions, setHotspotPositions] = useState<Record<string, [number, number, number]>>({});
  const [solarPositionsList, setSolarPositionsList] = useState<[number, number, number][]>([([1.5, 3.3, 1.0])]);
  const [selectedHotspot, setSelectedHotspot] = useState<any | null>(null);

  const [powerMode, setPowerMode] = useState<boolean>(false);
  const [showAnalyse, setShowAnalyse] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [timeRange, setTimeRange] = useState<'hour' | 'day' | 'month'>('day');

  const cameraControlRef = useRef<CameraControls>(null);

  useEffect(() => {
    const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://127.0.0.1:8080';
    const ws = new WebSocket(`${WS_URL}/ws/telemetry`);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setTelemetry(data);

        setSolarHistory((prev) => [...prev.slice(1), data.current_kw]);
        setInverterHistory((prev) => [...prev.slice(1), data.inverter_temp]);
        setEvHistory((prev) => [...prev.slice(1), data.ev_charging_speed]);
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

  const getDatasetByTimeRange = (metricType: 'solar' | 'inverter' | 'ev') => {
    let baseData = solarHistory;
    if (metricType === 'inverter') baseData = inverterHistory;
    if (metricType === 'ev') baseData = evHistory;

    if (timeRange === 'month') {
      return [baseData[0]*0.9, baseData[1]*1.1, baseData[2]*0.95, baseData[3]*1.2, baseData[4]*1.05, baseData[5]*1.15, baseData[0]*1.25, baseData[1]*1.1, baseData[2]*1.3, baseData[3]*1.15, baseData[4]*1.25, baseData[5]*1.4];
    } else if (timeRange === 'day') {
      return [baseData[0], baseData[1], baseData[2], baseData[3], baseData[4], baseData[5], baseData[4]*1.1, baseData[5]*1.05];
    }
    return baseData;
  };

  const generateProChartPath = (data: number[]) => {
    const min = Math.min(...data, 0);
    const max = Math.max(...data, 1);
    const range = max - min === 0 ? 1 : max - min;
    const width = 520;
    const height = 95;

    const points = data.map((val, idx) => {
      const x = 35 + (idx / (data.length - 1)) * (width - 55);
      const y = height - ((val - min) / range) * (height - 28) - 12;
      return { x, y };
    });

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const xc = (points[i].x + points[i + 1].x) / 2;
      const yc = (points[i].y + points[i + 1].y) / 2;
      path += ` Q ${points[i].x} ${points[i].y}, ${xc} ${yc}`;
    }
    path += ` L ${points[points.length - 1].x} ${points[points.length - 1].y}`;

    const areaPath = `${path} L ${width - 20} ${height - 10} L 35 ${height - 10} Z`;
    const lastPoint = points[points.length - 1];

    return { path, areaPath, lastPoint, min: min.toFixed(1), max: max.toFixed(1) };
  };

  const solarChart = generateProChartPath(getDatasetByTimeRange('solar'));
  const inverterChart = generateProChartPath(getDatasetByTimeRange('inverter'));
  const evChart = generateProChartPath(getDatasetByTimeRange('ev'));

  const handleViewPreset = (type: string) => {
    const controls = cameraControlRef.current;
    if (!controls) return;

    if (type === 'overview') {
      controls.setLookAt(18, 12, 18, 0, 1, 0, true);
    } else if (type === 'solar') {
      const pos = hotspotPositions['solar'] || [1.5, 3.3, 1.0];
      controls.setLookAt(pos[0] + 2.5, pos[1] + 2.0, pos[2] + 3.0, pos[0], pos[1], pos[2], true);
    } else if (type === 'inverter') {
      const pos = hotspotPositions['inverter'] || [1.1, 0.8, 1.1];
      controls.setLookAt(pos[0] + 2.0, pos[1] + 0.8, pos[2] + 2.2, pos[0], pos[1], pos[2], true);
    } else if (type === 'ev') {
      const pos = hotspotPositions['ev'] || [-1.8, 0.4, 1.6];
      controls.setLookAt(pos[0] - 2.0, pos[1] + 0.8, pos[2] + 2.2, pos[0], pos[1], pos[2], true);
    }
  };

  return (
    <div className="h-screen w-screen bg-[#07090e] text-white flex flex-col p-2 sm:p-4 gap-3 sm:gap-4 overflow-hidden box-border">
      
      {/* 1. Top Navigation & Header Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 bg-slate-950/70 px-4 sm:px-5 py-3 rounded-2xl border border-slate-800/80 backdrop-blur-xl shrink-0 shadow-lg">
        <div className="flex items-center justify-between w-full lg:w-auto gap-3">
          <a href="/dashboard" className="px-3 sm:px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium rounded-xl transition shadow-md border border-slate-700 shrink-0">
            ← Back
          </a>
          <div className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center gap-2 truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0"></span>
            <span className="text-[11px] sm:text-xs text-emerald-400 font-semibold tracking-wide truncate">Cinematic 3D Studio</span>
          </div>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-300 hover:text-white"
          >
            ☰
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800 overflow-x-auto w-full lg:w-auto">
          <button onClick={() => handleViewPreset('overview')} className="px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-[11px] sm:text-xs font-semibold rounded-lg transition shrink-0 cursor-pointer">Overview</button>
          <button onClick={() => handleViewPreset('solar')} className="px-2.5 sm:px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-[11px] sm:text-xs font-semibold rounded-lg transition shrink-0 cursor-pointer"> Solar Array</button>
          <button onClick={() => handleViewPreset('inverter')} className="px-2.5 sm:px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 text-[11px] sm:text-xs font-semibold rounded-lg transition shrink-0 cursor-pointer">Inverter</button>
          <button onClick={() => handleViewPreset('ev')} className="px-2.5 sm:px-3 py-1.5 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 text-[11px] sm:text-xs font-semibold rounded-lg transition shrink-0 cursor-pointer"> EV Charger</button>
        </div>
      </div>

      {/* 2. Top Live Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 shrink-0">
        <div className="p-3 sm:p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-xl backdrop-blur-md">
          <p className="text-xs text-slate-400">Live Generation</p>
          <h3 className="text-xl sm:text-2xl font-extrabold text-amber-400 mt-0.5">{telemetry.current_kw.toFixed(2)} <span className="text-xs sm:text-sm font-normal text-slate-400">kW</span></h3>
        </div>
        <div className="p-3 sm:p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-xl backdrop-blur-md">
          <p className="text-xs text-slate-400">Inverter Temperature</p>
          <h3 className="text-xl sm:text-2xl font-extrabold text-orange-400 mt-0.5">{telemetry.inverter_temp.toFixed(1)} <span className="text-xs sm:text-sm font-normal text-slate-400">°C</span></h3>
        </div>
        <div className="p-3 sm:p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-xl backdrop-blur-md">
          <p className="text-xs text-slate-400">EV Charging Speed</p>
          <h3 className="text-xl sm:text-2xl font-extrabold text-emerald-400 mt-0.5">{telemetry.ev_charging_speed.toFixed(2)} <span className="text-xs sm:text-sm font-normal text-slate-400">kW/h</span></h3>
        </div>
      </div>

      {/* 3. Main Workspace Area */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4 relative overflow-hidden">
        
        {/* Sidebar Controls */}
        <div className={`absolute lg:relative z-30 transition-all duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} w-20 bg-slate-950/90 lg:bg-slate-950/80 border border-slate-800/80 rounded-2xl p-3 flex flex-col items-center gap-4 shrink-0 shadow-xl backdrop-blur-md`}>
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider text-center">Controls</div>
          
          <button 
            onClick={() => setPowerMode(!powerMode)}
            className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center transition cursor-pointer border ${powerMode ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-lg shadow-emerald-500/20' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}`}
            title="Power Mode"
          >
            
            <span className="text-[8px] mt-0.5 font-semibold">Power</span>
          </button>

          <button 
            onClick={() => { setShowAnalyse(!showAnalyse); setMobileMenuOpen(false); }}
            className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center transition cursor-pointer border ${showAnalyse ? 'bg-blue-500/20 border-blue-500 text-blue-400 shadow-lg shadow-blue-500/20' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}`}
            title="Analytics"
          >
            
            <span className="text-[8px] mt-0.5 font-semibold">Analyse</span>
          </button>
        </div>

        {/* PREMIER PRO FULLSCREEN ANALYTICS DASHBOARD */}
        {showAnalyse ? (
          <div className="flex-1 bg-slate-950/95 border border-slate-700/80 rounded-2xl p-4 sm:p-8 shadow-2xl backdrop-blur-2xl z-30 flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-300 overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-4 border-slate-800">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📈</span>
                <div>
                  <h3 className="font-extrabold text-lg sm:text-xl text-emerald-400 tracking-wide">Enterprise Energy Intelligence & Pro Analytics</h3>
                  <p className="text-xs text-slate-400 mt-0.5">High-precision telemetry grid with real-time waveform scaling and peak tracking.</p>
                </div>
              </div>
              <button onClick={() => setShowAnalyse(false)} className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer text-lg font-bold transition">✕</button>
            </div>

            <div className="flex bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 max-w-sm">
              {(['hour', 'day', 'month'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setTimeRange(tab)}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg capitalize transition cursor-pointer ${timeRange === tab ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'}`}
                >
                  {tab} View
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
              
              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950 border border-slate-800 shadow-xl flex flex-col justify-between relative overflow-hidden">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-400">⚡ 1. Live Multi-Stream Grid</span>
                    <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Peak: {solarChart.max} kW</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-2">Synchronized telemetry feed across all modules ({timeRange} scale).</p>
                </div>
                <div className="my-2 relative">
                  <svg className="w-full h-28 overflow-visible" viewBox="0 0 520 95">
                    <defs>
                      <linearGradient id="proGridGrad1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <line x1="35" y1="20" x2="500" y2="20" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="35" y1="50" x2="500" y2="50" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="35" y1="80" x2="500" y2="80" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="2" y="23" fill="#64748b" fontSize="8">{solarChart.max}</text>
                    <text x="2" y="83" fill="#64748b" fontSize="8">{solarChart.min}</text>

                    <path d={solarChart.areaPath} fill="url(#proGridGrad1)" />
                    <path d={solarChart.path} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
                    <path d={inverterChart.path} fill="none" stroke="#f97316" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
                    <path d={evChart.path} fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
                    <circle cx={solarChart.lastPoint.x} cy={solarChart.lastPoint.y} r="5" fill="#f59e0b" className="animate-ping" />
                    <circle cx={solarChart.lastPoint.x} cy={solarChart.lastPoint.y} r="4" fill="#f59e0b" />
                  </svg>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 border-t border-slate-800/80 pt-2">
                  <span>Stream: </span>
                  <span className="text-amber-400 font-semibold">{telemetry.current_kw.toFixed(2)} kW Live</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950 border border-slate-800 shadow-xl flex flex-col justify-between relative overflow-hidden">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-400">📊 2. Monthly History Chart</span>
                    <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">30-Day Scale</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-2">Aggregated monthly cycle analytics & volume trends.</p>
                </div>
                <div className="my-2 relative">
                  <svg className="w-full h-28 overflow-visible" viewBox="0 0 520 95">
                    <defs>
                      <linearGradient id="proGridGrad2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <line x1="35" y1="20" x2="500" y2="20" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="35" y1="50" x2="500" y2="50" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="35" y1="80" x2="500" y2="80" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="2" y="23" fill="#64748b" fontSize="8">Max</text>
                    <text x="2" y="83" fill="#64748b" fontSize="8">Min</text>

                    <path d={solarChart.areaPath} fill="url(#proGridGrad2)" />
                    <path d={solarChart.path} fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
                    <path d={inverterChart.path} fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
                    <circle cx={solarChart.lastPoint.x} cy={solarChart.lastPoint.y} r="5" fill="#3b82f6" className="animate-ping" />
                    <circle cx={solarChart.lastPoint.x} cy={solarChart.lastPoint.y} r="4" fill="#3b82f6" />
                  </svg>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 border-t border-slate-800/80 pt-2">
                  <span>Cycle Analysis</span>
                  <span className="text-blue-400 font-semibold">+14.8% vs last month</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950 border border-slate-800 shadow-xl flex flex-col justify-between relative overflow-hidden">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">📈 3. Annual Pro Live Trend</span>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Year-Round</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-2">Year-round predictive telemetry indexing curves.</p>
                </div>
                <div className="my-2 relative">
                  <svg className="w-full h-28 overflow-visible" viewBox="0 0 520 95">
                    <defs>
                      <linearGradient id="proGridGrad3" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <line x1="35" y1="20" x2="500" y2="20" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="35" y1="50" x2="500" y2="50" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="35" y1="80" x2="500" y2="80" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="2" y="23" fill="#64748b" fontSize="8">Peak</text>
                    <text x="2" y="83" fill="#64748b" fontSize="8">Base</text>

                    <path d={evChart.areaPath} fill="url(#proGridGrad3)" />
                    <path d={evChart.path} fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
                    <path d={solarChart.path} fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
                    <circle cx={evChart.lastPoint.x} cy={evChart.lastPoint.y} r="5" fill="#10b981" className="animate-ping" />
                    <circle cx={evChart.lastPoint.x} cy={evChart.lastPoint.y} r="4" fill="#10b981" />
                  </svg>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 border-t border-slate-800/80 pt-2">
                  <span>Efficiency Index</span>
                  <span className="text-emerald-400 font-semibold">99.1% Optimal</span>
                </div>
              </div>

            </div>
          </div>
        ) : (
          /* Normal 3D Studio Canvas Container (Flex layout separating canvas and mobile selected card) */
          <div className="flex-1 rounded-2xl bg-slate-950/80 border border-slate-800/80 shadow-2xl overflow-hidden relative flex flex-col lg:block">
            <div className="flex-1 relative w-full h-full min-h-[300px]">
              <Canvas camera={{ position: [18, 12, 18], fov: 45 }} shadows>
                <ambientLight intensity={powerMode ? 0.25 : 0.7} />
                <directionalLight position={[10, 20, 15]} intensity={powerMode ? 0.4 : 1.4} castShadow shadow-mapSize={[2048, 2048]} />
                <directionalLight position={[-10, 15, -10]} intensity={0.4} />
                <pointLight position={[0, 5, 0]} intensity={0.3} />
                <Environment preset={powerMode ? 'night' : 'city'} environmentIntensity={0.6} background={false} />

                <HouseModel 
                  onPositionsFound={(pos) => setHotspotPositions(pos)} 
                  onSolarPositionsCollected={(list) => setSolarPositionsList(list)}
                  powerMode={powerMode} 
                />

                <group>
                  {hotspotData.map((item) => {
                    const pos = hotspotPositions[item.id] || item.defaultPosition;
                    return (
                      <HotspotLabel 
                        key={item.id} 
                        item={item} 
                        pos={pos} 
                        telemetry={telemetry} 
                        onSelect={(selected) => {
                          setSelectedHotspot(selected);
                          handleViewPreset(selected.type);
                        }}
                        maxDistance={16}
                      />
                    );
                  })}

                  {solarPositionsList.map((sPos, idx) => (
                    idx > 0 && (
                      <HotspotLabel 
                        key={`solar-extra-${idx}`}
                        item={{ id: `solar_${idx}`, name: `Solar Panel ${idx + 1}`, type: 'solar', color: 'emerald' }}
                        pos={sPos}
                        telemetry={telemetry}
                        onSelect={(selected) => setSelectedHotspot(selected)}
                        maxDistance={14}
                      />
                    )
                  ))}
                </group>

                <CameraControls 
                  ref={cameraControlRef} 
                  makeDefault 
                  minPolarAngle={0.05} 
                  maxPolarAngle={Math.PI / 2 - 0.01} 
                  minDistance={4.8} 
                  maxDistance={35} 
                />
              </Canvas>
            </div>

            {/* Selected Hotspot Details Popup: Renders below model on mobile, and absolute on desktop */}
            {selectedHotspot && (
              <div className="w-full lg:absolute lg:bottom-6 lg:right-6 lg:w-80 p-4 sm:p-6 bg-slate-950/95 backdrop-blur-2xl border border-slate-700/80 rounded-b-2xl lg:rounded-3xl shadow-2xl text-white z-20 shrink-0 animate-in fade-in slide-in-from-bottom-5 duration-300">
                <div className="flex justify-between items-center mb-3 sm:mb-4">
                  <h3 className="text-sm sm:text-base font-bold text-emerald-400 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    {selectedHotspot.name}
                  </h3>
                  <button onClick={() => setSelectedHotspot(null)} className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer">✕</button>
                </div>
                <div className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-slate-300">
                  <p className="flex justify-between items-center py-1 border-b border-white/5">
                    <span className="text-slate-400">Status:</span> 
                    <span className="text-emerald-400 font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs">Online & Operating</span>
                  </p>
                  {selectedHotspot.type === 'solar' && (
                    <p className="flex justify-between items-center py-1 border-b border-white/5">
                      <span className="text-slate-400">Real-time Generation:</span> 
                      <span className="text-amber-400 font-bold">{telemetry.current_kw.toFixed(2)} kW</span>
                    </p>
                  )}
                  {selectedHotspot.type === 'inverter' && (
                    <p className="flex justify-between items-center py-1 border-b border-white/5">
                      <span className="text-slate-400">Core Temperature:</span> 
                      <span className="text-orange-400 font-bold">{telemetry.inverter_temp.toFixed(1)} °C</span>
                    </p>
                  )}
                  {selectedHotspot.type === 'ev' && (
                    <p className="flex justify-between items-center py-1 border-b border-white/5">
                      <span className="text-slate-400">Charging Speed:</span> 
                      <span className="text-purple-400 font-bold">{telemetry.ev_charging_speed.toFixed(2)} kW/h</span>
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}