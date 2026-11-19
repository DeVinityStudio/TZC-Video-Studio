export type Rect = {x: number; y: number; w: number; h: number};
export type Layout = {
  header: Rect;
  panel: Rect;
  caption: Rect;
  chibiSize: number;
  chibi: {left: Rect; right: Rect};
};

// All positions in pixels for the composition size. Tweak here to restyle every video at once.
export const getLayout = (format: 'vertical' | 'horizontal', width: number, height: number): Layout => {
  if (format === 'vertical') {
    const size = 400;
    return {
      header: {x: 50, y: 70, w: width - 100, h: 110},
      panel: {x: 40, y: 210, w: width - 80, h: 980},
      caption: {x: 40, y: 1220, w: width - 80, h: 270},
      chibiSize: size,
      chibi: {
        left: {x: 70, y: height - size - 40, w: size, h: size},
        right: {x: width - size - 70, y: height - size - 40, w: size, h: size},
      },
    };
  }
  const size = 330;
  return {
    header: {x: 60, y: 28, w: width - 120, h: 64},
    panel: {x: 330, y: 105, w: width - 660, h: 700},
    caption: {x: 330, y: 830, w: width - 660, h: 220},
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
