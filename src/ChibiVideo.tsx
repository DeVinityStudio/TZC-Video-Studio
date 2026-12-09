import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {AudioDrivenChibi, Chibi, syntheticMouth} from './Chibi';
import {planScene, type Sfx} from './camera';
import {CaptionLayer} from './Captions';
import {Header, NextCard} from './Header';
import {getLayout, getStage, rectStyle} from './layout';
import {LightningLayer, SignalIcon, WeatherLayer, lightningFrames} from './Weather';
import {DesktopWindowView, KineticView, PaperChatView, PhoneView, StoryLabel, paperChatFrames, phoneNotifyFrame, shotFrames, syncStateFrames} from './visuals/StoryViews';
import {autoPose} from './poses';
import {ThemeContext, resolveTheme, useTheme} from './theme';
import type {CastSlots, CharacterInfo, Theme, TimelineLine, TimelineScene, VideoProps, Visual} from './types';
import {STYLE2_TYPES, Style2View} from './visuals/Style2Views';
import {CodeView} from './visuals/CodeView';
import {ScreenshotView} from './visuals/ScreenshotView';
import {FlowView, StepsView} from './visuals/StepsView';
import {TitleView} from './visuals/TitleView';
import {CtaView, LogoIntroView, ProductView} from './visuals/AdViews';
import {TutorialView} from './visuals/TutorialViews';
import {PhoneDemoVideo} from './visuals/PhoneDemoVideo';
import {PhoneSideVideo} from './visuals/PhoneSideVideo';

const Background: React.FC<{theme: Theme}> = ({theme}) => {
  const frame = useCurrentFrame();
  if (theme.mode === 'light') {
    // Style 2.0 signature: light background, soft blurred purple/yellow glows, faint moving dot pattern
    return (
      <AbsoluteFill style={{background: theme.background}}>
        <AbsoluteFill style={{background: `radial-gradient(circle at 12% 8%, ${theme.primary}22, transparent 38%), radial-gradient(circle at 92% 28%, ${theme.accent}40, transparent 34%), radial-gradient(circle at 18% 92%, ${theme.accent}33, transparent 36%), radial-gradient(circle at 88% 96%, ${theme.primary}1A, transparent 40%)`}} />
        <AbsoluteFill style={{backgroundImage: `radial-gradient(${theme.primary}1C 2.2px, transparent 2.2px)`, backgroundSize: '46px 46px', backgroundPosition: `${frame * 0.35}px ${frame * 0.35}px`}} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 20% 10%, ${theme.accent}33, transparent 45%), radial-gradient(circle at 85% 90%, #ffffff18, transparent 40%), ${theme.background}`}}>
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(#ffffff22 2px, transparent 2px)', backgroundSize: '44px 44px', backgroundPosition: `${frame * 0.4}px ${frame * 0.4}px`}} />
    </AbsoluteFill>
  );
};

// Background image (SVG/PNG/JPG) behind scenes: fills the frame, slow zoom, darkened for readable captions.
const BG_FADE = 12;
const BackgroundImage: React.FC<{src: string; dim: number; duration: number; fadeIn: boolean}> = ({src, dim, duration, fadeIn}) => {
  const frame = useCurrentFrame();
  const opacity = Math.min(fadeIn ? interpolate(frame, [0, BG_FADE], [0, 1], {extrapolateRight: 'clamp'}) : 1, interpolate(frame, [duration - BG_FADE, duration], [1, 0], {extrapolateLeft: 'clamp'}));
  const zoom = interpolate(frame, [0, duration], [1, 1.06]);
  return (
    <AbsoluteFill style={{opacity}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,${dim * 0.6}) 0%, rgba(0,0,0,${dim}) 55%, rgba(0,0,0,${Math.min(0.85, dim + 0.25)}) 100%)`}} />
    </AbsoluteFill>
  );
};

// Group consecutive scenes that share a background so it doesn't flicker between them; overlap for crossfades.
const backgroundSegments = (t: NonNullable<VideoProps['timeline']>) => {
  const segs: {src: string; dim: number; from: number; to: number}[] = [];
  for (const s of t.scenes) {
    // a story scene's own picture is its full-frame background
    const story = s.visual.type === 'story' ? (s.visual as {src: string}).src : null;
    const src = story ?? (s.background === 'none' ? null : s.background ?? t.background ?? null);
    const dim = s.backgroundDim ?? (story ? 0.12 : t.backgroundDim ?? 0.35);
    const last = segs[segs.length - 1];
    if (src && last && last.src === src && last.dim === dim && last.to === s.startFrame) last.to = s.startFrame + s.durationInFrames;
    else if (src) segs.push({src, dim, from: s.startFrame, to: s.startFrame + s.durationInFrames});
  }
  return segs;
};

const SceneVisual: React.FC<{scene: TimelineScene; w: number; h: number}> = ({scene, w, h}) => {
  const theme = useTheme();
  const accent = theme.accent;
  const frame = useCurrentFrame(); // local to the scene's Sequence
  const {fps} = useVideoConfig();
  const v = scene.visual as Visual & Record<string, any>;
  const enter = spring({frame, fps, config: {damping: 16}});
  const exit = interpolate(frame, [scene.durationInFrames - 8, scene.durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // reveal timing for steps/flow: each line reveals the next item (or line.step)
  const abs = frame + scene.startFrame;
  const revealAt: number[] = [];
  let activeStep = -1;
  scene.lines.forEach((l, i) => {
    const idx = l.step ?? i;
    if (revealAt[idx] === undefined) revealAt[idx] = l.startFrame - scene.startFrame;
    if (abs >= l.startFrame) activeStep = idx;
  });

  let content: React.ReactNode = null;
  if ((STYLE2_TYPES as readonly string[]).includes(v.type)) content = <Style2View scene={scene} w={w} h={h} />;
  else switch (v.type) {
    case 'editor':
    case 'chat':
    case 'agent-panel':
    case 'file-tree':
      content = <TutorialView scene={scene} w={w} h={h} accent={accent} />;
      break;
    case 'title':
      content = <TitleView title={v.title} subtitle={v.subtitle} emoji={v.emoji} w={w} h={h} accent={accent} />;
      break;
    case 'screenshot':
    case 'video':
    case 'image':
      content = <ScreenshotView scene={scene} w={w} h={h} accent={accent} />;
      break;
    case 'code':
      content = <CodeView code={v.code} filename={v.filename} highlightLines={v.highlightLines} w={w} h={h} durationInFrames={scene.durationInFrames} accent={accent} />;
      break;
    case 'steps':
      content = <StepsView title={v.title} steps={v.steps} revealAt={v.steps.map((_: string, i: number) => revealAt[i] ?? 0)} activeStep={activeStep} w={w} h={h} accent={accent} />;
      break;
    case 'flow':
      content = <FlowView title={v.title} nodes={v.nodes} revealAt={v.nodes.map((_: string, i: number) => revealAt[i] ?? 0)} activeStep={activeStep} w={w} h={h} accent={accent} />;
      break;
    case 'product':
      content = <ProductView image={v.image} name={v.name} price={v.price} oldPrice={v.oldPrice} tagline={v.tagline} badges={v.badges} w={w} h={h} accent={accent} />;
      break;
    case 'cta':
      content = <CtaView headline={v.headline} sub={v.sub} contacts={v.contacts} button={v.button} w={w} h={h} accent={accent} />;
      break;
    case 'logo-intro':
      content = <LogoIntroView logo={v.logo} name={v.name} tagline={v.tagline} w={w} h={h} accent={accent} />;
      break;
    case 'phone':
      content = <PhoneView scene={scene} v={v as any} w={w} h={h} />;
      break;
    case 'desktop-window':
      content = <DesktopWindowView scene={scene} v={v as any} w={w} h={h} />;
      break;
    case 'paper-chat':
      content = <PaperChatView scene={scene} v={v as any} w={w} h={h} />;
      break;
    case 'kinetic':
      content = <KineticView scene={scene} v={v as any} w={w} h={h} />;
      break;
    default:
      content = null;
  }
  return <div style={{width: w, height: h, opacity: enter * exit, transform: `translateY(${(1 - enter) * 40}px) scale(${0.96 + enter * 0.04})`}}>{content}</div>;
};

// Sound-effect files (made by scripts/make_sfx.mjs) and their mix level under the voice.
const SFX: Record<Sfx['kind'], {file: string; vol: number; len: number}> = {
  click: {file: 'assets/sfx/click.wav', vol: 0.8, len: 5},
  scroll: {file: 'assets/sfx/scroll.wav', vol: 0.3, len: 23},
  whoosh: {file: 'assets/sfx/whoosh.wav', vol: 0.22, len: 19},
  ping: {file: 'assets/sfx/ping.wav', vol: 0.55, len: 40},
  chime: {file: 'assets/sfx/chime.wav', vol: 0.45, len: 45},
  thunder: {file: 'assets/sfx/thunder.wav', vol: 0.6, len: 120},
  pop: {file: 'assets/sfx/pop.wav', vol: 0.35, len: 8},
  paper: {file: 'assets/sfx/paper.wav', vol: 0.4, len: 14},
};

const sfxCues = (scenes: TimelineScene[], w: number, h: number, fps: number): Sfx[] => {
  const cues: Sfx[] = [];
  scenes.forEach((s, i) => {
    if (i > 0) cues.push({kind: 'whoosh', at: Math.max(0, s.startFrame - 4), dur: 16});
    for (const c of planScene(s, w, h).sfx) cues.push({...c, at: s.startFrame + c.at});
    // story components: thunder after lightning, ping on a push, pop/chime on sync, paper + chat pops
    const at = (f: number, kind: Sfx['kind']) => cues.push({kind, at: s.startFrame + Math.max(0, f), dur: SFX[kind].len});
    for (const f of lightningFrames(s)) at(f + 4, 'thunder');
    if (s.visual.type === 'phone') {
      const f = phoneNotifyFrame(s, fps);
      if (f !== null) at(f, 'ping');
      const tap = (s.visual as any).tap;
      if (tap) at(typeof tap.at === 'number' ? tap.at : 18, 'click');
    }
    if (s.visual.type === 'desktop-window') {
      const states = (s.visual as any).states ?? [];
      syncStateFrames(s, fps).forEach((f, k) => k > 0 && at(f, states[k]?.tone === 'success' ? 'chime' : 'pop'));
      const shots = (s.visual as any).shots ?? [];
      shotFrames(s, fps).forEach((f, k) => k > 0 && at(f, shots[k]?.tone === 'success' ? 'chime' : 'pop'));
    }
    if (s.visual.type === 'paper-chat') {
      paperChatFrames(s, fps).forEach((f) => at(f, 'pop'));
      const n = (s.visual as any).papers ?? 7;
      const span = Math.max(30, s.durationInFrames - 40);
      for (let k = 0; k < n; k++) at(Math.round(6 + (k * span * 0.8) / n) + 4, 'paper');
    }
  });
  return cues;
};

// ---------------- cast (story mode) ----------------
// Each scene may say who is on screen: "cast": {"left": "bok", "right": "nok"}. A scene without "cast"
// keeps the one before. Characters walk in/out when the cast, the layout (story vs panel) or the story
// place changes. Scripts without any "cast" keep the old behaviour (every speaker always on screen).
type Slot = 'left' | 'right';
const sceneKey = (s: TimelineScene) => (s.visual.type === 'story' ? `story:${(s.visual as {src: string}).src}` : 'panel');
const castPlan = (scenes: TimelineScene[]) => {
  let prev: CastSlots = {};
  return scenes.map((s) => {
    prev = s.cast ?? prev;
    return prev;
  });
};

// Walking: a step bounce and a small sway while moving.
const walk = (p: number, frame: number) => ({
  bob: p > 0.02 && p < 0.98 ? -Math.abs(Math.sin(frame / 3.2)) * 16 : 0,
  sway: p > 0.02 && p < 0.98 ? Math.sin(frame / 3.2) * 3 : 0,
});

// Lower-third name tag the first time a character appears.
const NameTag: React.FC<{name: string; tag?: string; color: string; at: number; slot: Slot; size: number}> = ({name, tag, color, at, slot, size}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const d = frame - at;
  if (d < 0 || d > fps * 4.2) return null;
  const s = spring({frame: d, fps, config: {damping: 16}});
  const out = interpolate(d, [fps * 3.6, fps * 4.2], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', bottom: size * 0.1, [slot === 'left' ? 'left' : 'right']: size * 0.64, opacity: Math.min(s, out), translate: `0px ${(1 - s) * 20}px`, zIndex: 2}}>
      <div style={{display: 'inline-flex', flexDirection: 'column', background: 'rgba(15,23,20,.86)', borderLeft: `6px solid ${color}`, borderRadius: 10, padding: `${size * 0.016}px ${size * 0.035}px`, fontFamily: 'Inter, Arial, sans-serif', boxShadow: '0 8px 20px rgba(0,0,0,.3)'}}>
        <span style={{color: '#FFFFFF', fontWeight: 900, fontSize: size * 0.07, whiteSpace: 'nowrap'}}>{name}</span>
        {tag && <span style={{color: '#E5E7EB', fontWeight: 600, fontSize: size * 0.045, whiteSpace: 'nowrap'}}>{tag}</span>}
      </div>
    </div>
  );
};

// Music under the voices: fades in/out, and ducks while someone is talking.
const musicVolume = (f: number, base: number, lines: TimelineLine[], total: number) => {
  const fade = Math.min(interpolate(f, [0, 45], [0, 1], {extrapolateRight: 'clamp'}), interpolate(f, [total - 60, total], [1, 0], {extrapolateLeft: 'clamp'}));
  let duck = 1;
  for (const l of lines) {
    const a = l.startFrame - 8;
    const b = l.startFrame + l.durationInFrames + 8;
    if (f < a || f > b) continue;
    duck = Math.min(duck, interpolate(Math.min(f - a, b - f), [0, 8], [1, 0.45], {extrapolateRight: 'clamp'}));
  }
  return Math.max(0, base * fade * duck);
};

// Looped rain under scenes with "ambience" (storm = louder), faded at the edges.
const ambienceSegments = (scenes: TimelineScene[]) => {
  const segs: {kind: 'rain' | 'storm'; from: number; to: number}[] = [];
  for (const s of scenes) {
    const kind = s.ambience && s.ambience !== 'none' ? s.ambience : null;
    const last = segs[segs.length - 1];
    if (kind && last && last.kind === kind && last.to === s.startFrame) last.to = s.startFrame + s.durationInFrames;
    else if (kind) segs.push({kind, from: s.startFrame, to: s.startFrame + s.durationInFrames});
  }
  return segs;
};

export const ChibiVideo: React.FC<VideoProps> = ({timeline}) => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames, fps} = useVideoConfig();
  if (!timeline) return null;
  const t = timeline;
  if (t.scenes.length && t.scenes.every(s => s.visual.type === 'phone' && s.visual.layout === 'demo')) {
    return <PhoneDemoVideo timeline={t} />;
  }
  if (t.scenes.length && t.scenes.every(s => s.visual.type === 'phone' && s.visual.layout === 'side')) {
    return <PhoneSideVideo timeline={t} />;
  }
  const theme = resolveTheme(t.theme);
  const mode = t.mode ?? 'dialogue';
  const L = getLayout(t.format, width, height, mode);
  const vertical = t.format === 'vertical';
  const allLines = t.scenes.flatMap((s) => s.lines);
  const sceneOf = new Map(t.scenes.flatMap((s) => s.lines.map((l) => [l, s] as const)));
  const active = allLines.find((l) => frame >= l.startFrame && frame < l.startFrame + l.durationInFrames);
  // keep last speaker's caption visible during short gaps
  const lastLine = [...allLines].reverse().find((l) => frame >= l.startFrame);
  const captionLine = active ?? (lastLine && frame - (lastLine.startFrame + lastLine.durationInFrames) < 12 ? lastLine : undefined);
  const captionStyle = t.captions?.style ?? 'chunk';
  // a scene with a (dimmed) background image needs light text, whatever the theme
  const darkTheme: Theme = {...theme, mode: 'dark', text: '#FFFFFF', muted: '#E5E7EB', surface: 'rgba(255,255,255,.12)'};
  const narratorId = mode === 'narrator' ? t.narrator ?? allLines[0]?.who : undefined;
  const shown = Object.entries(t.characters).filter(([id]) => !narratorId || id === narratorId);
  const stage = getStage(t.format, width, height);
  const useCast = !narratorId && t.scenes.some((s) => s.cast);
  const casts = castPlan(t.scenes);
  const si = Math.max(0, t.scenes.findIndex((s) => frame >= s.startFrame && frame < s.startFrame + s.durationInFrames));
  const curScene = t.scenes[si];
  const captionRect = useCast && curScene?.visual.type === 'story' ? stage.caption : L.caption;
  const slotOf = (who: string): Slot | undefined => {
    const c = casts[si] ?? {};
    return c.left === who ? 'left' : c.right === who ? 'right' : undefined;
  };

  // pose of the speaker: from the script ("pose") or picked automatically; eases in at the line start
  const poseFor = (id: string) => {
    if (!active || active.who !== id) return {pose: 'idle' as const, poseT: 1};
    const scene = sceneOf.get(active)!;
    const pose = autoPose(active, scene, active === allLines[0]);
    const into = spring({frame: frame - active.startFrame, fps, config: {damping: 14, mass: 0.6}});
    const end = active.startFrame + active.durationInFrames;
    const out = interpolate(frame, [end - 6, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return {pose, poseT: Math.min(into, out)};
  };

  const captionAlign = (who: string): 'left' | 'right' | 'center' => {
    if (mode === 'narrator') return 'left';
    if (useCast) return slotOf(who) ?? (t.characters[who]?.side === 'right' ? 'right' : 'left');
    return t.characters[who]?.side === 'right' ? 'right' : 'left';
  };

  // one character in one slot at this frame (entering, leaving, or standing)
  const renderChibi = (id: string, c: CharacterInfo, r: {x: number; y: number; w: number; h: number}, slot: Slot, dx: number, p: number, key: string, tagAt?: number) => {
    const speaking = active?.who === id;
    const lineFrame = active ? frame - active.startFrame : 0;
    const ch = {...c, side: slot};
    const {pose, poseT} = poseFor(id);
    const {bob, sway} = walk(p, frame);
    return (
      <div key={key} style={{...rectStyle(r), translate: `${dx}px ${bob}px`, rotate: `${sway}deg`}}>
        {speaking && t.lipsync === 'audio' ? (
          <AudioDrivenChibi character={ch} audio={active!.audio} lineFrame={lineFrame} emotion={active!.emotion} pose={pose} poseT={poseT} />
        ) : (
          <Chibi character={ch} speaking={speaking} mouth={speaking ? syntheticMouth(lineFrame) : 0} emotion={speaking ? active!.emotion : undefined} pose={pose} poseT={poseT} />
        )}
        {tagAt !== undefined && <NameTag name={c.name} tag={t.tags?.[id]} color={c.color} at={tagAt} slot={slot} size={r.w} />}
      </div>
    );
  };

  const castChibis = () => {
    if (!curScene) return null;
    const out: React.ReactNode[] = [];
    const local = frame - curScene.startFrame;
    const prevScene = si > 0 ? t.scenes[si - 1] : null;
    const relayout = !prevScene || sceneKey(prevScene) !== sceneKey(curScene) || (curScene.visual as {walk?: string}).walk === 'in';
    const rectFor = (s: TimelineScene | null, slot: Slot) => (s && s.visual.type === 'story' ? stage[slot] : L.chibi[slot]);
    for (const slot of ['left', 'right'] as Slot[]) {
      const cur = casts[si]?.[slot];
      const prev = si > 0 ? casts[si - 1]?.[slot] : undefined;
      const off = (r: {x: number; w: number}) => (slot === 'left' ? -(r.x + r.w + 40) : width - r.x + 40);
      if (prev && (prev !== cur || relayout) && t.characters[prev]) {
        const r = rectFor(prevScene, slot);
        const p = interpolate(local, [0, 14], [0, 1], {extrapolateRight: 'clamp', extrapolateLeft: 'clamp'});
        if (p < 1) out.push(renderChibi(prev, t.characters[prev], r, slot, off(r) * p * p, p, `out-${slot}-${prev}`));
      }
      if (cur && t.characters[cur]) {
        const r = rectFor(curScene, slot);
        if (cur !== prev || relayout) {
          const sp = spring({frame: local - 6, fps, config: {damping: 18, mass: 0.9}});
          // name tag the first time this character is on screen
          const firstSeen = casts.findIndex((c) => c.left === cur || c.right === cur) === si;
          out.push(renderChibi(cur, t.characters[cur], r, slot, off(r) * (1 - sp), sp, `in-${slot}-${cur}`, firstSeen ? curScene.startFrame + 14 : undefined));
        } else out.push(renderChibi(cur, t.characters[cur], r, slot, 0, 1, `st-${slot}-${cur}`));
      }
    }
    return out;
  };

  return (
    <ThemeContext.Provider value={theme}>
      <AbsoluteFill style={{fontFamily: 'Inter, Arial, sans-serif'}}>
        <Background theme={theme} />
        {backgroundSegments(t).map((seg, i) => (
          <Sequence key={`bg${i}`} from={seg.from} durationInFrames={seg.to - seg.from + BG_FADE} layout="none">
            <BackgroundImage src={seg.src} dim={seg.dim} duration={seg.to - seg.from + BG_FADE} fadeIn={seg.from > 0} />
          </Sequence>
        ))}

        {t.scenes.some((s) => s.weather) && <WeatherLayer scenes={t.scenes} width={width} height={height} />}

        {/* header: beat title (or video title) + series chips */}
        <Header t={t} L={L} vertical={vertical} />

        {/* scenes / visuals */}
        {t.scenes.map((s, i) => {
          const story = s.visual.type === 'story';
          const bg = story || (s.background === 'none' ? null : s.background ?? t.background);
          const sv = s.visual as {label?: string; sub?: string};
          return (
            <Sequence key={i} from={s.startFrame} durationInFrames={s.durationInFrames} layout="none">
              <ThemeContext.Provider value={bg ? darkTheme : theme}>
                {story ? (
                  <StoryLabel label={sv.label} sub={sv.sub} vertical={vertical} />
                ) : (
                  <div style={rectStyle(L.panel)}>
                    <SceneVisual scene={s} w={L.panel.w} h={L.panel.h} />
                  </div>
                )}
                {s.weather?.signal && (
                  <div style={{position: 'absolute', right: vertical ? 40 : 60, top: vertical ? 230 : 120}}>
                    <SignalIcon scene={s} size={vertical ? 64 : 52} />
                  </div>
                )}
              </ThemeContext.Provider>
            </Sequence>
          );
        })}

        {/* series end card */}
        <NextCard t={t} L={L} vertical={vertical} />

        {/* chibis: per-scene cast (story mode), else every speaker; narrator mode: only the narrator */}
        {useCast && castChibis()}
        {!useCast && shown.map(([id, c]) => {
          const speaking = active?.who === id;
          const lineFrame = active ? frame - active.startFrame : 0;
          const r = narratorId ? L.narrator! : c.side === 'left' ? L.chibi.left : L.chibi.right;
          const ch = narratorId ? {...c, side: 'left' as const} : c;
          const {pose, poseT} = poseFor(id);
          return (
            <div key={id} style={rectStyle(r)}>
              {speaking && t.lipsync === 'audio' ? (
                <AudioDrivenChibi character={ch} audio={active!.audio} lineFrame={lineFrame} emotion={active!.emotion} pose={pose} poseT={poseT} />
              ) : (
                <Chibi character={ch} speaking={speaking} dim={narratorId ? false : undefined} mouth={speaking ? syntheticMouth(lineFrame) : 0} emotion={speaking ? active!.emotion : undefined} pose={pose} poseT={poseT} />
              )}
            </div>
          );
        })}

        {/* captions */}
        {t.scenes.some((s) => s.weather?.lightning) && <LightningLayer scenes={t.scenes} width={width} height={height} />}

        {captionLine && t.characters[captionLine.who] && (
          <div style={rectStyle(captionRect)}>
            <CaptionLayer style={captionStyle} maxWords={t.captions?.maxWords} line={captionLine} character={t.characters[captionLine.who]} w={captionRect.w} h={captionRect.h} vertical={vertical} align={captionAlign(captionLine.who)} anchor={mode === 'narrator' ? 'top' : 'bottom'} />
          </div>
        )}

        {/* audio */}
        {allLines.map((l, i) => (
          <Sequence key={`a${i}`} from={l.startFrame} durationInFrames={l.durationInFrames + 6} layout="none">
            <Audio src={staticFile(l.audio)} />
          </Sequence>
        ))}
        {t.music && <Audio src={staticFile(t.music)} loop volume={(f) => musicVolume(f, t.musicVolume ?? 0.08, allLines, durationInFrames)} />}
        {ambienceSegments(t.scenes).map((a, i) => {
          const len = a.to - a.from;
          return (
            <Sequence key={`amb${i}`} from={a.from} durationInFrames={len} layout="none">
              <Audio src={staticFile('assets/sfx/rain.wav')} loop volume={(f) => (a.kind === 'storm' ? 0.42 : 0.22) * Math.min(interpolate(f, [0, 30], [0, 1], {extrapolateRight: 'clamp'}), interpolate(f, [len - 30, len], [1, 0], {extrapolateLeft: 'clamp'}))} />
            </Sequence>
          );
        })}

        {/* sound effects: whoosh on screen change, scroll on camera scroll, click on clicks (synthesized, public/assets/sfx) */}
        {t.sfx !== false &&
          sfxCues(t.scenes, L.panel.w, L.panel.h, fps).map((c, i) => (
            <Sequence key={`sfx${i}`} from={c.at} durationInFrames={SFX[c.kind].len} layout="none">
              <Audio src={staticFile(SFX[c.kind].file)} volume={SFX[c.kind].vol * (t.sfxVolume ?? 1)} />
            </Sequence>
          ))}

        {/* progress bar */}
        <div style={{position: 'absolute', left: 0, bottom: 0, height: 8, width: `${(frame / durationInFrames) * 100}%`, background: theme.accent}} />
      </AbsoluteFill>
    </ThemeContext.Provider>
  );
};
