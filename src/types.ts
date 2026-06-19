/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PhysicsPreset = 'earth' | 'space' | 'swamp' | 'jelly' | 'reverse';

export interface PhysicsConfig {
  gravity: number;             // Downward acceleration (px/frame^2)
  friction: number;            // Damping element (0 to 0.1)
  restitution: number;         // Elasticity of bounce (0.1 for dead weight, 0.95 for hyper bubble/jelly)
  scrollImpact: number;        // Multiplier of scroll impulse on box momentum (0 to 5)
  collisionRepulsion: number;  // Repulsion coefficient between boxes on collision (0 to 1)
  preset: PhysicsPreset;       // Current active physical state preset
  trailEnabled: boolean;       // Render wind trails
  shadowSync: boolean;         // Adjust box shadows dynamically based on altitude/speed
}

export interface BoxEntity {
  id: string;
  x: number;                   // X coordinate in pixels relative to container
  y: number;                   // Y coordinate in pixels relative to container
  vx: number;                  // Velocity on X axis (px/frame)
  vy: number;                  // Velocity on Y axis (px/frame)
  width: number;               // Width in px
  height: number;              // Height in px
  rotation: number;            // Current angle of rotation (degrees)
  angularVelocity: number;     // Spin velocity (deg/frame)
  mass: number;                // Used for inertia and collisions
  color: string;               // Aesthetic gradient description
  glowColor: string;           // Outer neon halo box glowing color
  tag: string;                 // Text label shown on the box (or formula snippet/emoji)
  parallaxFactor: number;      // Layer factor (0.5 to 1.5) for depth
  bounceScale: number;         // Squish scale factor (1.0 default)
  isDragging: boolean;         // User interaction flag
}

export interface ScrollMetrics {
  currentPos: number;
  direction: 'up' | 'down' | 'idle';
  instantSpeed: number;        // Direct delta subtraction speed
  smoothedSpeed: number;       // Exponential-moving-average smoothed speed (px/sec)
  acceleration: number;        // Rate of speed change
  maxSpeedReached: number;
}
