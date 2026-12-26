import { useMemo } from 'react';

interface PetalSpec {
  id: number;
  depth: 0 | 1 | 2;
  left: number; // percentage
  top: number; // percentage
  scale: number;
  rotate: number;
  driftX: number; // px toward center during gather
  driftY: number; // px vertical
  spin: number; // deg during gather
  opacity: number;
}

interface FallingPetalsProps {
  /** Called by ScrollTrigger? Ref container gets driven directly via CSS vars / GSAP */
  containerRef: React.RefObject<HTMLDivElement>;
}

/**
 * Three-depth velvet rose petals (transform & opacity only).
 * Budget: 26 petals on mobile (390px), 36 on desktop — inside 24–40 budget.
 */
export function FallingPetals({ containerRef }: FallingPetalsProps) {
  const petals = useMemo<PetalSpec[]>(() => {
    const isMobile = typeof window !== 'undefined' ? window.innerWidth < 640 : true;
    const total = isMobile ? 26 : 36;
    const list: PetalSpec[] = [];

    // Deterministic pseudo-random generator for stable layout
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < total; i++) {
      const depth = (i % 3) as 0 | 1 | 2; // 0 = far, 1 = mid, 2 = near
      const left = 6 + rand() * 88;
      const top = -4 + rand() * 102;
      const centerBias = 50 - left;

      list.push({
        id: i,
        depth,
        left,
        top,
        scale: depth === 0 ? 0.55 + rand() * 0.25 : depth === 1 ? 0.8 + rand() * 0.3 : 1.08 + rand() * 0.4,
        rotate: -70 + rand() * 140,
        driftX: centerBias * (depth === 2 ? 2.4 : depth === 1 ? 1.8 : 1.2),
        driftY: (rand() - 0.32) * (depth === 2 ? 120 : 80),
        spin: (rand() > 0.5 ? 1 : -1) * (45 + rand() * 95),
        opacity: depth === 0 ? 0.42 : depth === 1 ? 0.68 : 0.84,
      });
    }

    return list;
  }, []);

  return (
    <div ref={containerRef} className="petals-layer" aria-hidden="true">
      {petals.map((petal) => (
        <span
          key={petal.id}
          className={`rose-petal rose-petal--d${petal.depth}`}
          data-drift-x={petal.driftX.toFixed(1)}
          data-drift-y={petal.driftY.toFixed(1)}
          data-spin={petal.spin.toFixed(1)}
          data-base-rotate={petal.rotate.toFixed(1)}
          data-base-scale={petal.scale.toFixed(2)}
          style={{
            left: `${petal.left}%`,
            top: `${petal.top}%`,
            opacity: petal.opacity,
            transform: `translate3d(0, 0, 0) rotate(${petal.rotate}deg) scale(${petal.scale})`,
          }}
        >
          <svg viewBox="0 0 32 42" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M16 2C24 6 30 16 28 27C26 35 19 40 16 40C13 40 6 35 4 27C2 16 8 6 16 2Z"
              fill={
                petal.depth === 0
                  ? '#4E0E1D'
                  : petal.depth === 1
                  ? '#6E162B'
                  : '#8B1E38'
              }
            />
            <path
              d="M16 3C21 8 24 17 22 28C20 33 17 37 16 39"
              stroke="rgba(232, 160, 180, 0.22)"
              strokeWidth="0.7"
            />
          </svg>
        </span>
      ))}
    </div>
  );
}
