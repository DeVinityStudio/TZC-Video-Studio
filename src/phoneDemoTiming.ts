import type {TimelineScene} from './types';

// Source seconds remain the authority for video, cursor, spotlight and sound.
// Cue anchors retime the footage when the narration provider changes.
export const phoneTimeMap = (scene: TimelineScene, fps: number) => {
  if (scene.visual.type !== 'phone' || !scene.visual.recording) throw new Error('Phone demo needs a recording range');
  const r = scene.visual.recording;
  const endFrame = Math.max(1, scene.durationInFrames - 1);
  const anchors: {frame: number; source: number}[] = [{frame: 0, source: r.start}];
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const a of r.actions ?? []) {
    if (a.at === undefined || !a.cue) continue;
    let cueFrame: number | undefined;
    for (const line of scene.lines) {
      const word = line.words?.find(w => clean(w.text) === clean(a.cue!));
      if (word) { cueFrame = line.startFrame - scene.startFrame + Math.round((word.end + 0.12) * fps); break; }
    }
    if (cueFrame !== undefined && a.at > r.start && a.at < r.end) {
      anchors.push({frame: Math.max(1, Math.min(endFrame - 1, cueFrame)), source: a.at});
    }
  }
  anchors.sort((a,b) => a.frame-b.frame);
  const ordered = anchors.filter((a,i) => i === 0 || (a.frame > anchors[i-1].frame && a.source > anchors[i-1].source));
  ordered.push({frame: endFrame, source: r.end - 1/fps});
  const sample = (value: number, from: 'frame'|'source', to: 'frame'|'source') => {
    if (value <= ordered[0][from]) return ordered[0][to];
    for (let i=1;i<ordered.length;i++) {
      const a=ordered[i-1], b=ordered[i];
      if (value <= b[from]) return a[to] + (b[to]-a[to]) * (value-a[from])/(b[from]-a[from]);
    }
    return ordered[ordered.length-1][to];
  };
  return {sourceAt: (frame:number) => sample(frame,'frame','source'), frameAt: (source:number) => sample(source,'source','frame')};
};
