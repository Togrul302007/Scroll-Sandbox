/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useRef } from 'react';
import { useScrollSpeed } from './hooks/useScrollSpeed';
import { PhysicsConfig, BoxEntity } from './types';
import { PhysicsVisualizer } from './components/PhysicsVisualizer';
import { PhysicsControls } from './components/PhysicsControls';
import { RealtimeMetrics } from './components/RealtimeMetrics';
import { InteractiveTutorial } from './components/InteractiveTutorial';
import { ParallaxBackground } from './components/ParallaxBackground';
import {
  Sparkles,
  Zap,
  RotateCcw,
  Compass,
  ArrowDown,
  ArrowUp,
  Download,
  Info,
  HelpCircle
} from 'lucide-react';

// Default entities to initiate the laboratory sandbox
const INITIAL_BOXES: BoxEntity[] = [
  {
    id: 'box-1',
    x: 80,
    y: 80,
    vx: 3,
    vy: 1,
    width: 75,
    height: 75,
    rotation: 20,
    angularVelocity: 0.1,
    mass: 1.5,
    color: '#3b82f6, #1d4ed8', // Gradient blue
    glowColor: '#60a5fa',
    tag: 'F = m·a',
    parallaxFactor: 1.1,
    bounceScale: 1.0,
    isDragging: false,
  },
  {
    id: 'box-2',
    x: 220,
    y: 120,
    vx: -2.5,
    vy: 2.5,
    width: 65,
    height: 65,
    rotation: -15,
    angularVelocity: -0.2,
    mass: 1.0,
    color: '#10b981, #047857', // Gradient emerald
    glowColor: '#34d399',
    tag: 'v = Δs/Δt',
    parallaxFactor: 0.85,
    bounceScale: 1.0,
    isDragging: false,
  },
  {
    id: 'box-3',
    x: 380,
    y: 50,
    vx: 1.5,
    vy: 4,
    width: 90,
    height: 90,
    rotation: 45,
    angularVelocity: 0.3,
    mass: 2.2,
    color: '#ef4444, #b91c1c', // Gradient red/crimson
    glowColor: '#f87171',
    tag: 'p = m·v',
    parallaxFactor: 1.4,
    bounceScale: 1.0,
    isDragging: false,
  },
  {
    id: 'box-4',
    x: 520,
    y: 150,
    vx: -1.2,
    vy: 1.5,
    width: 70,
    height: 70,
    rotation: 60,
    angularVelocity: 0.15,
    mass: 1.3,
    color: '#f59e0b, #b45309', // Gradient amber
    glowColor: '#fbbf24',
    tag: 'Ek = ½mv²',
    parallaxFactor: 1.0,
    bounceScale: 1.0,
    isDragging: false,
  },
  {
    id: 'box-5',
    x: 640,
    y: 90,
    vx: 2,
    vy: -2,
    width: 60,
    height: 60,
    rotation: -30,
    angularVelocity: -0.1,
    mass: 0.8,
    color: '#a855f7, #6b21a8', // Gradient purple
    glowColor: '#c084fc',
    tag: 'g = 9.8',
    parallaxFactor: 1.25,
    bounceScale: 1.0,
    isDragging: false,
  },
  {
    id: 'box-6',
    x: 150,
    y: 280,
    vx: -3,
    vy: -3,
    width: 55,
    height: 55,
    rotation: 10,
    angularVelocity: -0.05,
    mass: 0.6,
    color: '#06b6d4, #0891b2', // Gradient cyan
    glowColor: '#22d3ee',
    tag: 'e = Rest.',
    parallaxFactor: 0.7,
    bounceScale: 1.0,
    isDragging: false,
  },
];

const PRESET_FORMULAS = [
  'E = mc²', 'S = v·t', 'w = 2πf', 'F = G·M·m/r²', 'a = v²/r', 
  'τ = r·F', 'L = I·ω', 'W = F·d', 'P = I·V', 'R = ρ·L/A'
];

const GRADIENTS = [
  { color: '#3b82f6, #1d4ed8', glow: '#60a5fa' }, // Blue
  { color: '#10b981, #047857', glow: '#34d399' }, // Emerald
  { color: '#ef4444, #b91c1c', glow: '#f87171' }, // Crimson
  { color: '#f59e0b, #b45309', glow: '#fbbf24' }, // Amber
  { color: '#a855f7, #6b21a8', glow: '#c084fc' }, // Purple
  { color: '#06b6d4, #0891b2', glow: '#22d3ee' }, // Cyan
  { color: '#ec4899, #be185d', glow: '#f472b6' }, // Pink
  { color: '#84cc16, #4d7c0f', glow: '#a3e635' }, // Lime
];

export default function App() {
  const { metrics, rawMetricsRef, resetMaxSpeed } = useScrollSpeed();
  const [kineticEnergy, setKineticEnergy] = useState(0);
  const [boxes, setBoxes] = useState<BoxEntity[]>(INITIAL_BOXES);

  // Default configuration variables
  const [config, setConfig] = useState<PhysicsConfig>({
    gravity: 0.5,
    friction: 0.01,
    restitution: 0.7,
    scrollImpact: 1.5,
    collisionRepulsion: 0.5,
    preset: 'earth',
    trailEnabled: true,
    shadowSync: true,
  });

  // Helper action: Add a completely new random box entity
  const handleAddBox = useCallback(() => {
    const randomFormula = PRESET_FORMULAS[Math.floor(Math.random() * PRESET_FORMULAS.length)];
    const randomGradient = GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)];
    
    // Choose dimensions
    const width = Math.floor(Math.random() * 40) + 50; // 50 to 90
    const height = width; // Keep square
    const mass = parseFloat((width / 60).toFixed(1)); // Mass linked to scale

    const newBox: BoxEntity = {
      id: `custom_box_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      x: Math.floor(Math.random() * 400) + 100,
      y: Math.floor(Math.random() * 150) + 40,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 4,
      width,
      height,
      rotation: Math.floor(Math.random() * 90),
      angularVelocity: (Math.random() - 0.5) * 0.4,
      mass,
      color: randomGradient.color,
      glowColor: randomGradient.glow,
      tag: randomFormula,
      parallaxFactor: parseFloat((Math.random() * 0.8 + 0.7).toFixed(2)), // 0.7 to 1.5
      bounceScale: 1.0,
      isDragging: false,
    };

    setBoxes((prev) => [...prev, newBox]);
  }, []);

  const handleResetBoxes = useCallback(() => {
    setBoxes(INITIAL_BOXES);
  }, []);

  const handleClearBoxes = useCallback(() => {
    setBoxes([]);
  }, []);

  // Emulate sudden page shock loads for tactile testing on mousepads
  const triggerImpulse = (direction: 'up' | 'down') => {
    if (!rawMetricsRef.current) return;
    
    // Set immediate velocity in the metrics controller which the loop will capture
    const punchSpeed = direction === 'down' ? 650 : -650;
    rawMetricsRef.current.smoothedSpeed = punchSpeed;
    rawMetricsRef.current.direction = direction;
    rawMetricsRef.current.instantSpeed = punchSpeed;

    // Gradual decay is automatically handled by the hook requestAnimationFrame
  };

  return (
    <div id="app_root" className="min-h-screen bg-[#0F0F0F] text-white flex flex-col relative font-sans overflow-x-hidden selection:bg-white selection:text-black">
      {/* Decorative Parallax Background Layer */}
      <ParallaxBackground />

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-8 flex flex-col flex-grow relative z-10">
        
        {/* Navigation / Header Bar */}
        <header id="app_header" className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12 border-b border-white/10 pb-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-red-500 font-mono text-xs font-black">[★]</span>
              <span className="text-[10px] uppercase font-mono tracking-[0.35em] text-white/50 font-bold leading-none">
                SCROLL-REACT KINEMATICS LAB // EST_2026
              </span>
            </div>
            <h1 className="font-sans font-black text-4xl md:text-5xl lg:text-6xl tracking-tighter text-white uppercase leading-none">
              SCROLL PHYSICS SANDBOX
            </h1>
            <p className="text-xs md:text-sm text-white/60 mt-3 text-left leading-relaxed font-sans max-w-2xl font-medium">
              Scroll sürətinizi hesallayan, qravitasiya qüvvəsi və real-time toqquşma fizikasını canlandıran interaktiv laboratoriya. Səhifəni sürətlə aşağı-yuxarı sürüşdürərək effekti yoxlayın.
            </p>
          </div>

          {/* Interactive Shockwave Launchpad */}
          <div className="flex items-center gap-2 bg-[#141414] p-2 border border-white/10 rounded-none w-full lg:w-auto justify-between lg:justify-start">
            <span className="text-[9px] font-mono text-white/40 uppercase tracking-[0.2em] px-2">
              ŞOK DALĞASI // SHOCK_WAVE_TRIG:
            </span>
            <div className="flex gap-1.5">
              <button
                id="shock_down_btn"
                onClick={() => triggerImpulse('down')}
                className="flex items-center gap-1.5 bg-transparent hover:bg-white hover:text-black border border-white/20 text-white text-[10px] font-mono font-bold tracking-tight px-3 py-2 rounded-none transition cursor-pointer uppercase"
                title="Aşağı zərbə inersiyasını emulyasiya et"
              >
                AŞAĞI ↓
              </button>
              <button
                id="shock_up_btn"
                onClick={() => triggerImpulse('up')}
                className="flex items-center gap-1.5 bg-transparent hover:bg-white hover:text-black border border-white/20 text-white text-[10px] font-mono font-bold tracking-tight px-3 py-2 rounded-none transition cursor-pointer uppercase"
                title="Yuxarı zərbə inersiyasını emulyasiya et"
              >
                YUXARI ↑
              </button>
            </div>
          </div>
        </header>

        {/* Dynamic Bento Dashboard Details */}
        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start mb-8">
          
          {/* Main Simulation Viewport (Chamber) takes up 2 cols on wide display */}
          <section id="simulator_section" className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center px-1">
              <div className="flex items-center gap-2">
                <span className="text-red-500 font-mono text-xs font-black">[//]</span>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/50 font-bold">
                  Fizika Otağı // RIGID_CHAMBER_CORE
                </span>
              </div>
              <div className="flex gap-2">
                <span className="bg-white/5 text-white/80 font-mono text-[9px] px-2.5 py-0.5 border border-white/15 rounded-none uppercase font-bold tracking-wider">
                  RES_COEFF // {config.restitution}
                </span>
              </div>
            </div>

            {/* Simulated Frame Screen viewport */}
            <PhysicsVisualizer
              config={config}
              rawMetricsRef={rawMetricsRef}
              onKineticEnergyChange={setKineticEnergy}
              boxes={boxes}
              setBoxes={setBoxes}
            />
          </section>

          {/* Configuration and metrics dashboards */}
          <section id="cockpit_section" className="space-y-6">
            {/* Realtime Telemetry widget */}
            <RealtimeMetrics
              metrics={metrics}
              onResetMaxSpeed={resetMaxSpeed}
              activeCount={boxes.length}
              totalKineticEnergy={kineticEnergy}
            />

            {/* Custom Interactive Parameters Panel */}
            <PhysicsControls
              config={config}
              onChangeConfig={setConfig}
              onAddBox={handleAddBox}
              onResetBoxes={handleResetBoxes}
              onClearBoxes={handleClearBoxes}
              activeCount={boxes.length}
            />
          </section>

        </main>

        {/* Learning, Math explanation and formulas */}
        <section id="educational_section" className="grid grid-cols-1 gap-6 mb-12">
          <InteractiveTutorial />
        </section>

        {/* Bottom footer credit line */}
        <footer id="app_footer" className="flex flex-col md:flex-row justify-between items-center gap-4 text-[9px] font-mono uppercase tracking-[0.2em] text-white/40 border-t border-white/10 pt-8 mt-auto">
          <div className="flex items-center gap-2">
            <span>SCROLL PHYSICS SANDBOX — TƏDRİS MULTİVERSELAB (REACT + TAILWIND V4 + RAF)</span>
          </div>
          <div>
            <span>GOOGLE AI STUDIO &bull; TOQRUL ƏLİYEV (2026)</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
