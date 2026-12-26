import { generateHeartPoints, generateInitialsPoints, type TargetPoint } from './heartPoints';
import type { ParticleController, ParticleMode } from '../types/experience';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  baseAlpha: number;
  phase: number;
  twinkleSpeed: number;
  warm: boolean;
  /** Ambient drift home coordinates */
  homeX: number;
  homeY: number;
  /** Morph target coordinates */
  targetX: number;
  targetY: number;
}

const MAX_DPR = 1.75;
const PERF_FRAME_LIMIT_MS = 20;
const PERF_SAMPLE_WINDOW = 45;

/**
 * Single Canvas2D pooled particle layer.
 * - Pre-rendered golden & rose glow sprites (zero shadowBlur in frame loop)
 * - DPR capped at 1.75
 * - Pauses when tab is hidden or manually paused
 * - Automatically halves active particle count if average frame time exceeds 20ms
 * - Respects prefers-reduced-motion with a serene static golden dust field
 */
export class ParticleEngine implements ParticleController {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private isMobile = true;

  private pool: Particle[] = [];
  private activeAmbientCount = 160;
  private activeFormationCount = 1100;
  private perfHalved = false;

  private goldSprite: HTMLCanvasElement;
  private roseSprite: HTMLCanvasElement;

  private mode: ParticleMode = 'ambient';
  private heartMorph = 0; // 0 = pure ambient, 1 = full heart outline
  private burstEnergy = 0;
  private initialsText = 'E & J';

  private heartTargets: TargetPoint[] = [];
  private initialsTargets: TargetPoint[] = [];

  private rafId: number | null = null;
  private lastTime = 0;
  private frameTimes: number[] = [];
  private paused = false;
  private hidden = false;
  private reducedMotion = false;
  private destroyed = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) {
      throw new Error('Canvas2D context unavailable');
    }
    this.ctx = context;

    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.goldSprite = this.createGlowSprite(255, 224, 156, 201, 168, 106);
    this.roseSprite = this.createGlowSprite(247, 204, 218, 232, 160, 180);

    this.resize();
    this.initPool();
    this.bindEvents();

    if (this.reducedMotion) {
      this.renderStaticFrame();
    } else {
      this.startLoop();
    }
  }

  private createGlowSprite(
    r1: number,
    g1: number,
    b1: number,
    r2: number,
    g2: number,
    b2: number
  ): HTMLCanvasElement {
    const size = 48;
    const sprite = document.createElement('canvas');
    sprite.width = size;
    sprite.height = size;
    const sctx = sprite.getContext('2d');
    if (sctx) {
      const half = size / 2;
      const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, `rgba(${r1}, ${g1}, ${b1}, 1)`);
      grad.addColorStop(0.28, `rgba(${r2}, ${g2}, ${b2}, 0.65)`);
      grad.addColorStop(0.62, `rgba(${r2}, ${g2}, ${b2}, 0.16)`);
      grad.addColorStop(1, `rgba(${r2}, ${g2}, ${b2}, 0)`);
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, size, size);
    }
    return sprite;
  }

  private initPool(): void {
    this.isMobile = this.width < 640;
    // Hard budgets: ambient 120-220, heart formation 900-1400 on mobile
    this.activeAmbientCount = this.isMobile ? 150 : 200;
    this.activeFormationCount = this.isMobile ? 1050 : 1320;
    this.perfHalved = false;

    const maxPool = this.activeFormationCount;
    this.pool = new Array(maxPool);

    for (let i = 0; i < maxPool; i++) {
      const x = Math.random() * this.width;
      const y = Math.random() * this.height;
      const isAmbientCore = i < this.activeAmbientCount;
      this.pool[i] = {
        x,
        y,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.08 - Math.random() * 0.18,
        size: isAmbientCore ? 2.4 + Math.random() * 4.2 : 1.7 + Math.random() * 2.9,
        alpha: 0.15 + Math.random() * 0.55,
        baseAlpha: isAmbientCore ? 0.26 + Math.random() * 0.48 : 0.28 + Math.random() * 0.52,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.45 + Math.random() * 1.15,
        warm: i % 6 !== 0,
        homeX: x,
        homeY: y,
        targetX: x,
        targetY: y,
      };
    }

    this.rebuildTargets();
  }

  private rebuildTargets(): void {
    const count = this.pool.length;
    this.heartTargets = generateHeartPoints(count, this.width, this.height);
    this.initialsTargets = generateInitialsPoints(
      this.initialsText,
      count,
      this.width,
      this.height
    );
  }

  private handleResize = (): void => {
    this.resize();
    this.rebuildTargets();
    if (this.reducedMotion) {
      this.renderStaticFrame();
    }
  };

  private handleVisibility = (): void => {
    this.hidden = document.hidden;
    if (this.hidden) {
      this.stopLoop();
    } else if (!this.paused && !this.reducedMotion && !this.destroyed) {
      this.lastTime = performance.now();
      this.startLoop();
    }
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibility);
  }

  private resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public setMode(mode: ParticleMode, options?: { strength?: number; text?: string }): void {
    if (options?.text && options.text !== this.initialsText) {
      this.initialsText = options.text;
      this.initialsTargets = generateInitialsPoints(
        this.initialsText,
        this.pool.length,
        this.width,
        this.height
      );
    }

    this.mode = mode;

    if (mode === 'heart') {
      this.heartMorph = options?.strength ?? 1;
    } else if (mode === 'ambient') {
      this.heartMorph = options?.strength ?? 0;
    }

    if (this.reducedMotion) {
      this.renderStaticFrame();
    }
  }

  public setHeartMorph(amount: number): void {
    const clamped = Math.max(0, Math.min(1, amount));
    this.heartMorph = clamped;
    if (clamped > 0.04) {
      this.mode = 'heart';
    } else if (this.mode === 'heart') {
      this.mode = 'ambient';
    }
    if (this.reducedMotion) {
      this.renderStaticFrame();
    }
  }

  public triggerBurst(originX?: number, originY?: number): void {
    if (this.reducedMotion) return;
    const ox = originX ?? this.width * 0.5;
    const oy = originY ?? this.height * 0.5;
    this.burstEnergy = 1;

    const count = Math.min(this.getEffectiveCount(true), 220);
    for (let i = 0; i < count; i++) {
      const p = this.pool[i];
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const speed = 1.6 + Math.random() * 4.4;
      p.x = ox + (Math.random() - 0.5) * 20;
      p.y = oy + (Math.random() - 0.5) * 20;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 0.5;
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.stopLoop();
    } else if (!this.hidden && !this.reducedMotion && !this.destroyed) {
      this.lastTime = performance.now();
      this.startLoop();
    }
  }

  private getEffectiveCount(inFormation: boolean): number {
    const base = inFormation ? this.activeFormationCount : this.activeAmbientCount;
    return this.perfHalved ? Math.max(60, Math.floor(base * 0.5)) : base;
  }

  private startLoop(): void {
    if (this.rafId !== null || this.destroyed) return;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private renderStaticFrame(): void {
    this.ctx.clearRect(0, 0, this.width, this.height);
    const inHeart = this.mode === 'heart' && this.heartMorph > 0.25;
    const count = inHeart ? Math.min(720, this.pool.length) : this.activeAmbientCount;

    for (let i = 0; i < count; i++) {
      const p = this.pool[i];
      const x = inHeart ? this.heartTargets[i].x : p.homeX;
      const y = inHeart ? this.heartTargets[i].y : p.homeY;
      const alpha = inHeart ? 0.52 : p.baseAlpha * 0.6;
      const size = p.size * (inHeart ? 1.1 : 1.0);
      this.ctx.globalAlpha = alpha;
      this.ctx.drawImage(
        p.warm ? this.goldSprite : this.roseSprite,
        x - size,
        y - size,
        size * 2,
        size * 2
      );
    }
    this.ctx.globalAlpha = 1;
  }

  private tick = (now: number): void => {
    if (this.destroyed || this.paused || this.hidden) {
      this.rafId = null;
      return;
    }

    const dtMs = Math.min(50, Math.max(4, now - this.lastTime));
    this.lastTime = now;
    const dt = dtMs * 0.06; // normalized near 1.0 at 60fps

    // Adaptive performance guard: halve particles if average frame time > 20ms
    if (!this.perfHalved) {
      this.frameTimes.push(dtMs);
      if (this.frameTimes.length >= PERF_SAMPLE_WINDOW) {
        let sum = 0;
        for (let i = 0; i < this.frameTimes.length; i++) sum += this.frameTimes[i];
        const avg = sum / this.frameTimes.length;
        if (avg > PERF_FRAME_LIMIT_MS) {
          this.perfHalved = true;
        }
        this.frameTimes.length = 0;
      }
    }

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const morphingToHeart = this.heartMorph > 0.03;
    const morphingToInitials = this.mode === 'initials';
    const inFormation = morphingToHeart || morphingToInitials;
    const count = this.getEffectiveCount(inFormation);
    const timeSec = now * 0.001;

    if (this.burstEnergy > 0.005) {
      this.burstEnergy *= 0.94;
    } else {
      this.burstEnergy = 0;
    }

    const prevComposite = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < count; i++) {
      const p = this.pool[i];
      const twinkle = 0.72 + 0.28 * Math.sin(timeSec * p.twinkleSpeed + p.phase);

      if (morphingToInitials) {
        const tgt = this.initialsTargets[i];
        p.x += (tgt.x - p.x) * 0.065 * dt;
        p.y += (tgt.y - p.y) * 0.065 * dt;
        p.alpha = p.baseAlpha * 0.85 * twinkle;
      } else if (morphingToHeart) {
        const isAmbientKeeper = i < Math.floor(this.activeAmbientCount * 0.45);
        if (isAmbientKeeper && this.heartMorph < 0.85) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < -20) {
            p.y = this.height + 20;
            p.x = Math.random() * this.width;
          }
          p.alpha = p.baseAlpha * 0.45 * twinkle;
        } else {
          const tgt = this.heartTargets[i];
          const pull = 0.025 + this.heartMorph * 0.065;
          const swirl = Math.sin(timeSec * 1.1 + p.phase) * (1.2 - this.heartMorph * 0.65);
          p.x += (tgt.x + swirl - p.x) * pull * dt;
          p.y += (tgt.y + Math.cos(timeSec * 0.9 + p.phase) * 0.9 - p.y) * pull * dt;
          const visibility = 0.14 + this.heartMorph * 0.66;
          p.alpha = Math.min(0.82, p.baseAlpha * visibility * twinkle);
        }
      } else {
        // Pure ambient dust + gentle burst damping
        if (this.burstEnergy > 0.02) {
          p.vx *= 0.965;
          p.vy *= 0.965;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        } else {
          p.x += (p.vx + Math.sin(timeSec * 0.4 + p.phase) * 0.14) * dt;
          p.y += p.vy * dt;
          if (p.y < -24) {
            p.y = this.height + 24;
            p.x = Math.random() * this.width;
          }
          if (p.x < -24) p.x = this.width + 24;
          if (p.x > this.width + 24) p.x = -24;
        }
        p.alpha = p.baseAlpha * 0.62 * twinkle;
      }

      if (p.alpha < 0.02) continue;

      const drawSize = p.size * (morphingToHeart ? 0.95 + this.heartMorph * 0.18 : 1.0);
      ctx.globalAlpha = p.alpha;
      ctx.drawImage(
        p.warm ? this.goldSprite : this.roseSprite,
        p.x - drawSize,
        p.y - drawSize,
        drawSize * 2,
        drawSize * 2
      );
    }

    ctx.globalCompositeOperation = prevComposite;
    ctx.globalAlpha = 1;

    this.rafId = requestAnimationFrame(this.tick);
  };

  public destroy(): void {
    this.destroyed = true;
    this.stopLoop();
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibility);
  }
}
