import { useEffect, useRef } from 'react';
import { ParticleEngine } from '../engine/particleEngine';
import type { ParticleController } from '../types/experience';

interface ParticleLayerProps {
  onReady: (controller: ParticleController) => void;
}

/**
 * Mounts the single fixed Canvas2D particle layer for the whole app.
 */
export function ParticleLayer({ onReady }: ParticleLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new ParticleEngine(canvas);
    onReadyRef.current(engine);

    return () => {
      engine.destroy();
    };
  }, []);

  return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />;
}
