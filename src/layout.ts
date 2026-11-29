export type Rect = {x: number; y: number; w: number; h: number};
export type Layout = {
  header: Rect; // beat title / video title
  series: Rect; // brand chip + episode badge (above the header)
  panel: Rect; // the visual
  caption: Rect; // where captions go
  chibiSize: number;
  chibi: {left: Rect; right: Rect};
  narrator?: Rect; // narrator mode: one bigger character
};

// Story scenes (visual "story"): full-frame background, bigger characters standing in the scene,
// captions between them. Same for both formats, sized to the frame.
export type Stage = {size: number; left: Rect; right: Rect; caption: Rect};
export const getStage = (format: 'vertical' | 'horizontal', width: number, height: number): Stage => {
  if (format === 'vertical') {
    const size = 470;
    return {
      size,
      left: {x: 10, y: height - size - 30, w: size, h: size},
      right: {x: width - size - 10, y: height - size - 30, w: size, h: size},
      caption: {x: 40, y: height - size - 330, w: width - 80, h: 280},
    };
  }
  const size = 450;
  return {
    size,
    left: {x: 40, y: height - size - 6, w: size, h: size},
    right: {x: width - size - 40, y: height - size - 6, w: size, h: size},
    caption: {x: 500, y: height - 300, w: width - 1000, h: 270},
  };
};
export type Mode = 'dialogue' | 'narrator';

// All positions in pixels for the composition size. Tweak here to restyle every video at once.
//  dialogue: two characters at the bottom corners, captions above the speaker
//  narrator: one bigger character bottom-left, captions beside it, a taller visual
export const getLayout = (format: 'vertical' | 'horizontal', width: number, height: number, mode: Mode = 'dialogue'): Layout => {
  if (format === 'vertical') {
    const series = {x: 40, y: 22, w: width - 80, h: 56};
    const header = {x: 50, y: 86, w: width - 100, h: 104};
    if (mode === 'narrator') {
      const size = 560;
      return {
        series,
        header,
        panel: {x: 40, y: 210, w: width - 80, h: 1110},
        caption: {x: 470, y: 1380, w: width - 470 - 24, h: 420},
        chibiSize: size,
        chibi: {left: {x: 0, y: height - size - 10, w: size, h: size}, right: {x: width - size, y: height - size - 10, w: size, h: size}},
        narrator: {x: -10, y: height - size - 10, w: size, h: size},
      };
    }
    const size = 400;
    return {
      series,
      header,
      panel: {x: 40, y: 210, w: width - 80, h: 1010},
      caption: {x: 40, y: 1240, w: width - 80, h: 230},
      chibiSize: size,
      chibi: {
        left: {x: 70, y: height - size - 40, w: size, h: size},
        right: {x: width - size - 70, y: height - size - 40, w: size, h: size},
      },
    };
  }
  const series = {x: 40, y: 14, w: width - 80, h: 46};
  const header = {x: 60, y: 22, w: width - 120, h: 72};
  if (mode === 'narrator') {
    const size = 430;
    return {
      series,
      header,
      panel: {x: 440, y: 105, w: width - 480, h: 720},
      caption: {x: 440, y: 845, w: width - 480, h: 200},
      chibiSize: size,
      chibi: {left: {x: 0, y: height - size - 10, w: size, h: size}, right: {x: width - size, y: height - size - 10, w: size, h: size}},
      narrator: {x: 0, y: height - size - 10, w: size, h: size},
    };
  }
  const size = 330;
  return {
    series,
    header,
    panel: {x: 330, y: 105, w: width - 660, h: 700},
    caption: {x: 372, y: 830, w: width - 744, h: 220},
    chibiSize: size,
    chibi: {
      left: {x: 10, y: height - size - 20, w: size, h: size},
      right: {x: width - size - 10, y: height - size - 20, w: size, h: size},
    },
  };
};

export const rectStyle = (r: Rect): React.CSSProperties => ({
  position: 'absolute',
  left: r.x,
  top: r.y,
  width: r.w,
  height: r.h,
});
