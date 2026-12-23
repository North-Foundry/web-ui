<script setup lang="ts">
/**
 * A balance over time: one line with a dithered fill that thins out towards the foot. Moving the
 * pointer over it marks the nearest point and reports it, so the screen can show its value.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { type BalancePoint, formatBalance } from './ledger';

const props = defineProps<{ points: BalancePoint[] }>();
const emit = defineEmits<{ inspect: [point: BalancePoint | null] }>();

const HEIGHT = 104;
/** The side of a grain, and the room kept above and below the line. */
const GRAIN = 2;
const HEADROOM = 15;
const FOOTROOM = 29;

/** The 8 by 8 Bayer matrix, whose thresholds spread the grains evenly. */
const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60,
  28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47,
  7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];

const frame = ref<HTMLElement | null>(null);
const width = ref(640);
const active = ref<number | null>(null);
let observer: ResizeObserver | undefined;

/** The height of every point, the highest balance at the top. */
const heights = computed(() => {
  const values = props.points.map((point) => point.value);
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  return values.map(
    (value) => HEIGHT - FOOTROOM - ((value - low) / span) * (HEIGHT - FOOTROOM - HEADROOM),
  );
});

/**
 * The line's height at a horizontal position: a curve that passes through every point.
 */
function lineAt(x: number): number {
  const y = heights.value;
  const last = y.length - 1;
  const place = Math.min(last, Math.max(0, (x / width.value) * last));
  const index = Math.min(last - 1, Math.floor(place));
  const t = place - index;
  const a = y[Math.max(0, index - 1)];
  const b = y[index];
  const c = y[index + 1];
  const d = y[Math.min(last, index + 2)];
  const curve =
    b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  return Math.min(HEIGHT - GRAIN, Math.max(GRAIN, curve));
}

const line = computed(() => {
  const steps = Math.ceil(width.value / 4);
  return Array.from({ length: steps + 1 }, (_, step) => {
    const x = Math.min(width.value, step * 4);
    return `${step ? 'L' : 'M'}${x} ${lineAt(x).toFixed(1)}`;
  }).join('');
});

/** The fill's grains as one path, dense under the line and sparse at the foot. */
const grains = computed(() => {
  let path = '';
  for (let column = 0; column * GRAIN < width.value; column += 1) {
    const x = column * GRAIN;
    const top = lineAt(x);
    for (let row = Math.ceil(top / GRAIN); row * GRAIN < HEIGHT; row += 1) {
      const depth = Math.min(1, (row * GRAIN - top) / (HEIGHT * 1.02 - top));
      const density = 0.62 * (1 - depth) ** 1.2;
      if (density > (BAYER[(row % 8) * 8 + (column % 8)] + 0.5) / 64) {
        path += `M${x} ${row * GRAIN}h${GRAIN}v${GRAIN}h-${GRAIN}z`;
      }
    }
  }
  return path;
});

const marker = computed(() =>
  active.value === null
    ? null
    : {
        x: (active.value / (props.points.length - 1)) * width.value,
        y: heights.value[active.value],
      },
);

const summary = computed(() => {
  const first = props.points[0];
  const last = props.points[props.points.length - 1];
  const from = `${formatBalance(first.value)} (${first.label})`;
  return `Balance from ${from} to ${formatBalance(last.value)} (${last.label})`;
});

/**
 * Marks the point nearest to the pointer and reports it.
 */
function inspect(event: PointerEvent): void {
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
  active.value = Math.round(share * (props.points.length - 1));
  emit('inspect', props.points[active.value]);
}

/**
 * Takes the mark away.
 */
function leave(): void {
  active.value = null;
  emit('inspect', null);
}

watch(() => props.points, leave);

onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    width.value = Math.max(1, Math.round(entry.contentRect.width));
  });
  if (frame.value) {
    observer.observe(frame.value);
  }
});

onBeforeUnmount(() => {
  observer?.disconnect();
});
</script>

<template>
  <div
    ref="frame"
    class="touch-pan-y text-signal"
    @pointermove="inspect"
    @pointerdown="inspect"
    @pointerleave="leave"
  >
    <svg
      role="img"
      :aria-label="summary"
      :viewBox="`0 0 ${width} ${HEIGHT}`"
      :height="HEIGHT"
      class="block w-full overflow-visible"
    >
      <path :d="grains" fill="currentColor" shape-rendering="crispEdges" />
      <path :d="line" fill="none" stroke="currentColor" stroke-width="2" />
      <circle
        v-if="marker"
        :cx="marker.x"
        :cy="marker.y"
        r="5"
        stroke-width="2"
        class="fill-foreground stroke-card"
      />
    </svg>
  </div>
</template>
