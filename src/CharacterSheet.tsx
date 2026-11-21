import React from 'react';
import {AbsoluteFill, CalculateMetadataFunction, staticFile} from 'remotion';
import {Chibi} from './Chibi';
import type {CharacterInfo, Pose} from './types';

export type SheetProps = {id: string; character?: CharacterInfo};

export const calculateSheetMetadata: CalculateMetadataFunction<SheetProps> = async ({props}) => {
  const res = await fetch(staticFile(`characters/${props.id}/character.json`));
  if (!res.ok) throw new Error(`Walang character "${props.id}". Patakbuhin: npm run character -- preview ${props.id}`);
  return {props: {...props, character: await res.json()}};
};

const Cell: React.FC<{label: string; children: React.ReactNode}> = ({label, children}) => (
  <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#ffffff12', borderRadius: 24, padding: 16}}>
    <div style={{width: 260, height: 260}}>{children}</div>
    <div style={{color: '#fff', fontSize: 26, fontWeight: 700, marginTop: 8}}>{label}</div>
  </div>
);

// Preview sheet: expressions (top row) and body poses (bottom row).
export const CharacterSheet: React.FC<SheetProps> = ({character}) => {
  if (!character) return null;
  const c = {...character, side: 'left' as const};
  const faces: {label: string; mouth: number; emotion?: string}[] = [
    {label: 'idle', mouth: 0},
    {label: 'talking', mouth: 0.8},
    {label: 'happy', mouth: 0, emotion: 'happy'},
    {label: 'thinking', mouth: 0, emotion: 'thinking'},
    {label: 'surprised', mouth: 0.5, emotion: 'surprised'},
  ];
  const poses: Pose[] = ['point', 'thumbs-up', 'think', 'explain', 'wave', 'hold'];
  return (
    <AbsoluteFill style={{background: '#1E1B4B', fontFamily: 'Inter, Arial, sans-serif', padding: 36}}>
      <div style={{color: '#fff', fontSize: 46, fontWeight: 900}}>
        {character.name} <span style={{fontSize: 24, opacity: 0.7, fontWeight: 600}}>{(character as any).role ?? ''}</span>
      </div>
      <div style={{display: 'flex', gap: 18, marginTop: 22}}>
        {faces.map((p) => (
          <Cell key={p.label} label={p.label}>
            <Chibi character={c} mouth={p.mouth} speaking emotion={p.emotion} />
          </Cell>
        ))}
      </div>
      <div style={{display: 'flex', gap: 18, marginTop: 18}}>
        {poses.map((p) => (
          <Cell key={p} label={`pose: ${p}`}>
            <Chibi character={c} mouth={0} speaking pose={p} poseT={1} />
          </Cell>
        ))}
      </div>
    </AbsoluteFill>
  );
};
