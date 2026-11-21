import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {AudioDrivenChibi, Chibi, syntheticMouth} from './Chibi';
import {planScene, type Sfx} from './camera';
import {CaptionLayer} from './Captions';
import {Header, NextCard} from './Header';
import {getLayout, rectStyle} from './layout';
import {autoPose} from './poses';
import {ThemeContext, resolveTheme, useTheme} from './theme';
import type {Theme, TimelineScene, VideoProps, Visual} from './types';
import {STYLE2_TYPES, Style2View} from './visuals/Style2Views';
import {CodeView} from './visuals/CodeView';
import {ScreenshotView} from './visuals/ScreenshotView';
import {FlowView, StepsView} from './visuals/StepsView';
import {TitleView} from './visuals/TitleView';
import {CtaView, LogoIntroView, ProductView} from './visuals/AdViews';
import {TutorialView} from './visuals/TutorialViews';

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
    const src = s.background === 'none' ? null : s.background ?? t.background ?? null;
    const dim = s.backgroundDim ?? t.backgroundDim ?? 0.35;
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
};

const sfxCues = (scenes: TimelineScene[], w: number, h: number): Sfx[] => {
  const cues: Sfx[] = [];
  scenes.forEach((s, i) => {
    if (i > 0) cues.push({kind: 'whoosh', at: Math.max(0, s.startFrame - 4), dur: 16});
    for (const c of planScene(s, w, h).sfx) cues.push({...c, at: s.startFrame + c.at});
  });
  return cues;
};

export const ChibiVideo: React.FC<VideoProps> = ({timeline}) => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames, fps} = useVideoConfig();
  if (!timeline) return null;
  const t = timeline;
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
    return t.characters[who]?.side === 'right' ? 'right' : 'left';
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

        {/* header: beat title (or video title) + series chips */}
        <Header t={t} L={L} vertical={vertical} />

        {/* scenes / visuals */}
        {t.scenes.map((s, i) => {
          const bg = s.background === 'none' ? null : s.background ?? t.background;
          return (
            <Sequence key={i} from={s.startFrame} durationInFrames={s.durationInFrames} layout="none">
              <ThemeContext.Provider value={bg ? darkTheme : theme}>
                <div style={rectStyle(L.panel)}>
                  <SceneVisual scene={s} w={L.panel.w} h={L.panel.h} />
                </div>
              </ThemeContext.Provider>
            </Sequence>
          );
        })}

        {/* series end card */}
        <NextCard t={t} L={L} vertical={vertical} />

        {/* chibis (narrator mode: only the narrator, bigger, bottom-left) */}
        {shown.map(([id, c]) => {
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
        {captionLine && t.characters[captionLine.who] && (
          <div style={rectStyle(L.caption)}>
            <CaptionLayer style={captionStyle} maxWords={t.captions?.maxWords} line={captionLine} character={t.characters[captionLine.who]} w={L.caption.w} h={L.caption.h} vertical={vertical} align={captionAlign(captionLine.who)} anchor={mode === 'narrator' ? 'top' : 'bottom'} />
          </div>
        )}

        {/* audio */}
        {allLines.map((l, i) => (
          <Sequence key={`a${i}`} from={l.startFrame} durationInFrames={l.durationInFrames + 6} layout="none">
            <Audio src={staticFile(l.audio)} />
          </Sequence>
        ))}
        {t.music && <Audio src={staticFile(t.music)} loop volume={t.musicVolume ?? 0.08} />}

        {/* sound effects: whoosh on screen change, scroll on camera scroll, click on clicks (synthesized, public/assets/sfx) */}
        {t.sfx !== false &&
          sfxCues(t.scenes, L.panel.w, L.panel.h).map((c, i) => (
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
