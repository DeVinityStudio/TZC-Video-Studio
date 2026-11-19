import React from 'react';
import {AbsoluteFill, CalculateMetadataFunction, staticFile} from 'remotion';
import {Chibi} from './Chibi';
import type {CharacterInfo} from './types';

export type SheetProps = {id: string; character?: CharacterInfo};

export const calculateSheetMetadata: CalculateMetadataFunction<SheetProps> = async ({props}) => {
  const res = await fetch(staticFile(`characters/${props.id}/character.json`));
  if (!res.ok) throw new Error(`Walang character "${props.id}". Patakbuhin: npm run character -- preview ${props.id}`);
  return {props: {...props, character: await res.json()}};
};

// Preview sheet: idle / talking / happy / thinking / surprised poses side by side.
export const CharacterSheet: React.FC<SheetProps> = ({character}) => {
  if (!character) return null;
  const c = {...character, side: 'left' as const};
  const poses: {label: string; mouth: number; emotion?: string}[] = [
    {label: 'idle', mouth: 0},
    {label: 'talking', mouth: 0.8},
    {label: 'happy', mouth: 0, emotion: 'happy'},
    {label: 'thinking', mouth: 0, emotion: 'thinking'},
    {label: 'surprised', mouth: 0.5, emotion: 'surprised'},
  ];
  return (
    <AbsoluteFill style={{background: '#1E1B4B', fontFamily: 'Inter, Arial, sans-serif', padding: 40}}>
      <div style={{color: '#fff', fontSize: 48, fontWeight: 900}}>
        {character.name} <span style={{fontSize: 26, opacity: 0.7, fontWeight: 600}}>{(character as any).role ?? ''}</span>
      </div>
      <div style={{display: 'flex', gap: 20, marginTop: 30, flex: 1}}>
        {poses.map((p) => (
          <div key={p.label} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#ffffff12', borderRadius: 24, padding: 20}}>
            <div style={{width: 300, height: 300}}>
              <Chibi character={c} mouth={p.mouth} speaking emotion={p.emotion} />
            </div>
            <div style={{color: '#fff', fontSize: 28, fontWeight: 700, marginTop: 10}}>{p.label}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
