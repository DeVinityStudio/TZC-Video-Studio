import React from 'react';
import {Img, Video, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import type {CharacterInfo, Pose} from './types';
import {useTheme} from './theme';
import {ChibiSvg} from './ChibiSvg';

const isVideo = (p?: string) => !!p && /\.(webm|mov|mp4)$/i.test(p);

// ---------- Generic chibi (custom art or SVG) ----------
export const Chibi: React.FC<{
  character: CharacterInfo;
  mouth: number;
  speaking: boolean;
  emotion?: string;
  pose?: Pose;
  poseT?: number;
  dim?: boolean; // dimmed when the other character is talking (default: when not speaking)
}> = ({character, mouth, speaking, emotion, pose = 'idle', poseT = 1, dim}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = useTheme();
  const seed = character.side === 'left' ? 0 : 37;
  const period = Math.round(fps * 3.4);
  const blink = (frame + seed) % period >= period - 4;
  const breathe = Math.sin((frame + seed) / 18) * 4;
  const bounce = speaking ? -Math.abs(Math.sin(frame / 4)) * 8 * Math.min(1, mouth * 2 + 0.3) : 0;
  const flip = character.side === 'right';

  const imgs = character.images;
  let body: React.ReactNode;
  if (imgs && (imgs.idle || imgs.talk)) {
    // image-based poses: images.poses.<pose>.{idle,talk,blink}; fall back to the base art
    const set = (imgs.poses && imgs.poses[pose]) || imgs;
    const src = blink && set.blink ? set.blink : mouth > 0.25 && set.talk ? set.talk : set.idle ?? set.talk ?? imgs.idle ?? imgs.talk!;
    const style: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'contain', transform: flip ? 'scaleX(-1)' : undefined};
    body = isVideo(src) ? <Video src={staticFile(src)} loop muted style={style} /> : <Img src={staticFile(src)} style={style} />;
  } else {
    body = <ChibiSvg look={{outfitColor: character.color, ...(character.look ?? {})}} mouth={mouth} blink={blink} emotion={emotion} flip={flip} pose={pose} poseT={poseT} frame={frame} />;
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        transform: `translateY(${breathe + bounce}px) scale(${speaking ? 1 : 0.9})`,
        transformOrigin: 'bottom center',
        filter: !(dim ?? !speaking)
          ? `drop-shadow(0 12px 24px rgba(0,0,0,${theme.mode === 'light' ? 0.18 : 0.35}))`
          : theme.mode === 'light'
            ? 'saturate(0.75) brightness(0.96)'
            : 'brightness(0.75) saturate(0.8)',
        transition: 'none',
      }}
    >
      {body}
    </div>
  );
};

// Mouth driven by the real audio loudness (used when lipsync === 'audio').
export const AudioDrivenChibi: React.FC<{
  character: CharacterInfo;
  audio: string;
  lineFrame: number;
  emotion?: string;
  pose?: Pose;
  poseT?: number;
}> = ({character, audio, lineFrame, emotion, pose, poseT}) => {
  const {fps} = useVideoConfig();
  const data = useAudioData(staticFile(audio));
  let mouth = 0;
  if (data) {
    const bins = visualizeAudio({fps, frame: Math.max(0, lineFrame), audioData: data, numberOfSamples: 32});
    const voice = bins.slice(1, 12);
    const avg = voice.reduce((a, b) => a + b, 0) / voice.length;
    mouth = interpolate(avg, [0.01, 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  }
  return <Chibi character={character} mouth={mouth} speaking emotion={emotion} pose={pose} poseT={poseT} />;
};

// Fake but convincing flap (used for silent test audio).
export const syntheticMouth = (lineFrame: number) => {
  const v = Math.abs(Math.sin(lineFrame / 2.6)) * 0.7 + Math.abs(Math.sin(lineFrame / 5.3)) * 0.3;
  return v > 0.25 ? v : 0;
};
