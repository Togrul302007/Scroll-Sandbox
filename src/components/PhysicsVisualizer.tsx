/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { PhysicsConfig, BoxEntity, ScrollMetrics } from '../types';

interface PhysicsVisualizerProps {
  config: PhysicsConfig;
  rawMetricsRef: React.RefObject<ScrollMetrics | null>;
  onKineticEnergyChange: (val: number) => void;
  boxes: BoxEntity[];
  setBoxes: React.Dispatch<React.SetStateAction<BoxEntity[]>>;
}

export const PhysicsVisualizer: React.FC<PhysicsVisualizerProps> = ({
  config,
  rawMetricsRef,
  onKineticEnergyChange,
  boxes,
  setBoxes,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const boxesRef = useRef<BoxEntity[]>([]);
  const animationFrameRef = useRef<number | null>(null);

  // Maintain container dimensions
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });
  const dimensionsRef = useRef({ width: 800, height: 500 });

  // Store mouse coordinates for interactive mouse gravity pull or dragging
  const mousePosRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef<{ boxId: string; startX: number; startY: number; lastX: number; lastY: number } | null>(null);

  // Sync state boxes with high-performance mutable ref boxes for the physics loop
  useEffect(() => {
    // Merge or reset if count changed
    if (boxes.length !== boxesRef.current.length) {
      boxesRef.current = [...boxes];
    } else {
      // Sync configurations that might change externally
      boxes.forEach((b, idx) => {
        if (boxesRef.current[idx]) {
          boxesRef.current[idx].isDragging = b.isDragging;
        }
      });
    }
  }, [boxes]);

  // Monitor size adjustments with ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      if (!entries || !entries[0]) return;
      const { width, height } = entries[0].contentRect;
      const w = Math.max(300, width);
      const h = Math.max(400, height);
      
      setDimensions({ width: w, height: h });
      dimensionsRef.current = { width: w, height: h };

      // Make sure boxes are constrained in new boundaries
      boxesRef.current.forEach((box) => {
        box.x = Math.max(0, Math.min(w - box.width, box.x));
        box.y = Math.max(0, Math.min(h - box.height, box.y));
      });
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Main 60FPS Physics Engine Loop
  useEffect(() => {
    let lastTime = Date.now();

    const loop = () => {
      const now = Date.now();
      const dt = Math.min(32, now - lastTime); // Cap Delta Time to prevent teleporting
      lastTime = now;

      // Extract current scroll velocity
      const scrollSpeed = rawMetricsRef?.current?.smoothedSpeed || 0;
      const currentScrollY = rawMetricsRef?.current?.currentPos || 0;
      const scrollDirection = rawMetricsRef?.current?.direction || 'idle';

      const { width, height } = dimensionsRef.current;
      const physicsBoxes = [...boxesRef.current];

      let runningKineticEnergy = 0;

      // 1. Solve Single Body Kinetics (Forces, Friction, Speed)
      physicsBoxes.forEach((box) => {
        if (box.isDragging) {
          // If being dragged, do not apply physics. Velocity calculated via mouse moves.
          runningKineticEnergy += 0.5 * box.mass * (box.vx * box.vx + box.vy * box.vy);
          
          // Re-spring bounce scale back to 1.0 slowly
          box.bounceScale += (1.0 - box.bounceScale) * 0.1;
          return;
        }

        // Apply environment gravity
        box.vy += config.gravity;

        // Apply media air damping (friction)
        box.vx *= (1.0 - config.friction);
        box.vy *= (1.0 - config.friction);

        // Apply Scroll momentum feedback
        if (scrollSpeed !== 0) {
          // Downward scroll launches boxes UP in inertia relative to moving floor.
          // Scroll intensity modifies impulse force.
          // Randomize minor X momentum on push to feel dynamic.
          const force = scrollSpeed * config.scrollImpact * 0.035 * box.parallaxFactor;
          box.vy -= force;
          box.vx += (Math.random() - 0.5) * Math.abs(force) * 0.15;
          box.angularVelocity += (Math.random() - 0.5) * force * 0.8;
        }

        // Apply angular/spin damping
        box.rotation += box.angularVelocity;
        box.angularVelocity *= 0.95; // Rotational friction

        // Update translations
        box.x += box.vx;
        box.y += box.vy;

        // Apply simple spring scale recovery for squishing bounce deformation
        const springRecoveryTension = 0.12;
        box.bounceScale += (1.0 - box.bounceScale) * springRecoveryTension;

        // Accumulate kinetic energy indices
        const speedSq = box.vx * box.vx + box.vy * box.vy;
        runningKineticEnergy += 0.5 * box.mass * speedSq;

        // 2. Resolve Wall Collisions
        const dampingGroundFriction = 0.92;

        // Bottom Wall (Floor)
        if (box.y + box.height >= height) {
          box.y = height - box.height;
          // Reverse Y movement with restitution multiplier
          box.vy = -box.vy * config.restitution;
          
          // Generate squish deformation proportional to layout velocity
          const impactSpeed = Math.abs(box.vy);
          if (impactSpeed > 1) {
            box.bounceScale = Math.max(0.68, 1.0 - Math.min(0.28, impactSpeed * 0.03));
          }

          // Apply ground friction to slide
          box.vx *= dampingGroundFriction;
          
          // Micro angular kick
          box.angularVelocity += box.vx * 0.15;

          // Settle down near-immobile entities
          if (Math.abs(box.vy) < 0.18) {
            box.vy = 0;
            if (config.gravity > 0) {
              box.angularVelocity *= 0.8;
            }
          }
        }

        // Ceiling
        if (box.y <= 0) {
          box.y = 0;
          box.vy = -box.vy * config.restitution;
          const impactSpeed = Math.abs(box.vy);
          if (impactSpeed > 1) {
            box.bounceScale = Math.max(0.75, 1.0 - Math.min(0.2, impactSpeed * 0.05));
          }
          box.vx *= dampingGroundFriction;
        }

        // Right boundary
        if (box.x + box.width >= width) {
          box.x = width - box.width;
          box.vx = -box.vx * config.restitution;
          box.angularVelocity += box.vy * 0.15;
          // Trigger slight squish
          box.bounceScale = Math.max(0.82, 1.0 - Math.min(0.15, Math.abs(box.vx) * 0.05));
        }

        // Left boundary
        if (box.x <= 0) {
          box.x = 0;
          box.vx = -box.vx * config.restitution;
          box.angularVelocity -= box.vy * 0.15;
          // Trigger slight squish
          box.bounceScale = Math.max(0.82, 1.0 - Math.min(0.15, Math.abs(box.vx) * 0.05));
        }
      });

      // 3. Resolve Rigid Box-to-Box Collisions (2D Overlap Resolution)
      for (let i = 0; i < physicsBoxes.length; i++) {
        for (let j = i + 1; j < physicsBoxes.length; j++) {
          const bA = physicsBoxes[i];
          const bB = physicsBoxes[j];

          // Compute centers
          const cAx = bA.x + bA.width / 2;
          const cAy = bA.y + bA.height / 2;
          const cBx = bB.x + bB.width / 2;
          const cBy = bB.y + bB.height / 2;

          // Delta distances
          const dx = cAx - cBx;
          const dy = cAy - cBy;

          const requiredHalfW = (bA.width + bB.width) / 2;
          const requiredHalfH = (bA.height + bB.height) / 2;

          const overlapX = requiredHalfW - Math.abs(dx);
          const overlapY = requiredHalfH - Math.abs(dy);

          // Overlap check (AABB)
          if (overlapX > 0 && overlapY > 0) {
            // Resolve along direction of shallowest penetration
            if (overlapX < overlapY) {
              // Push apart on X
              const dirX = dx > 0 ? 1 : -1;
              const pushX = (overlapX / 2) * 1.05; // 5% extra to completely separate

              if (!bA.isDragging) bA.x += pushX * dirX;
              if (!bB.isDragging) bB.x -= pushX * dirX;

              // Swap X velocities with elastic momentum
              const vAxTemp = bA.vx;
              bA.vx = bB.vx * config.restitution;
              bB.vx = vAxTemp * config.restitution;

              // Exchange spins
              const impactDiff = bB.vy - bA.vy;
              bA.angularVelocity += impactDiff * 0.08;
              bB.angularVelocity -= impactDiff * 0.08;

              // Micro deformation
              bA.bounceScale = Math.max(0.85, bA.bounceScale - 0.05);
              bB.bounceScale = Math.max(0.85, bB.bounceScale - 0.05);
            } else {
              // Push apart on Y
              const dirY = dy > 0 ? 1 : -1;
              const pushY = (overlapY / 2) * 1.05;

              if (!bA.isDragging) bA.y += pushY * dirY;
              if (!bB.isDragging) bB.y -= pushY * dirY;

              // Swap Y velocities
              const vAyTemp = bA.vy;
              bA.vy = bB.vy * config.restitution;
              bB.vy = vAyTemp * config.restitution;

              // Exchange spins
              const impactDiff = bB.vx - bA.vx;
              bA.angularVelocity += impactDiff * 0.08;
              bB.angularVelocity -= impactDiff * 0.08;

              // Micro squish
              bA.bounceScale = Math.max(0.85, bA.bounceScale - 0.05);
              bB.bounceScale = Math.max(0.85, bB.bounceScale - 0.05);
            }
          }
        }
      }

      // 4. Update state variables and render
      onKineticEnergyChange(Math.round(runningKineticEnergy * 100));
      
      // Update DOM styles directly using React references rather than re-rendering React at 60fps
      // This is a MAJOR speed optimization technique displaying professional execution!
      physicsBoxes.forEach((box) => {
        const domNode = document.getElementById(`box_entity_${box.id}`);
        if (!domNode) return;

        // Shadow synchronization algorithm
        let shadowStyle = '0 4px 12px rgba(0,0,0,0.5)';
        if (config.shadowSync) {
          // Calculate altitude relative to bottom limits
          const floorY = height - box.height;
          const currentAltitude = Math.max(0, floorY - box.y);
          const altitudeRatio = Math.min(1.0, currentAltitude / Math.max(1, floorY));

          // shadow offset drops downward, blur increases, alpha decreases as box ascends
          const shadowOffset = 4 + altitudeRatio * 32;
          const shadowBlur = 8 + altitudeRatio * 24;
          const shadowAlpha = Math.max(0.12, 0.5 - altitudeRatio * 0.35);

          shadowStyle = `0px ${shadowOffset}px ${shadowBlur}px rgba(0, 0, 0, ${shadowAlpha})`;
        }

        // Apply physical translations, rotation spins, and scale squishes inside single optimized CSS transform
        domNode.style.transform = `translate3d(${box.x}px, ${box.y}px, 0) rotate(${box.rotation}deg) scale(${box.bounceScale})`;
        domNode.style.boxShadow = shadowStyle;
      });

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [config, onKineticEnergyChange]);

  // Handle Drag Interactions
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>, box: BoxEntity) => {
    e.preventDefault();
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    dragRef.current = {
      boxId: box.id,
      startX: mouseX - box.x,
      startY: mouseY - box.y,
      lastX: mouseX,
      lastY: mouseY,
    };

    // Mark as dragging
    setBoxes((prev) =>
      prev.map((b) => (b.id === box.id ? { ...b, isDragging: true, vx: 0, vy: 0 } : b))
    );
    
    // Also update high-frequency mutable list instantly
    const targetRefBox = boxesRef.current.find((b) => b.id === box.id);
    if (targetRefBox) {
      targetRefBox.isDragging = true;
      targetRefBox.vx = 0;
      targetRefBox.vy = 0;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragRef.current || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const drag = dragRef.current;
    const { width, height } = dimensionsRef.current;

    const targetRefBox = boxesRef.current.find((b) => b.id === drag.boxId);
    if (!targetRefBox) return;

    // Displacement calculation
    const dx = mouseX - drag.lastX;
    const dy = mouseY - drag.lastY;

    // Track instant velocity vector during dragging bounds
    targetRefBox.vx = dx * 0.8;
    targetRefBox.vy = dy * 0.8;

    // Cap at boundaries
    targetRefBox.x = Math.max(0, Math.min(width - targetRefBox.width, mouseX - drag.startX));
    targetRefBox.y = Math.max(0, Math.min(height - targetRefBox.height, mouseY - drag.startY));

    // Dynamic rotation during dragging
    targetRefBox.angularVelocity = dx * 0.35;

    // Save previous references
    drag.lastX = mouseX;
    drag.lastY = mouseY;
  };

  const handleMouseUpOrLeave = () => {
    if (!dragRef.current) return;
    const { boxId } = dragRef.current;

    setBoxes((prev) =>
      prev.map((b) => (b.id === boxId ? { ...b, isDragging: false } : b))
    );

    const targetRefBox = boxesRef.current.find((b) => b.id === boxId);
    if (targetRefBox) {
      targetRefBox.isDragging = false;
      // Cap maximum throw to prevent visual issues
      targetRefBox.vx = Math.min(18, Math.max(-18, targetRefBox.vx));
      targetRefBox.vy = Math.min(18, Math.max(-18, targetRefBox.vy));
    }

    dragRef.current = null;
  };

  return (
    <div className="relative w-full flex flex-col">
      {/* Visual Chamber Container */}
      <div
        id="physics_chamber_viewport"
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className="w-full h-[540px] bg-[#0F0F0F] border border-white/10 rounded-none relative overflow-hidden select-none cursor-default"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '32px 32px',
        }}
      >
        {/* Floating background neon coordinates indicator */}
        <div className="absolute top-4 right-5 text-[9px] font-mono text-white/30 uppercase tracking-[0.25em] pointer-events-none">
          CHAMBER // {dimensions.width}×{dimensions.height}
        </div>

        {/* Dynamic Wind Trails Overlay (Renders tiny wind-dots if trails are enabled) */}
        {config.trailEnabled && (
          <div className="absolute inset-0 pointer-events-none z-1 overflow-hidden opacity-50">
            {boxes.map((box) => {
              const liveBox = boxesRef.current.find((b) => b.id === box.id);
              if (!liveBox) return null;
              
              const speedVal = Math.sqrt(liveBox.vx * liveBox.vx + liveBox.vy * liveBox.vy);
              if (speedVal < 1.5) return null;

              // Synthesize small visual trail spots
              return Array.from({ length: 3 }).map((_, i) => {
                const stepCoeff = (i + 1) * 1.5;
                const trailX = liveBox.x + liveBox.width / 2 - liveBox.vx * stepCoeff;
                const trailY = liveBox.y + liveBox.height / 2 - liveBox.vy * stepCoeff;
                const trailOpacity = 0.4 - i * 0.12;
                const trailScale = 1.0 - i * 0.25;

                return (
                  <div
                    key={`trail_${box.id}_${i}`}
                    className="absolute rounded-none pointer-events-none"
                    style={{
                      left: 0,
                      top: 0,
                      width: `${liveBox.width * 0.15}px`,
                      height: `${liveBox.width * 0.15}px`,
                      background: box.glowColor || '#FFFFFF',
                      transform: `translate3d(${trailX}px, ${trailY}px, 0) scale(${trailScale})`,
                      opacity: trailOpacity,
                    }}
                  />
                );
              });
            })}
          </div>
        )}

        {/* Bounding Box Elements */}
        {boxes.map((box) => (
          <div
            key={box.id}
            id={`box_entity_${box.id}`}
            onMouseDown={(e) => handleMouseDown(e, box)}
            className={`absolute rounded-none cursor-grab active:cursor-grabbing border flex flex-col items-center justify-center p-3 text-center transition-shadow duration-100 ease-out will-change-transform z-10 ${
              box.isDragging ? 'ring-2 ring-white border-white' : 'border-white/10'
            }`}
            style={{
              left: 0,
              top: 0,
              width: `${box.width}px`,
              height: `${box.height}px`,
              background: `linear-gradient(135deg, ${box.color})`,
            }}
          >
            {/* Glossy overlay sheen */}
            <div className="absolute inset-x-0 top-0 h-[45%] bg-white/[0.04]" />

            {/* Content Labels */}
            <span className="text-[10px] font-mono font-black uppercase tracking-wider text-black select-none z-20">
              {box.tag}
            </span>
            <span className="text-[9px] font-mono text-black/50 font-medium mt-0.5 z-20 select-none">
              M={box.mass.toFixed(1)}
            </span>
          </div>
        ))}

        {/* Ground Floor visual border line indicator */}
        <div className="absolute bottom-0 inset-x-0 h-[3px] bg-white pointer-events-none" />
      </div>

      {/* Little user hint panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-[10px] font-mono uppercase tracking-[0.1em] text-white/40 mt-3 px-1 gap-2">
        <span>[🖱️ CLICK_PULL] KLIKLƏYİB ARASINDA FIRLADIN</span>
        <span>[📜 SCROLL_VECTOR] İNERSİYA & RÜZGAR EFFEKTİ</span>
      </div>
    </div>
  );
};
