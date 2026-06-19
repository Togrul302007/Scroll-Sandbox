/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useRef } from 'react';
import { ScrollMetrics } from '../types';
import { Activity, Gauge, Zap, ChevronDown, ChevronUp, RefreshCw, Layers } from 'lucide-react';

interface RealtimeMetricsProps {
  metrics: ScrollMetrics;
  onResetMaxSpeed: () => void;
  activeCount: number;
  totalKineticEnergy: number;
}

export const RealtimeMetrics: React.FC<RealtimeMetricsProps> = ({
  metrics,
  onResetMaxSpeed,
  activeCount,
  totalKineticEnergy,
}) => {
  const [fps, setFps] = useState(60);
  const frameCount = useRef(0);
  const lastFpsUpdate = useRef(Date.now());
  const rAFRef = useRef<number | null>(null);

  useEffect(() => {
    const calcFps = () => {
      frameCount.current += 1;
      const now = Date.now();
      const delta = now - lastFpsUpdate.current;

      if (delta >= 1000) {
        setFps(Math.round((frameCount.current * 1000) / delta));
        frameCount.current = 0;
        lastFpsUpdate.current = now;
      }

      rAFRef.current = requestAnimationFrame(calcFps);
    };

    rAFRef.current = requestAnimationFrame(calcFps);

    return () => {
      if (rAFRef.current) cancelAnimationFrame(rAFRef.current);
    };
  }, []);

  // Determine indicator color based on FPS health
  const getFpsColor = () => {
    if (fps >= 55) return 'text-emerald-400 bg-emerald-950/20 border-emerald-900/40';
    if (fps >= 40) return 'text-amber-400 bg-amber-950/20 border-amber-900/40';
    return 'text-rose-400 bg-rose-950/20 border-rose-900/40';
  };

  const speedVal = Math.abs(metrics.smoothedSpeed);
  const speedPercentage = Math.min(100, (speedVal / 1800) * 100);

  return (
    <div id="realtime_metrics" className="bg-[#141414] border border-white/10 p-6 rounded-none text-white">
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-red-500 font-mono text-xs font-bold">[★]</span>
          <h2 className="font-sans font-black text-sm uppercase tracking-wider text-white">TELEMETRY & FPS</h2>
        </div>
        
        {/* Dynamic Frame Rate Indicator */}
        <div className={`px-3 py-1 border text-xs font-mono font-bold tracking-tighter rounded-none ${
          fps >= 55 ? 'border-white bg-white text-black' : 'border-red-500 text-red-500'
        }`}>
          <span>{fps} FPS</span>
        </div>
      </div>

      {/* Speedometer Radial Gauge Representation */}
      <div className="relative flex flex-col items-center justify-center p-5 bg-[#0F0F0F] rounded-none border border-white/10 mb-5 overflow-hidden">
        {/* Flat solid color progression bar */}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/5" />
        <div 
          className="absolute bottom-0 left-0 h-1 bg-white transition-all duration-100 ease-out" 
          style={{ width: `${speedPercentage}%` }}
        />

        <div className="flex flex-col items-center text-center w-full">
          <span className="block text-[9px] font-mono uppercase tracking-[0.2em] text-white/40 mb-1">
            Cari Scroll Sürəti // SPD_VEC_Y
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-4xl font-black text-white tracking-tighter">
              {metrics.smoothedSpeed.toFixed(0)}
            </span>
            <span className="text-xs text-white/50 font-mono">px/s</span>
          </div>
        </div>

        {/* Direction Indicator */}
        <div className="mt-4 flex gap-4 text-[10px] font-mono pt-3 border-t border-white/5 w-full justify-around uppercase">
          <div className="flex items-center gap-1">
            <span className="text-white/40">İstiqamət:</span>
            {metrics.direction === 'down' ? (
              <span className="text-red-500 font-black">
                AŞAĞI ↓
              </span>
            ) : metrics.direction === 'up' ? (
              <span className="text-white font-black">
                YUXARI ↑
              </span>
            ) : (
              <span className="text-neutral-500">DAXİLİ // IDLE</span>
            )}
          </div>
          <div>
            <span className="text-white/40">Təcil:</span>{' '}
            <span className={`${Math.abs(metrics.acceleration) > 10 ? 'text-white' : 'text-white/60'} font-bold`}>
              {(metrics.acceleration / 1000).toFixed(2)}k
            </span>
          </div>
        </div>
      </div>

      {/* Numerical Stats Matrix */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {/* Peak Speed */}
        <div className="bg-[#0F0F0F] p-3.5 border border-white/5 flex flex-col justify-between">
          <span className="text-[9px] text-white/40 uppercase tracking-[0.15em] font-mono font-bold">Maksimum Sürət</span>
          <div className="flex items-baseline justify-between mt-1.5">
            <span className="font-mono text-xl font-bold text-white tracking-tight">
              {metrics.maxSpeedReached.toFixed(0)} <span className="text-[9px] text-white/40">px/s</span>
            </span>
            <button
              id="btn_reset_max_speed"
              onClick={onResetMaxSpeed}
              title="Maksimum sürəti sıfırla"
              className="text-white/40 hover:text-white transition duration-150 p-1 border border-white/10 bg-transparent hover:bg-neutral-800 cursor-pointer"
            >
              <RefreshCw className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

        {/* Total Kinetic Energy */}
        <div className="bg-[#0F0F0F] p-3.5 border border-white/5 flex flex-col justify-between">
          <span className="text-[9px] text-white/40 uppercase tracking-[0.15em] font-mono font-bold">Kinetik Enerji</span>
          <div className="flex items-baseline gap-1 mt-1.5 justify-between">
            <span className="font-mono text-xl font-bold text-white tracking-tight">
              {totalKineticEnergy.toFixed(0)} <span className="text-[9px] text-white/40">μJ</span>
            </span>
            <Zap className="w-3.5 h-3.5 text-white/40 shrink-0 self-center" />
          </div>
        </div>
      </div>

      {/* Physics Debug Stack */}
      <div className="bg-[#0F0F0F] p-3.5 border border-white/5 space-y-2">
        <span className="block text-[8px] text-white/40 uppercase tracking-widest font-mono font-bold mb-1">
          DEBUGGING LAB DATA // LOGS
        </span>
        <div className="flex justify-between text-[11px] font-mono text-white/60 py-0.5 border-b border-white/5">
          <span className="flex items-center gap-1">
            KÜTLƏ_SİLİSİUM
          </span>
          <span className="text-right text-white font-bold">{activeCount > 0 ? 'STATUS_OK' : 'EMPTY_BUFFER'}</span>
        </div>
        <div className="flex justify-between text-[11px] font-mono text-white/60 py-0.5 border-b border-white/5">
          <span>KAMERA_SCROLL_Y</span>
          <span className="text-right text-white font-bold">{(window.scrollY || 0).toFixed(0)} PX</span>
        </div>
        <div className="flex justify-between text-[11px] font-mono text-white/60 py-0.5">
          <span>FPS_STABILITY</span>
          <span className="text-right text-white font-bold">STABLE</span>
        </div>
      </div>
    </div>
  );
};
