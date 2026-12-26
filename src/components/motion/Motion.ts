/**
 * Where an element comes from as it appears, or goes to as it disappears.
 *
 * - `slide-start`, `slide-end`: past that side of its place, and `--motion-gap` further if it is set.
 * - `near`, `far`: towards the reader, larger and fading, or away from them, smaller and fading.
 * - `turn-start`, `turn-end`: around that edge, like the next face of a cube, with the same gap.
 * - `dither-start`, `dither-end`: it stays in place and dissolves into pixels towards that side.
 * - `tube-near`, `tube-far`: it shuts to a bright line, as the picture of an old television, and the
 *   line then widens past the reader or shrinks to a spot in the distance.
 */
export type MotionEffect =
  | 'slide-start'
  | 'slide-end'
  | 'near'
  | 'far'
  | 'turn-start'
  | 'turn-end'
  | 'dither-start'
  | 'dither-end'
  | 'tube-near'
  | 'tube-far';

/**
 * What every movement shares: how long it takes, and the edge a face turns around, which stays the
 * same all along. `--view-stack-origin` is the height that a stack of views keeps in sight.
 */
const moving = `
  transition-[translate,scale,opacity,transform,--motion-sweep]
  duration-300
  ease-out

  data-[motion=turn-end]:origin-[0_var(--view-stack-origin,50%)]
  data-[motion=turn-start]:origin-[100%_var(--view-stack-origin,50%)]
  data-[motion^=dither]:duration-700
  data-[motion^=dither]:ease-in-out
  data-[motion^=tube]:transition-[--motion-sweep]
  data-[motion^=tube]:duration-700
  data-[motion^=tube]:ease-in-out
  data-[motion^=turn]:duration-500
  data-[motion^=turn]:ease-in-out
  rtl:data-[motion=turn-end]:origin-[100%_var(--view-stack-origin,50%)]
  rtl:data-[motion=turn-start]:origin-[0_var(--view-stack-origin,50%)]
`;

/**
 * Classes of the element while it moves; `styles/motion.css` holds the masks of the `dither` effects
 * and the shapes of the `tube` ones. The effect is read from `data-motion` and not from classes of its
 * own, because Vue leaves with the classes of the last render, before the effect changed.
 */
export const motionClasses = {
  enterActive: moving,
  leaveActive: `
    pointer-events-none

    ${moving}
  `,
  away: `
    data-[motion=dither-end]:[--motion-sweep:1]
    data-[motion=dither-start]:[--motion-sweep:0]
    data-[motion=far]:scale-90
    data-[motion=far]:opacity-0
    data-[motion=near]:scale-110
    data-[motion=near]:opacity-0
    data-[motion=slide-end]:translate-x-[calc(100%+var(--motion-gap,0px))]
    data-[motion=slide-start]:translate-x-[calc(-100%-var(--motion-gap,0px))]
    data-[motion=tube-far]:[--motion-sweep:1]
    data-[motion=tube-near]:[--motion-sweep:1]
    data-[motion=turn-end]:transform-[perspective(75rem)_rotateY(90deg)]
    data-[motion=turn-end]:translate-x-[calc(100%+var(--motion-gap,0px))]
    data-[motion=turn-start]:transform-[perspective(75rem)_rotateY(-90deg)]
    data-[motion=turn-start]:translate-x-[calc(-100%-var(--motion-gap,0px))]
    rtl:data-[motion=slide-end]:translate-x-[calc(-100%-var(--motion-gap,0px))]
    rtl:data-[motion=slide-start]:translate-x-[calc(100%+var(--motion-gap,0px))]
    rtl:data-[motion=turn-end]:transform-[perspective(75rem)_rotateY(-90deg)]
    rtl:data-[motion=turn-end]:translate-x-[calc(-100%-var(--motion-gap,0px))]
    rtl:data-[motion=turn-start]:transform-[perspective(75rem)_rotateY(90deg)]
    rtl:data-[motion=turn-start]:translate-x-[calc(100%+var(--motion-gap,0px))]
  `,
};
