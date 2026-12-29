import { blank, clamp, COUNT, ease, random, type Dot, type Look } from './dot';
import type { Layout, Setup } from './layout';
import { project, type Tilt } from './sheets';
import type { Content } from '@/content/types';

/** Where the picture of a screen sits on the page, and how large it is drawn. */
export interface Place {
  x: number;
  y: number;
  scale: number;
}
interface Options {
  build: (setup: Setup) => Layout;
  text: Content;
  look: Look;
  /** People who ask their device for less movement get still pictures. */
  still: boolean;
  /** Asked before every frame: how far the page is scrolled, counted in pictures. */
  scroll: () => number;
  /** Top of the canvas on the page. On small screens the canvas travels along with the reader. */
  top: () => number;
}

const MOVING = ['x', 'y', 'w', 'h', 'turn', 'alpha', 'person'] as const;
/** A picture stays whole for a part of the scroll, then its dots leave one by one. */
const LEAVE = 0.24;
const SPREAD = 0.2;
const TRAVEL = 0.32;

type Live = Dot & { scale: number; speed: number; screen: number };

/** The 1,000 dots: moves them to where the current screen wants them, and paints them. */
export class DotField {
  private g: CanvasRenderingContext2D;
  private layout: Layout;
  private dots: Live[];
  private places: Place[] = [];
  private tilt: Tilt = { x: 0, y: 0 };
  private font: string;
  private colors: string[] = [];
  private pointer: { x: number; y: number } | null = null;
  private width = 0;
  private height = 0;
  private ratio = 1;
  private at = 0;
  private goal = 0;
  private quiet = 0;
  private time = 0;
  private last = 0;
  private frame = 0;
  private stopped = false;
  private ready = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private o: Options,
  ) {
    this.g = canvas.getContext('2d')!;
    this.font = getComputedStyle(document.body).fontFamily;
    this.layout = this.build();
    this.dots = Array.from({ length: COUNT }, (_, k) => ({
      ...blank(),
      scale: 1,
      speed: 7.5 + random(k, 3) * 7.5,
      screen: 0,
    }));
    this.recolor();
    document.addEventListener('visibilitychange', this.wake);
    // The letters made of dots need the real font, so work them out again once it is here.
    document.fonts.load(`700 100px ${this.font}`).then(() => {
      if (this.stopped) return;
      this.layout = this.build();
      this.prepare(this.layout);
      this.wake();
    });
  }

  private build() {
    return this.o.build({ text: this.o.text, font: this.font, look: this.o.look, tilt: this.tilt });
  }

  /** Works out one picture at a time, whenever the browser has nothing else to do. */
  private prepare(layout: Layout) {
    const queue = [...layout.prepare];
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 60));
    const step = () => {
      if (this.stopped || layout !== this.layout) return;
      queue.shift()?.();
      if (queue.length) idle(step);
    };
    idle(step);
  }

  /** Tells the field where the pictures are. Call it again when the window changes. */
  fit(width: number, height: number, places: Place[]) {
    // Very large screens get slightly softer dots, so painting stays fast.
    this.ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(7e6 / (width * height)));
    this.width = width;
    this.height = height;
    this.places = places;
    this.canvas.width = Math.round(width * this.ratio);
    this.canvas.height = Math.round(height * this.ratio);
    if (!this.ready) {
      this.ready = true;
      this.at = this.goal = this.o.scroll();
      if (this.o.still || this.at > 0.3) this.settle();
      else this.scatter();
    } else if (this.o.still) this.settle();
    this.wake();
  }

  recolor() {
    const css = getComputedStyle(this.canvas);
    this.colors = ['--ink', '--hot', '--onhot', '--card', '--bg', '--wire'].map((n) =>
      css.getPropertyValue(n).trim(),
    );
    this.wake();
  }

  point(to: { x: number; y: number } | null) {
    this.pointer = to;
    this.wake();
  }

  wake = () => {
    if (this.stopped || this.frame || !this.ready || document.hidden) return;
    this.last = 0;
    this.frame = requestAnimationFrame(this.tick);
  };

  stop() {
    this.stopped = true;
    cancelAnimationFrame(this.frame);
    document.removeEventListener('visibilitychange', this.wake);
  }

  private scatter() {
    const { start } = this.layout;
    const p = this.places[0];
    this.dots.forEach((d, k) => {
      const a = random(k, 1) * 6.28;
      const far = start.near + random(k, 2) * (start.far - start.near);
      d.x = p.x + (start.x + Math.cos(a) * far) * p.scale;
      d.y = p.y + (start.y + Math.sin(a) * far) * p.scale;
      d.scale = p.scale;
    });
  }

  private settle() {
    this.dots.forEach((d, k) => Object.assign(d, this.aim(k)));
  }

  private a = blank();
  private b = blank();
  private out = { ...blank(), scale: 1 };

  /** Dot k on screen i, in page pixels. */
  private on(i: number, k: number, o: Dot) {
    const p = this.places[i];
    this.layout.forms[i](k, this.time, o);
    o.x = p.x + o.x * p.scale;
    o.y = p.y + o.y * p.scale;
    return p.scale;
  }

  /** Where dot k should be right now, possibly on its way between two pictures. */
  private aim(k: number) {
    const { a, b, out } = this;
    const last = this.layout.forms.length - 1;
    const i = clamp(Math.floor(this.at), 0, last);
    const f = this.at - i;
    const from = this.on(i, k, a);
    const way = i === last ? 0 : clamp((f - LEAVE - SPREAD * random(k, 8)) / TRAVEL);
    Object.assign(out, a);
    out.scale = from;
    if (way <= 0) return out;
    const to = this.on(i + 1, k, b);
    const e = ease(way);
    for (const n of MOVING) out[n] = a[n] + (b[n] - a[n]) * e;
    out.scale = from + (to - from) * e;
    const drift = Math.sin(way * Math.PI) * this.layout.stray * out.scale;
    const angle = random(k, 9) * 6.28;
    out.x += Math.cos(angle) * drift;
    out.y += Math.sin(angle) * drift - drift * 0.34;
    out.ink = way > 0.5 ? b.ink : a.ink;
    out.lap = way > 0.5 ? b.lap : a.lap;
    return out;
  }

  private tick = (now: number) => {
    this.frame = 0;
    const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016;
    this.last = now;
    if (!this.o.still) this.time += dt;
    this.follow(dt);

    const { pointer: m, tilt } = this;
    const lean = 1 - Math.exp(-dt * 4);
    const top = this.o.top();
    tilt.x += ((m ? (m.x / this.width) * 2 - 1 : 0) - tilt.x) * lean;
    tilt.y += ((m ? ((m.y - top) / this.height) * 2 - 1 : 0) - tilt.y) * lean;

    const screen = Math.round(this.at);
    for (let k = 0; k < COUNT; k++) {
      const d = this.dots[k];
      const to = this.aim(k);
      if (m) this.push(to, m);
      const jump = this.o.still || (d.screen === screen && d.lap !== to.lap);
      const s = jump ? 1 : 1 - Math.exp(-dt * d.speed);
      for (const n of MOVING) d[n] += (to[n] - d[n]) * s;
      d.scale += (to.scale - d.scale) * s;
      d.ink = to.ink;
      d.lap = to.lap;
      d.screen = screen;
    }
    this.paint(top);
    if (!this.o.still && !document.hidden && !this.stopped) this.frame = requestAnimationFrame(this.tick);
  };

  /** Follows the scroll. When the reader stops halfway, the dots finish the nearest picture. */
  private follow(dt: number) {
    const p = this.o.scroll();
    this.quiet = Math.abs(p - this.goal) < 0.001 ? this.quiet + dt : 0;
    this.goal = p;
    if (this.o.still) this.at = Math.round(p);
    else if (this.quiet > 0.25) this.at += (Math.round(p) - this.at) * (1 - Math.exp(-dt * 7));
    else this.at += (p - this.at) * (1 - Math.exp(-dt * 24));
  }

  private push(to: Dot & { scale: number }, m: { x: number; y: number }) {
    const { radius, force, hop } = this.layout.push;
    const dx = to.x - m.x;
    const dy = to.y - m.y;
    const far = Math.hypot(dx, dy);
    if (far < 0.1 || far > radius * to.scale) return;
    const near = 1 - far / (radius * to.scale);
    if (to.person > 0.5) {
      to.ink = 0;
      to.y -= near * hop * to.scale;
      return;
    }
    to.x += (dx / far) * near * force * to.scale;
    to.y += (dy / far) * near * force * to.scale;
  }

  private paint(top: number) {
    const { g, ratio: r } = this;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.paintSheets(top);
    // Dots with the same colour are painted in one go. That is a lot faster than one by one.
    const groups = new Map<number, Live[]>();
    for (const d of this.dots) {
      const alpha = Math.round(d.alpha * 10);
      const y = d.y - top;
      if (alpha < 1 || y < -40 || y > this.height + 40) continue;
      const key = d.ink * 20 + alpha;
      const group = groups.get(key);
      if (group) group.push(d);
      else groups.set(key, [d]);
    }
    for (const [key, group] of groups) {
      g.fillStyle = this.colors[Math.floor(key / 20)];
      g.globalAlpha = (key % 20) / 10;
      g.beginPath();
      for (const d of group) {
        const z = r * d.scale;
        const w = Math.max(0.8, d.w);
        const h = Math.max(0.8, d.h);
        const round = Math.min(w, h) / 2;
        const p = d.person;
        g.setTransform(z, 0, 0, z, d.x * r, (d.y - top) * r);
        if (Math.abs(d.turn) > 0.01) g.rotate(d.turn);
        g.roundRect(-w / 2, -h / 2 + p * 5, w, h, p > 0.5 ? [round, round, 2, 2] : round);
        if (p > 0.05) {
          g.moveTo(4 * p, -p * 6.6);
          g.arc(0, -p * 6.6, 4 * p, 0, 6.3);
        }
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fill();
    }
    g.globalAlpha = 1;
  }

  /** The paper behind the dots on the first screen, with the subject lines of the emails. */
  private paintSheets(top: number) {
    const { g, tilt, time } = this;
    const { pile } = this.layout;
    const shown = clamp(1 - this.at / 0.4) * (this.o.still ? 1 : clamp(time / 1.2));
    if (shown < 0.01) return;
    const p = this.places[0];
    const z = this.ratio * p.scale;
    const [ink, hot, onhot, card, bg, wire] = this.colors;
    const base = () => g.setTransform(z, 0, 0, z, p.x * this.ratio, (p.y - top) * this.ratio);
    base();
    g.globalAlpha = shown;
    g.strokeStyle = wire;
    g.lineWidth = 1.2;
    pile.sheets.forEach((_, s) => {
      const mail = pile.mails[s];
      const w = mail ? 101 * pile.mailSize : pile.half.w;
      const h = mail ? 60 * pile.mailSize : pile.half.h;
      g.fillStyle = mail ? bg : card;
      g.beginPath();
      for (const [x, y] of [
        [-w, -h],
        [w, -h],
        [w, h],
        [-w, h],
      ]) {
        const v = project(pile, tilt, s, x, y, time);
        g.lineTo(v.x, v.y);
      }
      g.closePath();
      g.fill();
      g.stroke();
      if (!mail) return;

      // Text has to lean with the paper, so measure where the paper's own axes point.
      const lean = (x: number, y: number) => {
        const m = pile.mailSize;
        const o = project(pile, tilt, s, x * m, y * m, time);
        const u = project(pile, tilt, s, (x + 40) * m, y * m, time);
        const v = project(pile, tilt, s, x * m, (y + 40) * m, time);
        base();
        g.transform((u.x - o.x) / 40, (u.y - o.y) / 40, (v.x - o.x) / 40, (v.y - o.y) / 40, o.x, o.y);
      };
      lean(-60, -36);
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.fillStyle = ink;
      g.font = `600 15px ${this.font}`;
      g.fillText(mail.subject, 0, 1, 146);
      lean(98, -58);
      g.fillStyle = hot;
      g.beginPath();
      g.arc(0, 0, 14, 0, 7);
      g.fill();
      g.fillStyle = onhot;
      g.textAlign = 'center';
      g.font = `700 14px ${this.font}`;
      g.fillText(String(mail.unread), 0, 1);
      base();
    });
    g.globalAlpha = 1;
  }
}
