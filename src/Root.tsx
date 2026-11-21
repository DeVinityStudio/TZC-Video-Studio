import React from 'react';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {ChibiVideo} from './ChibiVideo';
import {CharacterSheet, calculateSheetMetadata, type SheetProps} from './CharacterSheet';
import {Thumbnail, calculateThumbnailMetadata, type ThumbnailProps} from './Thumbnail';
import type {Timeline, VideoProps} from './types';

const calculateMetadata: CalculateMetadataFunction<VideoProps> = async ({props}) => {
  const res = await fetch(staticFile(`projects/${props.project}/timeline.json`));
  if (!res.ok) {
    throw new Error(
      `Walang timeline para sa "${props.project}". Patakbuhin muna: npm run voice -- ${props.project}`,
    );
  }
  const timeline = (await res.json()) as Timeline;
  return {
    durationInFrames: Math.max(1, timeline.durationInFrames),
    fps: timeline.fps,
    width: timeline.width,
    height: timeline.height,
    props: {...props, timeline},
  };
};

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="Video"
    component={ChibiVideo}
    durationInFrames={300}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{project: 'sample-system-demo'} as VideoProps}
    calculateMetadata={calculateMetadata}
  />
  <Composition
    id="Character"
    component={CharacterSheet}
    durationInFrames={1}
    fps={30}
    width={1920}
    height={860}
    defaultProps={{id: 'kodi'} as SheetProps}
    calculateMetadata={calculateSheetMetadata}
  />
  <Composition
    id="Thumbnail"
    component={Thumbnail}
    durationInFrames={1}
    fps={30}
    width={1280}
    height={720}
    defaultProps={{project: 'sample-system-demo'} as ThumbnailProps}
    calculateMetadata={calculateThumbnailMetadata}
  />
  </>
);
