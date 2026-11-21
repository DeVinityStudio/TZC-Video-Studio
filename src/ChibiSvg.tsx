import React from 'react';
import {POSE_SPECS, SHOULDER, solveArm, type Hand} from './poses';
import type {Pose} from './types';

// Parametric chibi drawn in SVG. Every option here can be set in characters/<id>/character.json → "look".
export type Look = {
  skin?: string;
  hair?: string;
  hairStyle?: 'short' | 'spiky' | 'bob' | 'long' | 'ponytail' | 'twintails' | 'bun' | 'curly';
  eyes?: string;
  outfit?: 'tshirt' | 'hoodie' | 'polo' | 'uniform' | 'blazer' | 'dress';
  outfitColor?: string;
  glasses?: 'none' | 'round' | 'square';
  hat?: 'none' | 'cap' | 'beanie' | 'hardhat' | 'graduation';
  hatColor?: string;
  accessory?: 'none' | 'headphones' | 'bow' | 'headband';
  accessoryColor?: string;
};

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  const r = c((n >> 16) & 255), g = c((n >> 8) & 255), b = c(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};

const HairBack: React.FC<{style: string; color: string}> = ({style, color}) => {
  switch (style) {
    case 'bob':
      return <path d="M22 92 Q18 18 100 14 Q182 18 178 92 L178 150 Q164 166 148 146 L52 146 Q36 166 22 150 Z" fill={color} />;
    case 'long':
      return <path d="M22 92 Q18 18 100 14 Q182 18 178 92 L184 210 Q150 222 132 200 L68 200 Q50 222 16 210 Z" fill={color} />;
    case 'ponytail':
      return <path d="M150 40 Q205 50 196 120 Q192 168 168 190 Q182 140 160 96 Z" fill={color} />;
    case 'twintails':
      return (
        <>
          <path d="M40 60 Q-8 80 6 150 Q14 190 34 200 Q22 150 44 104 Z" fill={color} />
          <path d="M160 60 Q208 80 194 150 Q186 190 166 200 Q178 150 156 104 Z" fill={color} />
        </>
      );
    case 'bun':
      return <circle cx="100" cy="14" r="24" fill={color} />;
    case 'curly':
      return <path d="M24 100 Q4 60 30 34 Q40 6 76 12 Q100 -4 126 12 Q162 6 172 36 Q198 62 176 100 Z" fill={color} />;
    default:
      return null;
  }
};

const HairFront: React.FC<{style: string; color: string}> = ({style, color}) => {
  const shine = <path d="M44 58 Q62 30 92 32" stroke="#ffffff55" strokeWidth="5" fill="none" strokeLinecap="round" />;
  switch (style) {
    case 'spiky':
      return (
        <>
          <path d="M26 98 L20 56 L40 62 L36 26 L62 44 L70 8 L92 36 L110 4 L122 36 L146 10 L148 46 L174 30 L166 64 L182 60 L174 98 Q160 62 136 54 Q120 72 96 62 Q72 72 56 54 Q38 66 26 98Z" fill={color} />
          {shine}
        </>
      );
    case 'bob':
    case 'long':
      return (
        <>
          <path d="M28 96 Q24 20 100 18 Q176 20 172 96 Q166 70 150 62 L148 72 Q128 62 120 52 Q110 66 100 60 Q88 70 76 54 Q66 70 52 64 Q38 72 28 96Z" fill={color} />
          {shine}
        </>
      );
    case 'curly':
      return (
        <>
          <path d="M28 92 Q26 40 52 34 Q60 18 82 26 Q100 12 118 26 Q142 18 150 36 Q176 42 172 92 Q160 66 140 66 Q130 54 116 62 Q100 50 86 62 Q70 54 60 66 Q40 66 28 92Z" fill={color} />
          {shine}
        </>
      );
    default: // short, ponytail, twintails, bun
      return (
        <>
          <path d="M26 96 Q22 18 100 16 Q178 18 174 96 Q166 58 140 50 Q128 70 98 62 Q74 72 58 54 Q36 66 26 96Z" fill={color} />
          {shine}
        </>
      );
  }
};

const Outfit: React.FC<{outfit: string; color: string}> = ({outfit, color}) => {
  const body = 'M44 220 Q46 160 100 154 Q154 160 156 220 Z';
  switch (outfit) {
    case 'hoodie':
      return (
        <>
          <path d={body} fill={color} />
          <path d="M62 166 Q100 196 138 166 Q130 156 100 158 Q70 156 62 166Z" fill={shade(color, -0.12)} />
          <line x1="90" y1="176" x2="88" y2="206" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <line x1="110" y1="176" x2="112" y2="206" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <path d="M76 206 Q100 214 124 206 L124 220 L76 220Z" fill={shade(color, -0.08)} />
        </>
      );
    case 'polo':
      return (
        <>
          <path d={body} fill={color} />
          <path d="M80 158 L100 176 L92 186 Z M120 158 L100 176 L108 186 Z" fill="#fff" />
          <circle cx="100" cy="192" r="2.5" fill={shade(color, -0.3)} />
          <circle cx="100" cy="204" r="2.5" fill={shade(color, -0.3)} />
        </>
      );
    case 'uniform':
      return (
        <>
          <path d={body} fill="#F8FAFC" />
          <path d="M80 158 L100 174 L120 158" fill="none" stroke="#CBD5E1" strokeWidth="3" />
          <path d="M100 172 L92 184 L100 220 L108 184 Z" fill={color} />
        </>
      );
    case 'blazer':
      return (
        <>
          <path d={body} fill={color} />
          <path d="M84 156 L100 220 L116 156 Q100 160 84 156Z" fill="#F8FAFC" />
          <path d="M84 156 L72 182 L96 210 Z M116 156 L128 182 L104 210 Z" fill={shade(color, -0.15)} />
        </>
      );
    case 'dress':
      return (
        <>
          <path d="M40 220 Q48 162 100 154 Q152 162 160 220 Z" fill={color} />
          <path d="M78 160 Q100 178 122 160" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        </>
      );
    default: // tshirt
      return (
        <>
          <path d={body} fill={color} />
          <path d="M85 157 L100 177 L115 157" fill="#fff" opacity={0.9} />
        </>
      );
  }
};

const Hat: React.FC<{hat: string; color: string}> = ({hat, color}) => {
  switch (hat) {
    case 'cap':
      return (
        <>
          <path d="M30 70 Q30 10 100 10 Q170 10 170 70 Z" fill={color} />
          <path d="M100 62 Q160 56 196 72 Q160 80 100 74 Z" fill={shade(color, -0.15)} />
          <circle cx="100" cy="12" r="5" fill={shade(color, -0.2)} />
        </>
      );
    case 'beanie':
      return (
        <>
          <path d="M26 72 Q26 6 100 6 Q174 6 174 72 Z" fill={color} />
          <rect x="22" y="58" width="156" height="20" rx="10" fill={shade(color, -0.12)} />
          <circle cx="100" cy="6" r="12" fill={shade(color, 0.15)} />
        </>
      );
    case 'hardhat':
      return (
        <>
          <path d="M34 66 Q34 8 100 8 Q166 8 166 66 Z" fill={color === '#000000' ? '#FACC15' : color} />
          <rect x="20" y="60" width="160" height="12" rx="6" fill={shade(color, -0.15)} />
          <rect x="92" y="10" width="16" height="52" rx="6" fill={shade(color, 0.12)} />
        </>
      );
    case 'graduation':
      return (
        <>
          <path d="M44 46 Q100 64 156 46 L156 66 Q100 80 44 66 Z" fill={shade(color, -0.1)} />
          <path d="M100 8 L186 36 L100 62 L14 36 Z" fill={color} />
          <path d="M100 36 L170 44 L172 86" stroke="#FACC15" strokeWidth="3" fill="none" />
          <circle cx="172" cy="90" r="6" fill="#FACC15" />
        </>
      );
    default:
      return null;
  }
};

// ---- Arms and hands (poses). Upper arm = sleeve; forearm = skin for short sleeves.
const SHORT_SLEEVES = new Set(['tshirt', 'polo', 'dress']);
type ArmState = {s: {x: number; y: number}; elbow: {x: number; y: number}; hand: {x: number; y: number}; foreAngle: number; shape: Hand};

const armState = (which: 'front' | 'back', pose: Pose, t: number, frame: number): ArmState => {
  const from = POSE_SPECS.idle[which];
  const to = POSE_SPECS[pose][which];
  let tx = from.x + (to.x - from.x) * t;
  let ty = from.y + (to.y - from.y) * t;
  if (pose === 'wave' && which === 'front') {
    tx += Math.sin(frame / 3.2) * 8 * t;
    ty += Math.cos(frame / 3.2) * 3 * t;
  }
  const s = SHOULDER[which];
  const a = solveArm(s, tx, ty, from.bend);
  const b = solveArm(s, tx, ty, to.bend);
  const elbow = {x: a.elbow.x + (b.elbow.x - a.elbow.x) * t, y: a.elbow.y + (b.elbow.y - a.elbow.y) * t};
  const hand = b.hand;
  return {s, elbow, hand, foreAngle: Math.atan2(hand.y - elbow.y, hand.x - elbow.x), shape: t > 0.5 ? to.hand : from.hand};
};

const Sleeve: React.FC<{arm: ArmState; sleeve: string; skin: string; short: boolean}> = ({arm, sleeve, skin, short}) => {
  const {s, elbow, hand} = arm;
  const full = `M${s.x} ${s.y} L${elbow.x} ${elbow.y} L${hand.x} ${hand.y}`;
  const upper = `M${s.x} ${s.y} L${elbow.x} ${elbow.y}`;
  const fore = `M${elbow.x} ${elbow.y} L${hand.x} ${hand.y}`;
  const line = {fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
  return short ? (
    <g>
      <path d={fore} {...line} stroke={shade(skin, -0.2)} strokeWidth={15} />
      <path d={fore} {...line} stroke={skin} strokeWidth={11} />
      <path d={upper} {...line} stroke={shade(sleeve, -0.22)} strokeWidth={21} />
      <path d={upper} {...line} stroke={sleeve} strokeWidth={16} />
    </g>
  ) : (
    <g>
      <path d={full} {...line} stroke={shade(sleeve, -0.22)} strokeWidth={20} />
      <path d={full} {...line} stroke={sleeve} strokeWidth={15} />
    </g>
  );
};

const HandShape: React.FC<{arm: ArmState; skin: string}> = ({arm, skin}) => {
  const {hand, foreAngle, shape} = arm;
  const edge = shade(skin, -0.24);
  const dx = Math.cos(foreAngle), dy = Math.sin(foreAngle);
  const finger = (x2: number, y2: number) => (
    <>
      <line x1={hand.x} y1={hand.y} x2={x2} y2={y2} stroke={edge} strokeWidth={10} strokeLinecap="round" />
      <line x1={hand.x} y1={hand.y} x2={x2} y2={y2} stroke={skin} strokeWidth={6.5} strokeLinecap="round" />
    </>
  );
  return (
    <g>
      {shape === 'point' && finger(hand.x + dx * 19, hand.y + dy * 19)}
      {shape === 'thumb' && finger(hand.x + 1, hand.y - 17)}
      {shape === 'open' ? (
        <ellipse cx={hand.x} cy={hand.y} rx={12.5} ry={10.5} transform={`rotate(${(foreAngle * 180) / Math.PI} ${hand.x} ${hand.y})`} fill={skin} stroke={edge} strokeWidth={2.5} />
      ) : (
        <circle cx={hand.x} cy={hand.y} r={10.5} fill={skin} stroke={edge} strokeWidth={2.5} />
      )}
    </g>
  );
};

const Tablet: React.FC<{opacity: number}> = ({opacity}) => (
  <g opacity={opacity}>
    <rect x="58" y="176" width="84" height="54" rx="8" fill="#1F2937" />
    <rect x="64" y="182" width="72" height="42" rx="4" fill="#BFDBFE" />
    <path d="M71 192 H120 M71 202 H110 M71 212 H124" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" />
  </g>
);

export const ChibiSvg: React.FC<{
  look: Look;
  mouth: number; // 0..1
  blink: boolean;
  emotion?: string;
  flip: boolean;
  pose?: Pose;
  poseT?: number; // 0 = idle, 1 = fully in the pose (spring from the line start)
  frame?: number;
}> = ({look, mouth, blink, emotion, flip, pose = 'idle', poseT = 1, frame = 0}) => {
  const skin = look.skin ?? '#FFE3CC';
  const hair = look.hair ?? '#2B2140';
  const style = look.hairStyle ?? 'short';
  const eyes = look.eyes ?? '#2B2B3C';
  const outfitColor = look.outfitColor ?? '#3B82F6';
  const happy = emotion === 'happy' || emotion === 'excited';
  const surprised = emotion === 'surprised' || emotion === 'shocked';
  const thinking = emotion === 'thinking' || emotion === 'confused';
  const eyeRy = blink ? 1.5 : surprised ? 15 : 13;
  const hat = look.hat ?? 'none';
  const acc = look.accessory ?? 'none';
  const accColor = look.accessoryColor ?? '#F43F5E';
  const outfit = look.outfit ?? 'tshirt';
  const sleeve = outfit === 'uniform' ? '#F8FAFC' : outfit === 'dress' ? skin : outfitColor;
  const short = SHORT_SLEEVES.has(outfit);
  const front = armState('front', pose, poseT, frame);
  const back = armState('back', pose, poseT, frame);

  return (
    <svg viewBox="-10 -10 220 232" width="100%" height="100%" style={{transform: flip ? 'scaleX(-1)' : undefined, overflow: 'visible'}}>
      <HairBack style={style} color={hair} />
      <Outfit outfit={look.outfit ?? 'tshirt'} color={outfitColor} />
      <Sleeve arm={back} sleeve={sleeve} skin={skin} short={short} />
      <Sleeve arm={front} sleeve={sleeve} skin={skin} short={short} />
      <rect x="88" y="146" width="24" height="14" fill={shade(skin, -0.08)} />
      <ellipse cx="100" cy="92" rx="72" ry="68" fill={skin} />
      {acc === 'headphones' && (
        <>
          <ellipse cx="28" cy="100" rx="11" ry="20" fill={accColor} />
          <ellipse cx="172" cy="100" rx="11" ry="20" fill={accColor} />
        </>
      )}
      {/* eyes */}
      {happy && !blink && mouth < 0.1 ? (
        <>
          <path d="M60 100 Q72 86 84 100" stroke={eyes} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M116 100 Q128 86 140 100" stroke={eyes} strokeWidth="5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="72" cy="100" rx="11" ry={eyeRy} fill={eyes} />
          <ellipse cx="128" cy="100" rx="11" ry={eyeRy} fill={eyes} />
          {!blink && (
            <>
              <circle cx="76" cy="94" r="4" fill="#fff" />
              <circle cx="132" cy="94" r="4" fill="#fff" />
              <circle cx="69" cy="106" r="2" fill="#fff" opacity={0.7} />
              <circle cx="125" cy="106" r="2" fill="#fff" opacity={0.7} />
            </>
          )}
        </>
      )}
      {look.glasses === 'round' && (
        <g stroke="#1F2937" strokeWidth="3.5" fill="#ffffff22">
          <circle cx="72" cy="100" r="19" />
          <circle cx="128" cy="100" r="19" />
          <line x1="91" y1="98" x2="109" y2="98" />
        </g>
      )}
      {look.glasses === 'square' && (
        <g stroke="#1F2937" strokeWidth="3.5" fill="#ffffff22">
          <rect x="52" y="86" width="40" height="30" rx="6" />
          <rect x="108" y="86" width="40" height="30" rx="6" />
          <line x1="92" y1="98" x2="108" y2="98" />
        </g>
      )}
      <ellipse cx="54" cy="124" rx="12" ry="6" fill="#FF8FA3" opacity={0.55} />
      <ellipse cx="146" cy="124" rx="12" ry="6" fill="#FF8FA3" opacity={0.55} />
      {/* mouth */}
      {mouth > 0.08 || surprised ? (
        <g>
          <ellipse cx="100" cy="130" rx={8 + mouth * 5} ry={3 + mouth * 11} fill="#7A2335" />
          <ellipse cx="100" cy={132 + mouth * 6} rx={5 + mouth * 3} ry={1.5 + mouth * 4} fill="#FF7A8A" />
        </g>
      ) : (
        <path d={happy ? 'M86 126 Q100 142 114 126' : 'M90 128 Q100 136 110 128'} stroke="#7A2335" strokeWidth="4" fill="none" strokeLinecap="round" />
      )}
      <HairFront style={style} color={hair} />
      {acc === 'headband' && <path d="M30 72 Q100 20 170 72" stroke={accColor} strokeWidth="9" fill="none" strokeLinecap="round" />}
      {acc === 'bow' && (
        <g transform="translate(148 36) rotate(20)">
          <path d="M0 0 L-22 -14 L-22 14 Z M0 0 L22 -14 L22 14 Z" fill={accColor} />
          <circle r="6" fill={shade(accColor, -0.15)} />
        </g>
      )}
      {acc === 'headphones' && <path d="M28 84 Q28 4 100 4 Q172 4 172 84" stroke="#1F2937" strokeWidth="8" fill="none" />}
      <Hat hat={hat} color={look.hatColor ?? (hat === 'hardhat' ? '#FACC15' : hat === 'graduation' ? '#1F2937' : outfitColor)} />
      {POSE_SPECS[pose].prop === 'tablet' && <Tablet opacity={Math.min(1, poseT * 1.5)} />}
      <HandShape arm={back} skin={skin} />
      <HandShape arm={front} skin={skin} />
      {thinking && (
        <text x="170" y="30" fontSize="40" fontWeight="900" fill="#fff" stroke="#2B2B3C" strokeWidth="2" style={{transform: flip ? 'scaleX(-1)' : undefined, transformOrigin: '182px 20px'}}>
          ?
        </text>
      )}
    </svg>
  );
};
