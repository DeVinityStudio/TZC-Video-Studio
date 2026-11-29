// Camera planner for screenshot / video / image scenes.
// One pure function (planScene) decides framing, scroll → zoom moves, cursor path, click moments and SFX cues,
// so the picture (ScreenshotView) and the sound effects (ChibiVideo) always agree.
import {Easing} from 'remotion';
import type {FrameType, Highlight, TimelineScene} from './types';

export const CHROME = {browser: 42, window: 34, none: 0} as const;
const CAPTION_H = 56;

export type Geometry = {
  frame: FrameType;
  chromeH: number;
  vw: number; // viewport (visible media area) size in px
  vh: number;
  iw: number; // media size in px at camera zoom 1
  ih: number;
};
export type Cam = {z: number; cx: number; cy: number}; // zoom + viewport centre in media fractions (0–1)
export type Pt = {img: [number, number]} | {screen: [number, number]};

type Segment = {start: number; end: number; from: Cam; to: Cam};
export type BoxPlan = {hl: Highlight; start: number; arrive: number; end: number};
export type CursorMove = {start: number; arrive: number; from: Pt; to: Pt};
export type Sfx = {kind: 'click' | 'scroll' | 'whoosh' | 'ping' | 'chime' | 'thunder' | 'pop' | 'paper'; at: number; dur: number};

export type ScenePlan = {
  g: Geometry;
  segments: Segment[];
  boxes: BoxPlan[];
  cursor: CursorMove[];
  clicks: number[]; // local frames
  sfx: Sfx[]; // local frames
};

const ease = Easing.inOut(Easing.cubic);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const sameHl = (a?: Highlight, b?: Highlight) => !!a && !!b && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

export const frameTypeFor = (v: any): FrameType => v.frame ?? (v.url ? 'browser' : v.type === 'image' ? 'none' : 'window');

// Smart framing: fill the panel instead of shrinking tall or odd-sized media into a tiny box.
// The media may be bigger than the viewport; the camera then shows only the part that matters.
export const geometryFor = (v: any, w: number, h: number): Geometry => {
  const frame = frameTypeFor(v);
  const chromeH = CHROME[frame];
  const size = v.size ?? {w: 1600, h: 1000};
  const availW = w;
  const availH = h - chromeH - (v.caption ? CAPTION_H : 0);
  const contain = Math.min(availW / size.w, availH / size.h);
  let s = contain;
  const fit = v.fit ?? (v.type === 'image' ? 'contain' : 'smart');
  if (fit === 'smart') {
    const cover = Math.max(availW / size.w, availH / size.h);
    const halfVisible = Math.min(availW / (size.w * 0.5), availH / (size.h * 0.5)); // always show ≥ half of each side
    const upscaleCap = Math.max(contain, 1.5); // avoid blurry over-enlargement
    s = Math.max(contain, Math.min(cover, halfVisible, upscaleCap));
  }
  const iw = Math.round(size.w * s);
  const ih = Math.round(size.h * s);
  return {frame, chromeH, vw: Math.min(availW, iw), vh: Math.min(availH, ih), iw, ih};
};

// Where the media sits for a camera: translate (tx,ty) + scale z, clamped so the viewport is always filled.
export const project = (g: Geometry, cam: Cam) => {
  const Dw = g.iw * cam.z;
  const Dh = g.ih * cam.z;
  const axis = (D: number, v: number, c: number) => (D <= v ? (v - D) / 2 : clamp(v / 2 - c * D, v - D, 0));
  return {tx: axis(Dw, g.vw, cam.cx), ty: axis(Dh, g.vh, cam.cy), z: cam.z, Dw, Dh};
};

// Replace the requested centre with the centre the clamp actually allows (keeps pans evenly paced).
const normalize = (g: Geometry, cam: Cam): Cam => {
  const p = project(g, cam);
  return {z: cam.z, cx: (g.vw / 2 - p.tx) / p.Dw, cy: (g.vh / 2 - p.ty) / p.Dh};
};

const targetCam = (g: Geometry, hl: Highlight, maxZoom: number): Cam => {
  const z = Math.max(1, Math.min(maxZoom, (0.86 * g.vw) / (hl.w * g.iw), (0.8 * g.vh) / (hl.h * g.ih)));
  return normalize(g, {z, cx: hl.x + hl.w / 2, cy: hl.y + hl.h / 2});
};

const visibleIn = (g: Geometry, cam: Cam, hl: Highlight, margin = 24) => {
  const p = project(g, cam);
  const x0 = p.tx + hl.x * p.Dw;
  const y0 = p.ty + hl.y * p.Dh;
  return x0 >= margin && y0 >= margin && x0 + hl.w * p.Dw <= g.vw - margin && y0 + hl.h * p.Dh <= g.vh - margin;
};

export const planScene = (scene: TimelineScene, w: number, h: number): ScenePlan => {
  const v = scene.visual as any;
  const g = geometryFor(v, w, h);
  const plan: ScenePlan = {g, segments: [], boxes: [], cursor: [], clicks: [], sfx: []};
  if (!['screenshot', 'video', 'image'].includes(v.type)) return plan;

  const maxZoom = v.zoom ?? 1;
  let cur = normalize(g, {z: 1, cx: 0.5, cy: 0}); // start at the top (like opening a page)
  let curPt: Pt = {screen: [g.vw * 0.62, g.vh * 0.86]};
  let prevHl: Highlight | undefined;
  let firstMove = true;
  const lines = v.type === 'image' ? [] : scene.lines;

  lines.forEach((l) => {
    const hl = l.highlight ?? v.highlight;
    const ls = l.startFrame - scene.startFrame;
    const lineEnd = ls + l.durationInFrames;
    const budget = Math.max(24, l.durationInFrames * 0.7);
    const t0 = firstMove ? Math.max(ls, 12) : ls + 3;

    if (!hl) {
      // no highlight: hide the box and ease back out to an overview of the same area
      if (cur.z > 1.05) {
        const to = normalize(g, {z: 1, cx: cur.cx, cy: cur.cy});
        plan.segments.push({start: t0, end: t0 + 20, from: cur, to});
        cur = to;
      }
      prevHl = undefined;
      return;
    }
    if (sameHl(hl, prevHl)) {
      const last = plan.boxes[plan.boxes.length - 1];
      if (last) last.end = lineEnd;
      if ((l as any).click) {
        plan.clicks.push(ls + 6);
        plan.sfx.push({kind: 'click', at: ls + 6, dur: 8});
      }
      return;
    }

    const target = targetCam(g, hl, maxZoom);
    let t = t0;
    let arrive: number;
    if (visibleIn(g, cur, hl)) {
      // already on screen: one smooth move (pan + zoom together)
      const d = Math.min(22, budget);
      plan.segments.push({start: t, end: t + d, from: cur, to: target});
      arrive = t + d;
      t = arrive;
    } else {
      // off screen: zoom out → scroll to it → zoom in
      const atOne = (c: Cam) => normalize(g, {z: 1, cx: c.cx, cy: c.cy});
      const a = atOne(cur);
      const b = atOne(target);
      const pa = project(g, a);
      const pb = project(g, b);
      const dist = Math.hypot(pa.tx - pb.tx, pa.ty - pb.ty);
      let dOut = cur.z > 1.05 ? 14 : 0;
      let dPan = clamp(16 + dist * 0.045, 16, 54);
      let dIn = target.z > 1.05 ? 20 : 0;
      const k = Math.min(1, budget / (dOut + dPan + dIn));
      dOut = Math.round(dOut * k);
      dPan = Math.round(dPan * k);
      dIn = Math.round(dIn * k);
      if (dOut) plan.segments.push({start: t, end: t + dOut, from: cur, to: a});
      t += dOut;
      plan.segments.push({start: t, end: t + dPan, from: a, to: b});
      if (dist > 60) plan.sfx.push({kind: 'scroll', at: t, dur: dPan});
      t += dPan;
      arrive = t;
      if (dIn) plan.segments.push({start: t, end: t + dIn, from: b, to: target});
      t += dIn;
    }
    const prevBox = plan.boxes[plan.boxes.length - 1];
    if (prevBox && prevBox.end > t0) prevBox.end = t0;
    plan.boxes.push({hl, start: t0, arrive, end: lineEnd});
    const hlPt: Pt = {img: hl.cursor ?? [hl.x + hl.w / 2, hl.y + hl.h / 2]};
    plan.cursor.push({start: t0, arrive: Math.max(t0 + 1, arrive), from: curPt, to: hlPt});
    curPt = hlPt;
    if ((l as any).click) {
      const c = t + 2;
      plan.clicks.push(c);
      plan.sfx.push({kind: 'click', at: c, dur: 8});
    }
    cur = target;
    prevHl = hl;
    firstMove = false;
  });
  // a box stays until its scene ends unless a later move replaced it
  return plan;
};

const mixCam = (a: Cam, b: Cam, p: number): Cam => ({z: a.z + (b.z - a.z) * p, cx: a.cx + (b.cx - a.cx) * p, cy: a.cy + (b.cy - a.cy) * p});

export const camAt = (plan: ScenePlan, f: number): Cam => {
  let cam: Cam | null = null;
  for (const s of plan.segments) {
    if (f < s.start) break;
    cam = f >= s.end ? s.to : mixCam(s.from, s.to, ease((f - s.start) / Math.max(1, s.end - s.start)));
  }
  return cam ?? normalize(plan.g, {z: 1, cx: 0.5, cy: 0});
};

export const toScreen = (plan: ScenePlan, pt: Pt, cam: Cam): [number, number] => {
  if ('screen' in pt) return pt.screen;
  const p = project(plan.g, cam);
  return [p.tx + pt.img[0] * p.Dw, p.ty + pt.img[1] * p.Dh];
};

export const cursorAt = (plan: ScenePlan, f: number, cam: Cam): [number, number] | null => {
  let pos: [number, number] | null = null;
  for (const m of plan.cursor) {
    if (f < m.start) break;
    const p = ease(clamp((f - m.start) / (m.arrive - m.start), 0, 1));
    const a = toScreen(plan, m.from, cam);
    const b = toScreen(plan, m.to, cam);
    pos = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  }
  return pos;
};

// The highlight box to draw at frame f (fades out when a new move starts, fades in on arrival).
export const boxAt = (plan: ScenePlan, f: number): {hl: Highlight; opacity: number} | null => {
  for (let i = plan.boxes.length - 1; i >= 0; i--) {
    const b = plan.boxes[i];
    if (f < b.start) continue;
    if (f >= b.end) return null;
    if (f < b.arrive) {
      const prev = plan.boxes[i - 1];
      if (prev && prev.end >= b.start && f < b.start + 6) return {hl: prev.hl, opacity: 1 - (f - b.start) / 6};
      return null;
    }
    return {hl: b.hl, opacity: ease(clamp((f - b.arrive) / 10, 0, 1))};
  }
  return null;
};
