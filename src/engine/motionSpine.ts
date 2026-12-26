import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export interface MotionSpine {
  lenis: Lenis | null;
  reducedMotion: boolean;
  scrollToTop: (immediate?: boolean) => void;
  setLocked: (locked: boolean) => void;
  refresh: () => void;
  destroy: () => void;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Single motion spine for the entire application.
 * Wires Lenis directly onto GSAP's ticker so ScrollTrigger and smooth wheel
 * share one frame clock with zero drift.
 */
export function createMotionSpine(): MotionSpine {
  const reducedMotion = prefersReducedMotion();

  let lenis: Lenis | null = null;
  let onTick: ((time: number) => void) | null = null;

  if (!reducedMotion) {
    lenis = new Lenis({
      smoothWheel: true,
      syncTouch: false, // keep native touch inertia on mobile
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    lenis.on('scroll', ScrollTrigger.update);

    onTick = (time: number) => {
      lenis?.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
  }

  return {
    lenis,
    reducedMotion,
    scrollToTop: (immediate = false) => {
      if (lenis) {
        lenis.scrollTo(0, { immediate });
      } else {
        window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
      }
    },
    setLocked: (locked: boolean) => {
      if (locked) {
        lenis?.stop();
        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
      } else {
        document.documentElement.style.overflow = '';
        document.body.style.overflow = '';
        lenis?.start();
      }
    },
    refresh: () => {
      ScrollTrigger.refresh();
    },
    destroy: () => {
      if (onTick) {
        gsap.ticker.remove(onTick);
      }
      lenis?.destroy();
      lenis = null;
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    },
  };
}

export { gsap, ScrollTrigger };
