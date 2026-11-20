import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {AudioDrivenChibi, Chibi, syntheticMouth} from './Chibi';
import {planScene, type Sfx} from './camera';
import {Captions} from './Captions';
import {getLayout, rectStyle} from './layout';
import type {TimelineScene, VideoProps, Visual} from './types';
import {CodeView} from './visuals/CodeView';
import {ScreenshotView} from './visuals/ScreenshotView';
import {FlowView, StepsView} from './visuals/StepsView';
import {TitleView} from './visuals/TitleView';
import {CtaView, LogoIntroView, ProductView} from './visuals/AdViews';
import {TutorialView} from './visuals/TutorialViews';

const Background: React.FC<{color: string; accent: string}> = ({color, accent}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 20% 10%, ${accent}33, transparent 45%), radial-gradient(circle at 85% 90%, #ffffff18, transparent 40%), ${color}`}}>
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

const SceneVisual: React.FC<{scene: TimelineScene; w: number; h: number; accent: string}> = ({scene, w, h, accent}) => {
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
  switch (v.type) {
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
  const {width, height, durationInFrames} = useVideoConfig();
  if (!timeline) return null;
  const t = timeline;
  const L = getLayout(t.format, width, height);
  const vertical = t.format === 'vertical';
  const allLines = t.scenes.flatMap((s) => s.lines);
  const active = allLines.find((l) => frame >= l.startFrame && frame < l.startFrame + l.durationInFrames);
  // keep last speaker's caption visible during short gaps
  const lastLine = [...allLines].reverse().find((l) => frame >= l.startFrame);
  const captionLine = active ?? (lastLine && frame - (lastLine.startFrame + lastLine.durationInFrames) < 12 ? lastLine : undefined);

  return (
    <AbsoluteFill style={{fontFamily: 'Inter, Arial, sans-serif'}}>
      <Background color={t.theme.background} accent={t.theme.accent} />
      {backgroundSegments(t).map((seg, i) => (
        <Sequence key={`bg${i}`} from={seg.from} durationInFrames={seg.to - seg.from + BG_FADE} layout="none">
          <BackgroundImage src={seg.src} dim={seg.dim} duration={seg.to - seg.from + BG_FADE} fadeIn={seg.from > 0} />
        </Sequence>
      ))}

      {/* header */}
      <div style={{...rectStyle(L.header), display: 'flex', alignItems: 'center', justifyContent: vertical ? 'center' : 'space-between'}}>
        <div style={{color: '#fff', fontWeight: 900, fontSize: vertical ? 46 : 32, background: '#00000033', padding: vertical ? '14px 30px' : '8px 22px', borderRadius: 20, textAlign: 'center'}}>{t.title}</div>
        {!vertical && t.watermark && <div style={{color: '#ffffffaa', fontWeight: 700, fontSize: 24}}>{t.watermark}</div>}
      </div>

      {/* scenes / visuals */}
      {t.scenes.map((s, i) => (
        <Sequence key={i} from={s.startFrame} durationInFrames={s.durationInFrames} layout="none">
          <div style={rectStyle(L.panel)}>
            <SceneVisual scene={s} w={L.panel.w} h={L.panel.h} accent={t.theme.accent} />
          </div>
        </Sequence>
      ))}

      {/* captions */}
      {captionLine && t.characters[captionLine.who] && (
        <div style={rectStyle(L.caption)}>
          <Captions line={captionLine} character={t.characters[captionLine.who]} accent={t.theme.accent} w={L.caption.w} h={L.caption.h} vertical={vertical} />
        </div>
      )}

      {/* chibis */}
      {Object.entries(t.characters).map(([id, c]) => {
        const speaking = active?.who === id;
        const lineFrame = active ? frame - active.startFrame : 0;
        const r = c.side === 'left' ? L.chibi.left : L.chibi.right;
        return (
          <div key={id} style={rectStyle(r)}>
            {speaking && t.lipsync === 'audio' ? (
              <AudioDrivenChibi character={c} audio={active!.audio} lineFrame={lineFrame} emotion={active!.emotion} />
            ) : (
              <Chibi character={c} speaking={speaking} mouth={speaking ? syntheticMouth(lineFrame) : 0} emotion={speaking ? active!.emotion : undefined} />
            )}
          </div>
        );
      })}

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
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 8, width: `${(frame / durationInFrames) * 100}%`, background: t.theme.accent}} />
    </AbsoluteFill>
  );
};
