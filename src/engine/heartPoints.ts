export interface TargetPoint {
  x: number;
  y: number;
}

/**
 * Generates points distributed along a classic parametric heart outline.
 * Coordinates are returned in viewport pixels centered at (centerX, centerY).
 */
export function generateHeartPoints(
  count: number,
  width: number,
  height: number,
  centerX = width * 0.5,
  centerY = height * 0.48
): TargetPoint[] {
  const isMobile = width < 640;
  const scale = isMobile
    ? Math.min(width * 0.0235, height * 0.0155)
    : Math.min(width * 0.0135, height * 0.0175);

  const points: TargetPoint[] = new Array(count);

  for (let i = 0; i < count; i++) {
    // Spread mostly along the outline with a delicate inner halo
    const t = (i / count) * Math.PI * 2;
    const isHalo = i % 7 === 0;
    const radialJitter = isHalo ? 0.86 + Math.random() * 0.24 : 0.97 + Math.random() * 0.06;

    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    );

    points[i] = {
      x: centerX + hx * scale * radialJitter,
      y: centerY + hy * scale * radialJitter,
    };
  }

  return points;
}

/**
 * Samples points from rendered serif initials on an offscreen canvas.
 * Falls back cleanly to a subtle elliptical halo if canvas context is unavailable.
 */
export function generateInitialsPoints(
  text: string,
  count: number,
  width: number,
  height: number
): TargetPoint[] {
  if (typeof document === 'undefined') return generateHeartPoints(count, width, height);

  const offscreen = document.createElement('canvas');
  const cw = Math.min(640, Math.max(280, Math.round(width * 0.82)));
  const ch = Math.min(260, Math.max(140, Math.round(height * 0.34)));
  offscreen.width = cw;
  offscreen.height = ch;

  const ctx = offscreen.getContext('2d');
  if (!ctx) return generateHeartPoints(count, width, height);

  const fontSize = Math.round(ch * 0.52);
  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = '#ffffff';
  ctx.font = `italic 400 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cw / 2, ch / 2);

  const data = ctx.getImageData(0, 0, cw, ch).data;
  const candidates: TargetPoint[] = [];
  const step = 3;
  const offsetX = (width - cw) / 2;
  const offsetY = (height - ch) / 2 - height * 0.04;

  for (let y = 0; y < ch; y += step) {
    for (let x = 0; x < cw; x += step) {
      const alpha = data[(y * cw + x) * 4 + 3];
      if (alpha > 130) {
        candidates.push({ x: offsetX + x, y: offsetY + y });
      }
    }
  }

  if (candidates.length === 0) {
    return generateHeartPoints(count, width, height);
  }

  const points: TargetPoint[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const pick = candidates[(i * 13) % candidates.length];
    points[i] = {
      x: pick.x + (Math.random() - 0.5) * 1.6,
      y: pick.y + (Math.random() - 0.5) * 1.6,
    };
  }

  return points;
}
