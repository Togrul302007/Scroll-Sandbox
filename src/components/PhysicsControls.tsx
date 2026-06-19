/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PhysicsConfig, PhysicsPreset } from '../types';
import { Sliders, RotateCcw, Plus, Trash2, Wind, Sparkles, Orbit, Compass } from 'lucide-react';

interface PhysicsControlsProps {
  config: PhysicsConfig;
  onChangeConfig: (newConfig: PhysicsConfig) => void;
  onAddBox: () => void;
  onResetBoxes: () => void;
  onClearBoxes: () => void;
  activeCount: number;
}

export const PhysicsControls: React.FC<PhysicsControlsProps> = ({
  config,
  onChangeConfig,
  onAddBox,
  onResetBoxes,
  onClearBoxes,
  activeCount,
}) => {
  const updateField = <K extends keyof PhysicsConfig>(field: K, value: PhysicsConfig[K]) => {
    onChangeConfig({
      ...config,
      [field]: value
    });
  };

  const handlePresetChange = (preset: PhysicsPreset) => {
    let gravity = 0.5;
    let friction = 0.01;
    let restitution = 0.7;
    let scrollImpact = 1.5;

    switch (preset) {
      case 'space':
        gravity = 0;
        friction = 0.001;
        restitution = 0.9;
        scrollImpact = 0.8;
        break;
      case 'swamp':
        gravity = 0.6;
        friction = 0.09;
        restitution = 0.15;
        scrollImpact = 0.5;
        break;
      case 'jelly':
        gravity = 0.45;
        friction = 0.005;
        restitution = 0.95;
        scrollImpact = 2.2;
        break;
      case 'reverse':
        gravity = -0.3;
        friction = 0.02;
        restitution = 0.6;
        scrollImpact = 1.2;
        break;
      case 'earth':
      default:
        gravity = 0.5;
        friction = 0.01;
        restitution = 0.7;
        scrollImpact = 1.5;
        break;
    }

    onChangeConfig({
      ...config,
      preset,
      gravity,
      friction,
      restitution,
      scrollImpact,
    });
  };

  return (
    <div id="physics_controls" className="bg-[#141414] border border-white/10 p-6 rounded-none text-white">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-red-500 font-mono text-xs font-bold">[★]</span>
          <h2 className="font-sans font-black text-sm uppercase tracking-wider text-white">PARAMS & LIMITS</h2>
        </div>
        <span className="bg-white text-black font-mono text-[10px] uppercase font-bold px-3 py-1 rounded-none">
          {activeCount} OBJECTS
        </span>
      </div>

      {/* Physics Presets */}
      <div className="mb-6">
        <label className="block text-[10px] font-mono uppercase tracking-[0.25em] text-white/40 mb-3">
          01 // ENV PRESETS
        </label>
        <div className="grid grid-cols-5 gap-1">
          {(['earth', 'space', 'swamp', 'jelly', 'reverse'] as PhysicsPreset[]).map((preset) => {
            const labels: Record<PhysicsPreset, string> = {
              earth: 'YER',
              space: 'SPACE',
              swamp: 'WET',
              jelly: 'JELLY',
              reverse: 'REVS',
            };
            const isActive = config.preset === preset;
            return (
              <button
                key={preset}
                id={`preset_btn_${preset}`}
                onClick={() => handlePresetChange(preset)}
                className={`py-2 px-1 text-[10px] font-mono font-bold tracking-tight transition duration-150 border cursor-pointer text-center ${
                  isActive
                    ? 'bg-white border-white text-black'
                    : 'bg-[#0F0F0F] hover:bg-neutral-800 border-white/10 text-white/60 hover:text-white'
                }`}
              >
                {labels[preset]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Control Sliders */}
      <div className="space-y-5 mb-6">
        {/* Gravity Slider */}
        <div className="p-3 bg-[#0F0F0F] border border-white/5">
          <div className="flex justify-between text-[11px] font-mono text-white/50 mb-2">
            <span>[G] GRAVITY_INDEX</span>
            <span className="text-white font-bold">{(config.gravity * 60).toFixed(1)} px/s²</span>
          </div>
          <input
            id="gravity_slider"
            type="range"
            min="-1.5"
            max="2.5"
            step="0.05"
            value={config.gravity}
            onChange={(e) => updateField('gravity', parseFloat(e.target.value))}
            className="w-full h-1 bg-white/10 appearance-none cursor-pointer accent-white"
          />
        </div>

        {/* Restitution (Bounciness) Slider */}
        <div className="p-3 bg-[#0F0F0F] border border-white/5">
          <div className="flex justify-between text-[11px] font-mono text-white/50 mb-2">
            <span>[E] BOUNCINESS_REBOUND</span>
            <span className="text-white font-bold">{(config.restitution * 100).toFixed(0)}%</span>
          </div>
          <input
            id="restitution_slider"
            type="range"
            min="0.0"
            max="1.0"
            step="0.05"
            value={config.restitution}
            onChange={(e) => updateField('restitution', parseFloat(e.target.value))}
            className="w-full h-1 bg-white/10 appearance-none cursor-pointer accent-white"
          />
        </div>

        {/* Air Resistance (Friction) Slider */}
        <div className="p-3 bg-[#0F0F0F] border border-white/5">
          <div className="flex justify-between text-[11px] font-mono text-white/50 mb-2">
            <span>[F] AIR_RESISTANCE</span>
            <span className="text-white font-bold">{(config.friction * 100).toFixed(1)}%</span>
          </div>
          <input
            id="friction_slider"
            type="range"
            min="0.0"
            max="0.15"
            step="0.005"
            value={config.friction}
            onChange={(e) => updateField('friction', parseFloat(e.target.value))}
            className="w-full h-1 bg-white/10 appearance-none cursor-pointer accent-white"
          />
        </div>

        {/* Scroll Impact Slider */}
        <div className="p-3 bg-[#0F0F0F] border border-white/5">
          <div className="flex justify-between text-[11px] font-mono text-white/50 mb-2">
            <span>[S] SCROLL_IMPULSE</span>
            <span className="text-white font-bold">x{config.scrollImpact.toFixed(1)}</span>
          </div>
          <input
            id="scroll_impact_slider"
            type="range"
            min="0.0"
            max="5.0"
            step="0.1"
            value={config.scrollImpact}
            onChange={(e) => updateField('scrollImpact', parseFloat(e.target.value))}
            className="w-full h-1 bg-white/10 appearance-none cursor-pointer accent-white"
          />
        </div>
      </div>

      {/* Feature Checkboxes */}
      <div className="grid grid-cols-2 gap-2 mb-6">
        <label id="lbl_trails" className="flex items-center gap-3 bg-[#0F0F0F] p-3 border border-white/10 cursor-pointer hover:bg-neutral-800 transition duration-150">
          <input
            id="chk_trails"
            type="checkbox"
            checked={config.trailEnabled}
            onChange={(e) => updateField('trailEnabled', e.target.checked)}
            className="w-3.5 h-3.5 text-black bg-black border-white/20 rounded-none focus:ring-0 focus:ring-offset-0 cursor-pointer accent-white"
          />
          <div className="flex flex-col text-left">
            <span className="text-[11px] font-mono font-bold uppercase tracking-tight text-white">TRAILS</span>
            <span className="text-[9px] font-mono text-white/40">Wind flow trace</span>
          </div>
        </label>

        <label id="lbl_shadows" className="flex items-center gap-3 bg-[#0F0F0F] p-3 border border-white/10 cursor-pointer hover:bg-neutral-800 transition duration-150">
          <input
            id="chk_shadows"
            type="checkbox"
            checked={config.shadowSync}
            onChange={(e) => updateField('shadowSync', e.target.checked)}
            className="w-3.5 h-3.5 text-black bg-black border-white/20 rounded-none focus:ring-0 focus:ring-offset-0 cursor-pointer accent-white"
          />
          <div className="flex flex-col text-left">
            <span className="text-[11px] font-mono font-bold uppercase tracking-tight text-white">DEPTH</span>
            <span className="text-[9px] font-mono text-white/40">Realistic shadow</span>
          </div>
        </label>
      </div>

      {/* Custom Action Controls */}
      <div className="grid grid-cols-3 gap-1 border-t border-white/10 pt-5">
        <button
          id="btn_add_box"
          onClick={onAddBox}
          className="flex flex-col items-center justify-center p-3 border border-white bg-white hover:bg-white/90 text-black text-xs font-mono font-black uppercase cursor-pointer"
        >
          <Plus className="w-4 h-4 mb-1" />
          ƏLAVƏ
        </button>

        <button
          id="btn_reset_boxes"
          onClick={onResetBoxes}
          className="flex flex-col items-center justify-center p-3 border border-white/15 bg-transparent hover:bg-neutral-800 text-white text-xs font-mono font-bold uppercase cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 mb-1" />
          SIFIRLA
        </button>

        <button
          id="btn_clear_boxes"
          onClick={onClearBoxes}
          className="flex flex-col items-center justify-center p-3 border border-red-500/30 bg-red-950/20 hover:bg-red-900/30 text-red-200 text-xs font-mono font-bold uppercase cursor-pointer"
        >
          <Trash2 className="w-4 h-4 mb-1" />
          TƏMİZLƏ
        </button>
      </div>
    </div>
  );
};
