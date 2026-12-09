import React from 'react';
import {AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CaptionLayer} from '../Captions';
import {phoneTimeMap} from '../phoneDemoTiming';
import {resolveTheme, ThemeContext} from '../theme';
import type {Timeline, TimelineScene} from '../types';

const clamp = (n:number) => Math.max(0,Math.min(1,n));
const smooth = (n:number) => {const p=clamp(n);return p*p*(3-2*p);};

const RecordedPhone: React.FC<{scene:TimelineScene; width:number; height:number}> = ({scene,width,height}) => {
  const f=useCurrentFrame();
  const {fps}=useVideoConfig();
  if(scene.visual.type!=='phone'||!scene.visual.recording||!scene.visual.src) return null;
  const r=scene.visual.recording, map=phoneTimeMap(scene,fps), source=map.sourceAt(f);
  const a=r.actions?.find(a=>source>=a.from && source<a.to);
  const edge=a ? Math.min(smooth((f-map.frameAt(a.from))/8),smooth((map.frameAt(a.to)-f)/7)) : 0;
  const ph=height*0.94, pw=ph*576/1280, border=9;
  const zoom=1+((a?.zoom??1.7)-1)*edge;
  const cx=a ? a.box.x+a.box.w/2 : .5, cy=a ? a.box.y+a.box.h/2 : .5;
  const tx=(.5-cx)*pw*zoom*edge, ty=(.5-cy)*ph*zoom*edge;
  const pt=a?.point??(a?[cx,cy]:[.5,.5]);
  const click=a?.at===undefined ? null : map.frameAt(a.at);
  const arrow=click===null ? edge : edge*smooth((f-(click-22))/12);
  const pulse=click===null ? 0 : clamp(1-(f-click)/14)*(f>=click?1:0);
  return <div style={{position:'relative',width,height,overflow:'hidden'}}>
    <div style={{position:'absolute',left:(width-pw)/2-border,top:(height-ph)/2-border,width:pw+2*border,height:ph+2*border,padding:border,boxSizing:'border-box',borderRadius:32,background:'#0B1714',boxShadow:'0 24px 70px #0009, 0 0 0 2px #638775',transform:`translate(${tx}px,${ty}px) scale(${zoom})`,transformOrigin:'center',willChange:'transform'}}>
      <div style={{position:'relative',width:pw,height:ph,borderRadius:24,overflow:'hidden',background:'#FFF'}}>
        {/* Seek through media trim, not a large Freeze frame: Remotion clamps
            the global timeline, which otherwise breaks later/retimed scenes. */}
        <Freeze frame={0}>
          <OffthreadVideo src={staticFile(scene.visual.src)} trimBefore={Math.round(source*fps)} muted style={{display:'block',width:'100%',height:'100%'}} />
        </Freeze>
        {a && <>
          <div style={{position:'absolute',left:`${a.box.x*100}%`,top:`${a.box.y*100}%`,width:`${a.box.w*100}%`,height:`${a.box.h*100}%`,borderRadius:5,boxShadow:`0 0 0 3000px rgba(0,0,0,${.62*edge}), 0 0 16px #FFDA7399`,outline:`${2.5/zoom}px solid #FFE08B`,opacity:edge}} />
          <svg width={pw} height={ph} style={{position:'absolute',inset:0,overflow:'visible',opacity:arrow}}>
            <defs><marker id="phone-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="#FFE08B"/></marker></defs>
            <path d={`M${pt[0]*pw+(pt[0]>.5?-50:50)} ${pt[1]*ph-65} Q${pt[0]*pw} ${pt[1]*ph-65} ${pt[0]*pw} ${pt[1]*ph-8}`} stroke="#FFE08B" strokeWidth={3/zoom} fill="none" markerEnd="url(#phone-arrow)" style={{filter:'drop-shadow(0 2px 2px #000)'}} />
            {pulse>0 && <circle cx={pt[0]*pw} cy={pt[1]*ph} r={(8+22*(1-pulse))/zoom} fill="#FFE08B22" stroke="#FFE08B" strokeWidth={3/zoom} opacity={pulse}/>} 
          </svg>
        </>}
      </div>
    </div>
  </div>;
};

// A single recorded phone fills the composition. No presenter or duplicate UI.
export const PhoneDemoVideo: React.FC<{timeline:Timeline}> = ({timeline:t}) => {
  const frame=useCurrentFrame(),{width,height,fps}=useVideoConfig();
  const vertical=height>width;
  const lines=t.scenes.flatMap(s=>s.lines);
  const active=lines.find(l=>frame>=l.startFrame && frame<l.startFrame+l.durationInFrames+9);
  const current=t.scenes.find(s=>frame>=s.startFrame && frame<s.startFrame+s.durationInFrames)??t.scenes[t.scenes.length-1];
  const top=vertical?165:90, bottom=vertical?260:160, areaH=height-top-bottom;
  const theme={...resolveTheme(t.theme),mode:'dark' as const,text:'#FFFFFF'};
  return <ThemeContext.Provider value={theme}><AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 40%, #285544, #0A2119 75%)',fontFamily:'Arial, sans-serif',color:'#FFF'}}>
    <div style={{position:'absolute',left:48,top:28,fontSize:vertical?22:20,letterSpacing:3,color:'#A3CBB4',fontWeight:700}}>IDSC STUDENT APP</div>
    <div style={{position:'absolute',right:48,top:27,fontSize:vertical?22:25,fontWeight:700,color:'#F4F9F6'}}>{current?.title}</div>
    {t.scenes.map((s,i)=><Sequence key={i} from={s.startFrame} durationInFrames={s.durationInFrames+(i===t.scenes.length-1?t.durationInFrames-s.startFrame-s.durationInFrames:0)} layout="none">
      <div style={{position:'absolute',left:0,top,width,height:areaH}}><RecordedPhone scene={s} width={width} height={areaH}/></div>
    </Sequence>)}
    {active && <div style={{position:'absolute',left:width*.08,top:height-bottom+12,width:width*.84,height:bottom-28}}>
      <CaptionLayer style="chunk" maxWords={6} line={active} character={{...t.characters[active.who],color:'#9BD9B3'}} w={width*.84} h={bottom-28} vertical={vertical} align="center" />
    </div>}
    {lines.map((l,i)=><Sequence key={`voice-${i}`} from={l.startFrame} durationInFrames={l.durationInFrames+3}><Audio src={staticFile(l.audio)}/></Sequence>)}
    {t.sfx!==false && t.scenes.flatMap((s,si)=>s.visual.type==='phone'?(s.visual.recording?.actions??[]).filter(a=>a.at!==undefined).map((a,ai)=><Sequence key={`click-${si}-${ai}`} from={s.startFrame+Math.round(phoneTimeMap(s,fps).frameAt(a.at!))} durationInFrames={10}><Audio src={staticFile('assets/sfx/click.wav')} volume={t.sfxVolume??.6}/></Sequence>):[])}
  </AbsoluteFill></ThemeContext.Provider>;
};
