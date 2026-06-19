/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookOpen, GraduationCap, Code, Flame, ArrowRight } from 'lucide-react';

export const InteractiveTutorial: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'math' | 'code' | 'physics'>('math');

  return (
    <div id="interactive_tutorial" className="bg-[#141414] border border-white/10 p-6 rounded-none text-white animate-fade-in">
      <div className="flex items-center justify-between mb-5 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-red-500 font-mono text-xs font-bold">[★]</span>
          <h2 className="font-sans font-black text-sm uppercase tracking-wider text-white">AKADEMİK TƏLİMAT & FİZİKA</h2>
        </div>
        <GraduationCap className="w-4 h-4 text-white/40" />
      </div>

      {/* Tabs list */}
      <div className="flex gap-1 p-1 bg-[#0F0F0F] rounded-none border border-white/10 mb-5">
        <button
          id="tab_math"
          onClick={() => setActiveTab('math')}
          className={`flex-1 py-1.5 text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
            activeTab === 'math'
              ? 'bg-white text-black'
              : 'text-white/40 hover:text-white'
          }`}
        >
          DÜSTURLAR
        </button>
        <button
          id="tab_physics"
          onClick={() => setActiveTab('physics')}
          className={`flex-1 py-1.5 text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
            activeTab === 'physics'
              ? 'bg-white text-black'
              : 'text-white/40 hover:text-white'
          }`}
        >
          EFFEKTLƏR
        </button>
        <button
          id="tab_code"
          onClick={() => setActiveTab('code')}
          className={`flex-1 py-1.5 text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
            activeTab === 'code'
              ? 'bg-white text-black'
              : 'text-white/40 hover:text-white'
          }`}
        >
          KOD_INTEG
        </button>
      </div>

      {/* Math tab */}
      {activeTab === 'math' && (
        <div className="space-y-4 text-white/80">
          <div className="bg-[#0F0F0F] p-4 border border-white/5">
            <span className="text-[10px] font-mono text-white font-bold block mb-1 uppercase tracking-wider">1. Scroll Sürətinin Hesablanması (Delta Metodu)</span>
            <p className="text-xs leading-relaxed text-white/60 mb-3">
              Sürət zaman kəsiyində olan məsafə dəyişikliyidir. Throttling və delta hesablamasından istifadə edərək scroll sürətini təyin edirik:
            </p>
            <div className="bg-black p-3 border border-white/15 text-center font-mono text-white font-bold text-xs">
              v = Δy / Δt = (y_cari - y_son) / (t_cari - t_son)
            </div>
          </div>

          <div className="bg-[#0F0F0F] p-4 border border-white/5">
            <span className="text-[10px] font-mono text-white font-bold block mb-1 uppercase tracking-wider">2. Qravitasiya Vektorunun İnteqrasiyası</span>
            <p className="text-xs leading-relaxed text-white/60 mb-3">
              Hər kadrda (frame) qutunun sürəti qravitasiya qüvvəsi qədər artır və hava müqaviməti səbəbindən zəifləyir:
            </p>
            <div className="bg-black p-3 border border-white/15 text-center font-mono text-white/80 font-bold text-[11px] leading-5">
              vy_yeni = (vy_cari + g) * (1 - sürtünmə)<br />
              y_yeni = y_cari + vy_yeni
            </div>
          </div>

          <div className="bg-[#0F0F0F] p-4 border border-white/5">
            <span className="text-[10px] font-mono text-white font-bold block mb-1 uppercase tracking-wider">3. Elastik Toqquşma Rebound (Restitution)</span>
            <p className="text-xs leading-relaxed text-white/60 mb-3">
              Kutu döşəməyə və ya divara toxunduqda, sürət əks istiqamətdə elastiklik katsayısı <code className="text-white font-mono bg-white/10 px-1">e</code> ilə vurularaq dəyişir:
            </p>
            <div className="bg-black p-3 border border-white/15 text-center font-mono text-white font-bold text-xs">
              v = -v * e
            </div>
          </div>
        </div>
      )}

      {/* Physics tab */}
      {activeTab === 'physics' && (
        <div className="space-y-4 text-white/80 animate-fade-in">
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-[#0F0F0F] p-3.5 border border-white/5">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-white block mb-1">İnersiya (Inertia)</span>
              <p className="text-[11px] leading-relaxed text-white/50">
                Siz səhifəni sürətlə aşağı çəkdikdə (scroll down) kameranız aşağı düşür, lakin inersiya səbəbindən daxili qutular havaya fırlanır.
              </p>
            </div>

            <div className="bg-[#0F0F0F] p-3.5 border border-white/5">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-white block mb-1">Torque (Fırlanma)</span>
              <p className="text-[11px] leading-relaxed text-white/50">
                Hər bir elastik toqquşmada və scroll zərbəsində qutunun bərabər olmayan kütlə paylanması fırlanma sürətinə (angular velocity) çevrilir.
              </p>
            </div>
          </div>

          <div className="bg-[#0F0F0F] p-4 border border-white/5">
            <span className="text-[10px] font-mono text-white font-bold block mb-2 uppercase tracking-wider">3D Kölgə & Həcm Sinxronizasiyası</span>
            <p className="text-xs leading-relaxed text-white/60">
              Gerçəkliyi artırmaq üçün sərbəst düşən obyektin hündürlüyünə uyğun olaraq kölgəsi dinamik idarə olunmalıdır. Kutu döşəmədən ayrıldıqca CSS <code className="text-white font-mono bg-white/10 px-1">box-shadow</code> kölgə radiusu genişlənir, şəffaflığı azalır və kölgə uzaqlaşır. Qutu yerə çırpıldıqda isə kölgə tam tündləşir və kiçilir.
            </p>
            <div className="flex items-center gap-1.5 mt-3 text-[10px] text-white font-bold font-mono uppercase">
              <Flame className="w-3.5 h-3.5 shrink-0 text-red-500" />
              <span>Shadow scale = floorY - boxY</span>
            </div>
          </div>
        </div>
      )}

      {/* Code Tab */}
      {activeTab === 'code' && (
        <div className="space-y-3 animate-fade-in text-white/80">
          <p className="text-xs text-white/50">
            Düzgün rəvanlıq üçün saniyədə 60 kadr dəstəkləyən <code className="text-white font-mono bg-white/10 px-1">requestAnimationFrame</code> inteqrasiyamız:
          </p>
          <div className="bg-black p-3 border border-white/10 overflow-x-auto">
            <pre className="text-[10px] font-mono leading-relaxed text-white/70">
{`// 60 FPS Fizika Tsikli
const updatePhysics = () => {
  const scrollSpeed = refSpeed.current;
  
  boxes.forEach(box => {
    // Qravitasiya tətbiqi
    box.vy += config.gravity;
    
    // Sürtünmə / Süstləşmə
    box.vx *= (1 - config.friction);
    box.vy *= (1 - config.friction);
    
    // Scroll xarici sürəti
    if (scrollSpeed !== 0) {
      box.vy -= scrollSpeed * config.scrollImpact * 0.05;
    }
  });
  requestAnimationFrame(updatePhysics);
};`}
            </pre>
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono text-white/40 pt-1">
            <span>RAM DOSTU, SIFIR REFLOW</span>
            <span className="flex items-center gap-1 text-[10px] text-white font-black uppercase">
              KOD_LAB // ACTIVE
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
