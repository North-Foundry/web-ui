import { bayerMatrix } from '../../lib/dither';

export const width = 208;
export const height = 224;
export const frameCount = 96;
export const frameRate = 16;

export interface ChristmasTreeProps {
  duration?: number;
  frameRate?: number;
  paused?: boolean;
  size?: number;
  ditherOrder?: 1 | 2 | 3 | 4;
  shimmer?: number;
  snowflakes?: number;
}

export const christmasTreeDefaults = {
  duration: frameCount / frameRate,
  frameRate,
  paused: false,
  size: 624,
  ditherOrder: 2,
  shimmer: 1,
  snowflakes: 94,
} as const satisfies Required<ChristmasTreeProps>;

type ChristmasTreeAppearance = Pick<ChristmasTreeProps, 'ditherOrder' | 'shimmer' | 'snowflakes'>;

type Ink = readonly [number, number, number];
type Ramp = readonly [Ink, Ink, ...Ink[]];

// The tree and ornaments use their own illustration inks.
const fir: Ramp = [[10, 29, 36], [16, 56, 54], [22, 91, 74], [43, 128, 97], [93, 169, 133], [168, 209, 174]];
const bark: Ramp = [[33, 25, 39], [85, 49, 47], [145, 99, 64]];
const gold: Ramp = [[95, 47, 48], [188, 98, 55], [241, 166, 67], [255, 218, 126], [255, 245, 199]];
const ruby: Ramp = [[73, 28, 58], [151, 42, 69], [230, 72, 83], [255, 145, 131], [255, 221, 172]];
const aqua: Ramp = [[16, 49, 66], [27, 106, 123], [47, 180, 173], [125, 234, 207], [220, 255, 222]];
const lilac: Ramp = [[48, 33, 78], [97, 67, 139], [166, 111, 212], [219, 169, 239], [251, 223, 247]];

const tiers = [
  [38, 73, 19, 0],
  [51, 91, 27, -2],
  [65, 109, 34, 2],
  [79, 128, 43, -1],
  [95, 148, 50, 2],
  [111, 167, 57, -2],
  [130, 187, 64, 0],
] as const;

const ornaments = [
  [102, 63, 2.4, ruby], [114, 76, 3, gold], [90, 82, 2.5, aqua],
  [105, 88, 2.7, lilac], [122, 93, 3.1, ruby], [83, 101, 3.4, gold],
  [98, 109, 3.1, ruby], [133, 111, 2.7, aqua], [113, 119, 3.3, gold],
  [84, 123, 2.6, lilac], [71, 130, 3, aqua], [143, 132, 3.6, ruby],
  [94, 138, 3.7, gold], [126, 141, 3.7, lilac], [78, 149, 3.2, ruby],
  [107, 153, 3.8, aqua], [151, 155, 3.2, gold], [62, 160, 2.7, gold],
  [92, 164, 4, lilac], [132, 164, 4.2, ruby], [116, 173, 3.5, gold],
  [55, 177, 2.8, ruby], [77, 178, 3.3, aqua], [152, 178, 3.5, aqua],
] as const;

const ribbons = [
  [77, 22, -0.19], [99, 33, 0.17], [122, 43, -0.17], [145, 51, 0.15], [169, 58, -0.14],
] as const;

const turn = 2 * Math.PI;
const center = width / 2;

/**
 * Provides stable texture from cell coordinates so the grain stays anchored as light moves.
 */
function grain(x: number, y: number): number {
  const hash = Math.imul(x + 279, 374761393) + Math.imul(y + 149, 668265263);
  return ((Math.imul(hash ^ (hash >>> 13), 1274126177) >>> 0) % 1024) / 1024;
}

/**
 * Reads an opaque palette primitive, with its RGB value as a fallback for offscreen renders.
 */
function readInk(style: CSSStyleDeclaration, token: string, fallback: Ink): Ink {
  const hex = style.getPropertyValue(token).trim();
  if (!/^#[0-9a-f]{6}$/i.test(hex)) {
    return fallback;
  }
  const color = Number.parseInt(hex.slice(1), 16);
  return [(color >> 16) & 255, (color >> 8) & 255, color & 255];
}

/**
 * Writes a palette step chosen by the Bayer threshold at this cell.
 */
function paint(data: Uint8ClampedArray, cell: number, ramp: Ramp, light: number, threshold: number) {
  const level = Math.min(1, Math.max(0, light)) * (ramp.length - 1);
  const ink = ramp[Math.floor(level + 1 - threshold)] ?? ramp[0];
  const offset = cell * 4;
  data[offset] = ink[0];
  data[offset + 1] = ink[1];
  data[offset + 2] = ink[2];
  data[offset + 3] = 255;
}

/**
 * Builds the illustration once and returns a renderer sampled on the original frame scale.
 */
export function createChristmasTree(
  context: CanvasRenderingContext2D,
  {
    ditherOrder = christmasTreeDefaults.ditherOrder,
    shimmer = christmasTreeDefaults.shimmer,
    snowflakes = christmasTreeDefaults.snowflakes,
  }: ChristmasTreeAppearance = {},
): (frame: number) => void {
  // The fixed landscape uses the North Foundry night palette on any surrounding ground.
  const style = getComputedStyle(context.canvas);
  const navy800 = readInk(style, '--nf-navy-800', [24, 34, 45]);
  const navy700 = readInk(style, '--nf-navy-700', [37, 56, 76]);
  const navy500 = readInk(style, '--nf-navy-500', [59, 93, 132]);
  const night: Ramp = [
    readInk(style, '--nf-graphite-950', [10, 13, 17]),
    navy800,
    navy700,
    navy500,
  ];
  const snow: Ramp = [
    navy800,
    navy700,
    navy500,
    readInk(style, '--nf-blue-600', [91, 143, 214]),
    readInk(style, '--nf-blue-200', [201, 228, 255]),
  ];

  const thresholds = bayerMatrix(ditherOrder);
  const matrixSize = 2 ** ditherOrder;
  const image = context.createImageData(width, height);
  const still = new Uint8ClampedArray(image.data.length);
  const moving: { cell: number; ramp: Ramp; light: number; phase: number; strength: number; threshold: number }[] = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = y * width + x;
      const threshold = thresholds[(y % matrixSize) * matrixSize + x % matrixSize] ?? 0.5;
      const dx = x - center;
      const texture = grain(x, y);
      const distanceFromStar = Math.hypot(dx, y - 28);
      const skyGlow = Math.max(0, 1 - Math.hypot(dx / 104, (y - 109) / 135));
      let ramp: Ramp = night;
      let light = 0.024 + 0.55 * skyGlow ** 1.7 + 0.19 * Math.max(0, 1 - distanceFromStar / 24);
      let strength = 0;
      let phase = y * 0.08 - dx * 0.075;

      if (y < 175 && texture > 0.995) {
        light += 0.34;
      }

      const hill = 168 + 10 * Math.sin(x * 0.027) - 6 * Math.cos(x * 0.051);
      const bank = 191 + 7 * Math.sin(x * 0.039 + 0.6);
      if (y > hill) {
        ramp = snow;
        light = 0.115 + 0.13 * Math.sin(x * 0.017 + y * 0.055) ** 2;
      }
      if (y > bank) {
        ramp = snow;
        const shadow = Math.exp(-((dx / 44) ** 2 + ((y - 196) / 6) ** 2));
        const drift = Math.sin(y * 0.29 + x * 0.068 + Math.cos(x * 0.031) * 2);
        light = 0.26 + 0.18 * skyGlow + 0.08 * drift + 0.06 * texture - 0.25 * shadow;
      }

      if (y > 165 && y < 198 - Math.abs(dx) * 0.22 && Math.abs(dx + 1) < 5 + (y - 165) * 0.11) {
        ramp = bark;
        light = 0.59 - dx * 0.037 + 0.14 * Math.cos(dx * 2.2) + 0.13 * texture;
      }

      for (const [top, bottom, span, offset] of tiers) {
        const fromCenter = Math.abs(dx - offset);
        const spread = Math.max(0, (y - top) / (bottom - top));
        const edge = span * spread ** 1.23 + 2.4 * Math.sin(y * 0.6 + x * 0.42) + texture;
        const hem = bottom - 10 * (1 - fromCenter / span) + 1.8 * Math.sin(x * 0.75 + top);
        if (y < top || y > hem || fromCenter > edge || fromCenter > span + 1) {
          continue;
        }

        ramp = fir;
        const needles = Math.sin((y - fromCenter * 0.46) * 0.79 + Math.sin(x * 0.19 + top) * 1.6);
        const edgeLight = Math.max(0, 1 - (edge - fromCenter) / 6);
        const underside = Math.max(0, 1 - (hem - y) / 9);
        light = 0.36 + 0.14 * needles + 0.12 * texture + 0.12 * edgeLight - 0.25 * underside;
        light += 0.13 * Math.cos((dx + 9) * 0.042);
        strength = 0.12 * (0.35 + 0.65 * (1 - underside));

        if (edgeLight > 0.53 && needles + texture > 0.86) {
          light += 0.21 * edgeLight;
        }

        for (const [row, radius, slant] of ribbons) {
          const fall = 6 * (1 - (dx / radius) ** 2);
          const distance = Math.abs(y - (row + fall + dx * slant));
          if (Math.abs(dx) < radius && distance < 2.7) {
            light += 0.19 * (1 - distance / 2.7);
            if (distance < 0.92 + 0.32 * texture) {
              ramp = gold;
              light = 0.29 + 0.36 * texture + 0.18 * (1 - distance);
              strength = 0.19;
              phase = dx * 0.086 - row * 0.06;
            }
          }
        }
        break;
      }

      for (const [cx, cy, radius, color] of ornaments) {
        const ox = x - cx;
        const oy = y - cy;
        const distance = Math.hypot(ox, oy);
        if (ox === 0 && oy === -Math.ceil(radius)) {
          ramp = gold;
          light = 0.64;
        } else if (distance < radius) {
          ramp = color;
          light = 0.53 + 0.28 * (1 - distance / radius) - (ox + oy) * 0.065;
          strength = 0.19;
          phase = cx * 0.17 + cy * 0.09;
        }
      }

      const starY = Math.abs(y - 27);
      const starX = Math.abs(dx);
      const onStar = starX / 2.1 + starY / 11 <= 1 || starX / 8 + starY / 1.9 <= 1;
      const diagonal = starX + starY <= 8 && Math.abs(starX - starY) <= 0.65;
      if (onStar || diagonal) {
        ramp = gold;
        light = 1 - (starX + starY) * 0.054;
        strength = 0.13;
        phase = 0;
      } else if (distanceFromStar < 15 && ramp === night && texture + threshold > 1.6) {
        ramp = gold;
        light = 0.4 - distanceFromStar * 0.014;
        strength = 0.1;
      }

      paint(still, cell, ramp, light, threshold);
      if (strength > 0 && shimmer > 0) {
        moving.push({ cell, ramp, light, phase, strength: strength * shimmer, threshold });
      }
    }
  }

  const flakes = Array.from({ length: snowflakes }, (_, i) => ({
    x: grain(i, 17) * (width - 12) + 6,
    y: grain(i, 29) * height,
    phase: grain(i, 41) * turn,
    speed: i % 12 === 0 ? 2 : 1,
    bright: grain(i, 53),
  }));

  /**
   * Re-quantizes the illuminated cells and places the falling snow for this frame.
   */
  return (frame) => {
    const progress = frame / frameCount;
    const time = progress * turn;
    image.data.set(still);

    for (const { cell, ramp, light, phase, strength, threshold } of moving) {
      const pulse = Math.sin(time - phase) * 0.8 + Math.sin(time * 2 + phase) * 0.2;
      paint(image.data, cell, ramp, light + strength * pulse, threshold);
    }

    for (const flake of flakes) {
      const x = Math.round(flake.x + Math.sin(time + flake.phase) * 3);
      const y = Math.floor((flake.y + progress * height * flake.speed) % height);
      const fade = Math.min(1, y / 18, (height - y) / 18);
      const light = fade * (0.37 + flake.bright * 0.53);
      if (light > 0.24) {
        paint(image.data, y * width + x, snow, light, 0.5);
      }
    }
    context.putImageData(image, 0, 0);
  };
}
