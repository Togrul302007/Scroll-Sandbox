/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';

export const ParallaxBackground: React.FC = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div id="parallax_bg" className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {/* Subtle background industrial grid */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(to right, white 1px, transparent 1px),
            linear-gradient(to bottom, white 1px, transparent 1px)
          `,
          backgroundSize: '160px 160px',
        }}
      />

      {/* Layer 1: Slow Deep Grid (Depth Coeff: 0.12) */}
      <div
        id="parallax_layer_deep"
        className="absolute inset-0 opacity-10"
        style={{
          transform: `translate3d(0, ${scrollY * 0.12}px, 0)`,
          backgroundImage: `radial-gradient(ellipse at center, white 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Layer 2: Mid Grid (Depth Coeff: 0.28) */}
      <div
        id="parallax_layer_mid"
        className="absolute inset-0 opacity-[0.02]"
        style={{
          transform: `translate3d(0, ${scrollY * 0.28}px, 0)`,
          backgroundImage: `
            linear-gradient(to right, white 1px, transparent 1px),
            linear-gradient(to bottom, white 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
        }}
      />

      {/* Decorative vertical ruler wireframe lines */}
      <div className="absolute left-10 inset-y-0 w-[1px] bg-white/[0.04] hidden lg:block" />
      <div className="absolute right-10 inset-y-0 w-[1px] bg-white/[0.04] hidden lg:block" />
    </div>
  );
};
