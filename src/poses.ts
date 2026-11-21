import type {Pose, TimelineLine, TimelineScene} from './types';

export const POSES: Pose[] = ['idle', 'point', 'thumbs-up', 'think', 'explain', 'wave', 'hold'];

const LIST_VISUALS = new Set(['steps', 'flow', 'pros-cons', 'ranking', 'chips', 'comparison', 'checklist', 'timeline', 'bar-chart']);

// Pose for a line when the script has no "pose": simple rules a viewer would expect.
export const autoPose = (line: TimelineLine, scene: TimelineScene, firstLine: boolean): Pose => {
  if (line.pose) return line.pose;
  const text = line.text.replace(/\*/g, '').trim();
  const v = scene.visual as any;
  if (line.highlight || line.click || (['screenshot', 'video'].includes(v.type) && v.highlight)) return 'point';
  if (/^(tama|ayan|ayos|galing|perfect|yes|oo|tumpak|nice|sige|game|correct)\b/i.test(text)) return 'thumbs-up';
  if (firstLine && /^(hi|hello|uy|hey|kumusta|magandang|welcome)\b/i.test(text)) return 'wave';
  if (text.endsWith('?') || line.emotion === 'thinking' || line.emotion === 'confused') return 'think';
  if (LIST_VISUALS.has(v.type)) return 'explain';
  if ((line.words?.length ?? text.split(/\s+/).length) > 14) return 'explain';
  return 'idle';
};

// ---- SVG chibi arms (characters/<id>/character.json "look"). Coordinates are the ChibiSvg viewBox, for a
// character that faces right (left side of the screen); the right-side character is mirrored.
export type Hand = 'fist' | 'open' | 'point' | 'thumb';
export type ArmTarget = {x: number; y: number; hand: Hand; bend: 1 | -1};
export type PoseSpec = {front: ArmTarget; back: ArmTarget; prop?: 'tablet'};

export const SHOULDER = {front: {x: 144, y: 172}, back: {x: 56, y: 172}};
export const ARM = {upper: 38, fore: 36};

// bend: which way the elbow bulges (chosen so elbows point outward/down, like a real arm)
const IDLE: PoseSpec = {front: {x: 158, y: 238, hand: 'fist', bend: -1}, back: {x: 42, y: 238, hand: 'fist', bend: 1}};
export const POSE_SPECS: Record<Pose, PoseSpec> = {
  idle: IDLE,
  point: {front: {x: 212, y: 112, hand: 'point', bend: 1}, back: IDLE.back},
  'thumbs-up': {front: {x: 182, y: 150, hand: 'thumb', bend: 1}, back: IDLE.back},
  think: {front: {x: 118, y: 166, hand: 'fist', bend: -1}, back: {x: 84, y: 214, hand: 'fist', bend: 1}},
  explain: {front: {x: 200, y: 192, hand: 'open', bend: 1}, back: {x: 0, y: 192, hand: 'open', bend: -1}},
  wave: {front: {x: 196, y: 84, hand: 'open', bend: 1}, back: IDLE.back},
  hold: {front: {x: 132, y: 206, hand: 'fist', bend: -1}, back: {x: 68, y: 206, hand: 'fist', bend: 1}, prop: 'tablet'},
};

// Two-link inverse kinematics: shoulder → elbow → hand reaching for (tx, ty).
export const solveArm = (s: {x: number; y: number}, tx: number, ty: number, bend: number) => {
  const {upper: a, fore: b} = ARM;
  const dx = tx - s.x, dy = ty - s.y;
  const d = Math.max(Math.abs(a - b) + 1, Math.min(a + b - 0.5, Math.hypot(dx, dy)));
  const base = Math.atan2(dy, dx);
  const cos = (a * a + d * d - b * b) / (2 * a * d);
  const off = Math.acos(Math.max(-1, Math.min(1, cos)));
  const ang = base + bend * off;
  const elbow = {x: s.x + a * Math.cos(ang), y: s.y + a * Math.sin(ang)};
  const hand = {x: s.x + d * Math.cos(base), y: s.y + d * Math.sin(base)};
  return {elbow, hand, foreAngle: Math.atan2(hand.y - elbow.y, hand.x - elbow.x)};
};
