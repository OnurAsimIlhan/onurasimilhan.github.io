import { COUNT } from './dot';

type Pen = CanvasRenderingContext2D;
export type Draw = (g: Pen) => void;
export type Point = [x: number, y: number];

/**
 * Draws a picture on a hidden canvas and spreads n points evenly over it.
 * It tries slightly different spacings and keeps the fullest one that does not need more than n points. Points left
 * over share a place with another one. Leaving points out instead would show as holes.
 */
export function pick(draw: Draw, w: number, h: number, x: number, y: number, n = COUNT): Point[] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  if (!g) return Array.from({ length: n }, () => [x, y]);
  g.fillStyle = '#000';
  draw(g);
  const pixels = g.getImageData(0, 0, w, h).data;
  const inside = new Uint8Array(w * h);
  let area = 0;
  for (let i = 0; i < inside.length; i++) if (pixels[i * 4 + 3] > 120) area += inside[i] = 1;
  const base = Math.max(2, Math.sqrt(area / n));
  let best = { count: 0, step: base, left: 0, top: 0 };
  for (let z = 1.1; z > 0.95 && best.count !== n; z -= 0.005) {
    const step = base * z;
    for (let k = 0; k < 16; k++) {
      const left = step * (0.2 + 0.2 * (k & 3));
      const top = step * (0.2 + 0.2 * (k >> 2));
      let count = 0;
      for (let j = top; j < h; j += step) {
        const row = Math.floor(j) * w;
        for (let i = left; i < w; i += step) count += inside[row + Math.floor(i)];
      }
      if (count <= n && count > best.count) best = { count, step, left, top };
    }
  }
  const found: Point[] = [];
  if (best.count)
    for (let j = best.top; j < h; j += best.step)
      for (let i = best.left; i < w; i += best.step)
        if (inside[Math.floor(j) * w + Math.floor(i)]) found.push([x + i, y + j]);
  return Array.from({ length: n }, (_, k) => found[Math.floor((k * found.length) / n)] ?? [x, y]);
}

export const size =
  (z: number, draw: Draw): Draw =>
  (g) => {
    g.scale(z, z);
    draw(g);
  };

export const word =
  (text: string, px: number, y: number, font: string, x = 0, align: CanvasTextAlign = 'left'): Draw =>
  (g) => {
    g.font = `700 ${px}px ${font}`;
    g.textAlign = align;
    g.textBaseline = 'alphabetic';
    g.fillText(text, x, y);
  };

export const person: Draw = (g) => {
  g.beginPath();
  g.arc(75, 44, 34, 0, 7);
  g.fill();
  g.beginPath();
  g.moveTo(8, 160);
  g.bezierCurveTo(8, 70, 142, 70, 142, 160);
  g.closePath();
  g.fill();
};

export const lungs: Draw = (g) => {
  g.scale(0.2, 0.2);
  for (const m of [1, -1]) {
    g.save();
    g.translate(280 + m * 16, 0);
    g.scale(m, 1);
    g.beginPath();
    g.moveTo(34, 92);
    g.bezierCurveTo(100, 40, 205, 150, 240, 330);
    g.bezierCurveTo(262, 440, 250, 520, 214, 520);
    g.bezierCurveTo(150, 505, 84, 478, 42, 440);
    g.bezierCurveTo(22, 380, 22, 200, 34, 92);
    g.fill();
    g.restore();
  }
  g.fillRect(266, 0, 28, 190);
};

export const plane: Draw = (g) => {
  g.scale(1.06, 1.06);
  g.fill(
    new Path2D(
      'M50 0c5 0 7 7 7 15v18l43 26v10L57 56v24l13 10v8L50 92l-20 6v-8l13-10V56L0 69V59l43-26V15c0-8 2-15 7-15z',
    ),
  );
};

export const basket: Draw = (g) => {
  g.lineWidth = 13;
  g.stroke(new Path2D('M30 44L52 6M100 44L78 6'));
  g.fill(new Path2D('M4 40H126L108 104H22Z'));
};

export const car: Draw = (g) => {
  g.fill(new Path2D('M2 78V52L26 44L46 18H98L120 44L140 50V78Z'));
  for (const x of [34, 108]) {
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(x, 78, 20, 0, 7);
    g.fill();
    g.globalCompositeOperation = 'source-over';
    g.beginPath();
    g.arc(x, 78, 14, 0, 7);
    g.fill();
  }
};

export const drone: Draw = (g) =>
  g.fill(
    new Path2D(
      'M94 6Q105 -6 116 6L118 30L208 38V48L117 54L111 84L138 98L136 107L105 98L74 107L72 98L99 84L93 54L2 48V38L92 30Z',
    ),
  );

export const shield: Draw = (g) =>
  g.fill(new Path2D('M150 0L290 50V170C290 270 220 335 150 368C80 335 10 270 10 170V50Z'));

export const house =
  (line: number): Draw =>
  (g) => {
    g.lineWidth = line;
    g.lineJoin = 'round';
    g.stroke(new Path2D('M8 74L90 10L172 74M30 64V146H150V64'));
  };

export const film =
  (line: number, gap: number): Draw =>
  (g) => {
    g.lineWidth = line;
    g.beginPath();
    g.roundRect(gap, gap, 200 - gap * 2, 130 - gap * 2, 16);
    g.stroke();
    g.fill(new Path2D('M80 38L126 65L80 92Z'));
  };

export const gamepad: Draw = (g) => {
  g.fill(new Path2D('M20 4H64Q78 4 82 28Q86 54 74 54Q66 54 58 38H26Q18 54 10 54Q-2 54 2 28Q6 4 20 4Z'));
  g.globalCompositeOperation = 'destination-out';
  for (const x of [25, 59]) {
    g.beginPath();
    g.arc(x, 20, 7, 0, 7);
    g.fill();
  }
};

/** The seal on a certificate: a wavy ring, a circle, a tick and two ribbons. 333 points. */
export function seal(q: number, t: number): Point {
  if (q < 100) {
    const a = (q / 100) * 6.283;
    const d = 38 + 2.6 * Math.cos(a * 12);
    return [Math.cos(a + t * 0.12) * d, Math.sin(a + t * 0.12) * d];
  }
  if (q < 160) {
    const a = ((q - 100) / 60) * 6.283 - t * 0.12;
    return [Math.cos(a) * 30, Math.sin(a) * 30];
  }
  if (q < 223) {
    const k = Math.floor((q - 160) / 3);
    const side = (((q - 160) % 3) - 1) * 2.6;
    return k < 7
      ? [-13 + k * 1.45 + side * 0.7, 1 + k * 1.45 - side * 0.7]
      : [-3 + (k - 7) * 1.28 + side * 0.75, 11 - (k - 7) * 1.55 + side * 0.65];
  }
  const k = (q - 223) % 110;
  const side = q < 278 || q >= 333 ? 1 : -1;
  const c = k % 5;
  const row = Math.floor((k % 55) / 5);
  return [side * (8 + c * 3.4 + row * 0.9), 43 + row * 2.5 - (c === 2 && row === 10 ? 2.5 : 0)];
}
