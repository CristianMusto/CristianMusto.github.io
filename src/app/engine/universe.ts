/**
 * The universe view: the same scene seen from far away, with one button over each galaxy.
 * Travelling loads the data of the other galaxy, rebuilds the sky around it and flies in.
 * With a single galaxy none of this can be reached.
 */
import { DHOME, GALAXIES, GALAXY, HOME, RG, STR, clamp, gauss, pickT, rnd, setGalaxy } from './data';
import { snapshotCanvas } from './navigation';
import type { EngineCtx, Vec3 } from './types';

const UNIVERSE_PITCH = 0.62;
const TRAVEL_MS = 2400;
const APPROACH_MS = 1700;
/** Zooming out this much past the limit of the map opens the universe. */
const OVERZOOM = 1.6;
/** Smallest galaxy button (px). */
const MIN_BUTTON = 96;
const EDGE = 16;
const SETTLE_MS = 700;
/** Room for the name under a galaxy (px). */
const LABEL_HEIGHT = 84;
const FULL_TURN = Math.PI * 2;

type Project = (x: number, y: number, z: number) => [number, number, number, ...number[]] | null;

interface UniverseCtx extends EngineCtx {
  /** Galaxy buttons, one per galaxy. */
  uwraps: (HTMLElement | null)[];
  uscr: [number, number][];
  uniTitle?: HTMLElement | null;
  overzoom: number;
  /** When the universe opened: leftover scrolling must not close it at once. */
  uniAt: number;
  revealAt: number | null;
  heroAt: number | null;
  vel: number;
  fadeIn: unknown;
  visitedIn: Record<number, Record<number, boolean>>;
  seed(): void;
}

/** Size of the spiral drawings (px) and their number of stars. */
const SPIRAL_PX = 640;
const SPIRAL_STARS = 5200;
const spirals = new Map<string, HTMLCanvasElement>();

/** A spiral galaxy seen from above, in the colour of the galaxy. Drawn once and reused. */
function spiral(id: string, tint: string): HTMLCanvasElement {
  const done = spirals.get(id);
  if (done) return done;
  const cv = document.createElement('canvas');
  cv.width = cv.height = SPIRAL_PX;
  spirals.set(id, cv);
  const c = cv.getContext('2d');
  if (!c) return cv;
  const mid = SPIRAL_PX / 2;
  c.globalCompositeOperation = 'lighter';
  const glow = (radius: number, inner: string, outer: string) => {
    const g = c.createRadialGradient(mid, mid, 0, mid, mid, radius);
    g.addColorStop(0, inner);
    g.addColorStop(0.35, outer);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, SPIRAL_PX, SPIRAL_PX);
  };
  glow(mid, `rgba(${tint},.26)`, `rgba(${tint},.09)`);
  glow(mid * 0.32, 'rgba(255,240,215,.95)', `rgba(${tint},.42)`);
  for (let i = 0; i < SPIRAL_STARS; i++) {
    const k = Math.pow(rnd(), 0.75);
    const angle = (i % 2) * Math.PI + k * 5 + gauss() * 0.3 * (1.3 - k * 0.4);
    const radius = k * mid * 0.94;
    const size = 0.7 + Math.pow(rnd(), 5) * 2.2;
    c.globalAlpha = (0.25 + rnd() * 0.65) * (1.1 - k * 0.7);
    c.fillStyle = `rgb(${rnd() < 0.55 ? tint : pickT()})`;
    c.fillRect(mid + Math.cos(angle) * radius, mid + Math.sin(angle) * radius, size, size);
  }
  return cv;
}

/** Position of a galaxy as seen from the current one, which is always at the origin. */
export function galaxyOffset(index: number): Vec3 {
  const from = GALAXIES[GALAXY].p;
  return GALAXIES[index].p.map((v, axis) => v - from[axis]) as Vec3;
}

/** Middle of all the galaxies and the camera distance that fits them on screen. */
function universeFrame(W: number, H: number): { T: Vec3; dist: number } {
  const points = GALAXIES.map((_, i) => galaxyOffset(i));
  const T = [0, 1, 2].map(a => points.reduce((sum, p) => sum + p[a], 0) / points.length) as Vec3;
  const reach = Math.max(...points.map(p => Math.hypot(p[0] - T[0], p[1] - T[1], p[2] - T[2]))) + RG * 0.8;
  const focal = Math.min(W, H * 1.15) * 0.95;
  return { T, dist: (focal * reach) / (Math.min(W, H * 1.25) * 0.47) };
}

export const universe = {
  /** Counts zoom-out beyond the limit of the map; enough of it opens the universe. */
  overzoomBy(this: UniverseCtx, factor: number, atLimit: boolean): void {
    if (GALAXIES.length < 2 || this.state.phase !== 'map') return;
    this.overzoom = atLimit && factor > 1 ? (this.overzoom || 1) * factor : 1;
    if (this.overzoom > OVERZOOM) this.openUniverse();
  },

  openUniverse(this: UniverseCtx, instant = false): void {
    if (GALAXIES.length < 2 || this.warp || this.egg) return;
    this.overzoom = 1;
    clearTimeout(this.hvT);
    if (this.state.coach >= 0) this.coachDone();
    const { T, dist } = universeFrame(this.W || innerWidth, this.H || innerHeight);
    Object.assign(this.tgt, { T, dist, pitch: UNIVERSE_PITCH, yaw: null });
    if (instant || this.reduced) Object.assign(this.cam, { T: [...T], dist, pitch: UNIVERSE_PITCH });
    this.idle = this.uniAt = performance.now();
    this.setState(
      { phase: 'universe', sel: -1, hover: -1, psel: -1, proj: null, list: false, live: STR.universeLive },
      () => setTimeout(() => this.uniTitle?.focus({ preventScroll: true }), 80),
    );
  },

  /** Zooming in from the universe goes back into the galaxy. */
  zoomFromUniverse(this: UniverseCtx, factor: number): void {
    if (factor < 1 && performance.now() - this.uniAt > SETTLE_MS) this.closeUniverse();
  },

  /** Back to the map of the galaxy the visitor is in. */
  closeUniverse(this: UniverseCtx): void {
    if (this.state.phase !== 'universe') return;
    flyIn(this);
  },

  travelTo(this: UniverseCtx, index: number): void {
    const target = GALAXIES[index];
    if (!target || this.warp) return;
    if (index === GALAXY) {
      this.closeUniverse();
      return;
    }
    const land = () => {
      this.loadGalaxy(index);
      flyIn(this);
    };
    if (this.reduced) {
      land();
      return;
    }
    const from = this.uscr?.[index] ?? [this.W / 2, this.H / 2];
    this.setState({ phase: 'jump', live: STR.jumpingTo + target.name + '.' });
    for (const particle of this.warpP) Object.assign(particle, this.spawn(true));
    this.sfx('jump', TRAVEL_MS / 1000);
    this.warp = {
      start: performance.now(),
      dur: TRAVEL_MS,
      handoff: 0.72,
      sx: from[0],
      sy: from[1],
      end: [this.W / 2, this.H * 0.4],
      tint: target.tint,
      name: target.name,
      ly: Math.hypot(...galaxyOffset(index)) / 100,
      snap: snapshotCanvas(this.cv),
      dir: 1,
      land,
    };
  },

  /** Swaps the data and the sky. Every index in the state belongs to a galaxy, so they all reset. */
  loadGalaxy(this: UniverseCtx, index: number): void {
    if (index === GALAXY) return;
    this.visitedIn = { ...this.visitedIn, [GALAXY]: this.state.visited };
    setGalaxy(index);
    this.scr = undefined;
    this.orb = [];
    this.orb0 = null;
    this.seed();
    this.setState({
      sel: -1,
      hover: -1,
      psel: -1,
      proj: null,
      phover: -1,
      landMsg: '',
      list: false,
      here: HOME,
      visited: this.visitedIn[index] ?? { [HOME]: true },
    });
  },

  /** Draws each galaxy as a spiral lying on its disc; `mix` goes from 0 (map) to 1 (universe). */
  drawGalaxies(this: UniverseCtx, c: CanvasRenderingContext2D, P: Project, mix: number): void {
    const half = RG * 1.05;
    c.globalAlpha = mix;
    GALAXIES.forEach((g, i) => {
      const [x, y, z] = galaxyOffset(i);
      const centre = P(x, y, z);
      const right = P(x + half, y, z);
      const front = P(x, y, z + half);
      if (!centre || !right || !front) return;
      // The two axes of the disc on screen give the slant of the drawing.
      const k = SPIRAL_PX / 2;
      c.save();
      c.transform(
        (right[0] - centre[0]) / k,
        (right[1] - centre[1]) / k,
        (front[0] - centre[0]) / k,
        (front[1] - centre[1]) / k,
        centre[0],
        centre[1],
      );
      c.drawImage(spiral(g.id, g.tint), -k, -k);
      c.restore();
    });
    c.globalAlpha = 1;
  },

  /** Puts the button of each galaxy over it, kept inside the screen. */
  placeUniverse(this: UniverseCtx, P: Project): void {
    this.uscr = [];
    GALAXIES.forEach((_, i) => {
      const el = this.uwraps[i];
      const p = P(...galaxyOffset(i));
      if (p) this.uscr[i] = [p[0], p[1]];
      if (!el) return;
      el.style.visibility = p ? 'visible' : 'hidden';
      if (!p) return;
      const size = clamp(RG * 1.5 * p[2], MIN_BUTTON, Math.min(this.W, this.H) * 0.5);
      const half = Math.max(size, 200) / 2 + EDGE;
      const x = clamp(p[0], Math.min(half, this.W / 2), Math.max(this.W - half, this.W / 2));
      const y = clamp(p[1], size / 2 + 72, this.H - size / 2 - LABEL_HEIGHT);
      el.style.setProperty('--size', `${size.toFixed(1)}px`);
      el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    });
  },
};

/** Flies from far away into the current galaxy, showing labels and hero as the intro does. */
function flyIn(ctx: UniverseCtx): void {
  const now = performance.now();
  const wasInside = ctx.state.phase === 'universe';
  ctx.vel = 0;
  Object.assign(ctx.tgt, { T: [0, 0, 0], yaw: null, pitch: 0.52, dist: DHOME });
  if (ctx.reduced) {
    Object.assign(ctx.cam, { T: [0, 0, 0], yaw: 0.7, pitch: 0.52, dist: DHOME });
  } else {
    const yaw = wasInside ? ctx.cam.yaw : 0.7 - 1.35;
    if (!wasInside) ctx.cam.T = [0, 0, 0];
    ctx.approach = {
      start: now,
      dur: APPROACH_MS,
      d0: ctx.cam.dist,
      d1: DHOME,
      y0: yaw,
      y1: 0.7 + Math.round((yaw - 0.7) / FULL_TURN) * FULL_TURN,
      p0: wasInside ? ctx.cam.pitch : 0.95,
      p1: 0.52,
    };
    ctx.revealAt = now + APPROACH_MS * 0.72;
    ctx.heroAt = now + APPROACH_MS * 0.8;
    if (!wasInside) ctx.fadeIn = { start: now, dur: 600, a0: 0.45 };
  }
  ctx.setState({ phase: 'map', sel: -1, hover: -1, live: STR.arrivedAt + GALAXIES[GALAXY].name + '.' });
}
