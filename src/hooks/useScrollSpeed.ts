/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { ScrollMetrics } from '../types';

export function useScrollSpeed() {
  // Use React state to drive UI speedometer metrics (throttled to limit re-renders)
  const [metrics, setMetrics] = useState<ScrollMetrics>({
    currentPos: 0,
    direction: 'idle',
    instantSpeed: 0,
    smoothedSpeed: 0,
    acceleration: 0,
    maxSpeedReached: 0,
  });

  // Use refs for the raw physics engine to access at 60 FPS without React re-renders
  const rawMetricsRef = useRef<ScrollMetrics>({
    currentPos: 0,
    direction: 'idle',
    instantSpeed: 0,
    smoothedSpeed: 0,
    acceleration: 0,
    maxSpeedReached: 0,
  });

  const lastScrollTop = useRef(0);
  const lastScrollTime = useRef(Date.now());
  const lastEventTime = useRef(Date.now());
  const maxSpeedTracker = useRef(0);
  const rAFRef = useRef<number | null>(null);

  useEffect(() => {
    // Sync initial mount scroll position
    const currentY = window.scrollY || document.documentElement.scrollTop;
    lastScrollTop.current = currentY;
    rawMetricsRef.current.currentPos = currentY;

    const handleScroll = () => {
      const now = Date.now();
      const currentScrollY = window.scrollY || document.documentElement.scrollTop;
      
      const deltaY = currentScrollY - lastScrollTop.current;
      const deltaTime = Math.max(1, now - lastScrollTime.current); // Prevent division by zero

      // Velocity in pixels per second
      const velocity = (deltaY / deltaTime) * 1000;
      
      // Determine direction
      let dir: 'up' | 'down' | 'idle' = 'idle';
      if (deltaY > 0.5) dir = 'down';
      else if (deltaY < -0.5) dir = 'up';

      // Smoothed speed using an exponential moving average (EMA)
      const alpha = 0.25; // Smoothing coefficient
      const prevSmoothed = rawMetricsRef.current.smoothedSpeed;
      const currSmoothed = prevSmoothed * (1 - alpha) + velocity * alpha;

      // Acceleration (velocity change rate)
      const accel = (currSmoothed - prevSmoothed) / (deltaTime / 1000);

      const speedMagnitude = Math.abs(currSmoothed);
      if (speedMagnitude > maxSpeedTracker.current) {
        maxSpeedTracker.current = speedMagnitude;
      }

      // Update the raw metrics (to be read in physics animation loop)
      rawMetricsRef.current = {
        currentPos: currentScrollY,
        direction: dir,
        instantSpeed: velocity,
        smoothedSpeed: currSmoothed,
        acceleration: accel,
        maxSpeedReached: maxSpeedTracker.current,
      };

      lastScrollTop.current = currentScrollY;
      lastScrollTime.current = now;
      lastEventTime.current = now;
    };

    // Low-frequency tick to sync state for standard HTML text widgets (throttled UI speedometer)
    const uiInterval = setInterval(() => {
      setMetrics({ ...rawMetricsRef.current });
    }, 45); // ~22 updates/second is perfect for visual readability

    // Perform decay checking inside requestAnimationFrame
    // This allows physics metrics to drop to idle smoothly when user stops scrolling
    const checkDecay = () => {
      const now = Date.now();
      const timeSinceLastScroll = now - lastEventTime.current;

      if (timeSinceLastScroll > 100) {
        // Decay speed towards zero if active scroll has ceased
        const decayFactor = 0.82; // Friction rate
        const prevSmoothed = rawMetricsRef.current.smoothedSpeed;
        
        const nextSmoothed = prevSmoothed * decayFactor;
        const currentY = window.scrollY || document.documentElement.scrollTop;
        
        // If speed is very tiny, snap to zero
        const targetSpeed = Math.abs(nextSmoothed) < 1 ? 0 : nextSmoothed;
        const dir = Math.abs(targetSpeed) < 1 ? 'idle' : rawMetricsRef.current.direction;

        rawMetricsRef.current = {
          currentPos: currentY,
          direction: dir,
          instantSpeed: rawMetricsRef.current.instantSpeed * decayFactor,
          smoothedSpeed: targetSpeed,
          acceleration: (targetSpeed - prevSmoothed) / 0.016, // approximate 60fps frame delta
          maxSpeedReached: maxSpeedTracker.current,
        };
        
        lastScrollTop.current = currentY;
        lastScrollTime.current = now;
      }

      rAFRef.current = requestAnimationFrame(checkDecay);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    rAFRef.current = requestAnimationFrame(checkDecay);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rAFRef.current) cancelAnimationFrame(rAFRef.current);
      clearInterval(uiInterval);
    };
  }, []);

  const resetMaxSpeed = () => {
    maxSpeedTracker.current = 0;
    rawMetricsRef.current.maxSpeedReached = 0;
    setMetrics((prev) => ({ ...prev, maxSpeedReached: 0 }));
  };

  return {
    metrics,           // React reactive state (throttled, for dashboards)
    rawMetricsRef,     // Mutable Ref pointer (high-frequency, for physics frames)
    resetMaxSpeed,
  };
}
