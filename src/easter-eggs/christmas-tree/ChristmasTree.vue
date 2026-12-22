<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import { Button } from '../../components/button';
import {
  christmasTreeDefaults,
  createChristmasTree,
  frameCount,
  height,
  width,
  type ChristmasTreeProps,
} from './ChristmasTree';

const props = withDefaults(defineProps<ChristmasTreeProps>(), christmasTreeDefaults);
const emit = defineEmits<{ 'update:paused': [paused: boolean] }>();

const canvas = ref<HTMLCanvasElement>();
const playing = ref(false);
const cycleDuration = computed(() => Math.max(0.25, props.duration) * 1000);
const cycleFrames = computed(() => Math.max(1, Math.round(cycleDuration.value * props.frameRate / 1000)));
let render: ReturnType<typeof createChristmasTree> | undefined;
let preference: MediaQueryList | undefined;
let animation = 0;
let frame = 0;
let startedAt = 0;

/**
 * Samples the loop at the selected frame rate independently of the display refresh rate.
 */
function tick(now: number) {
  const elapsed = Math.max(0, now - startedAt);
  const step = Math.floor(elapsed * cycleFrames.value / cycleDuration.value) % cycleFrames.value;
  const next = step * frameCount / cycleFrames.value;
  if (next !== frame) {
    frame = next;
    render?.(frame);
  }
  animation = requestAnimationFrame(tick);
}

/**
 * Keeps the current point in the loop when playback starts or the timing changes.
 */
function syncClock() {
  startedAt = performance.now() - frame / frameCount * cycleDuration.value;
}

/**
 * Resumes from the currently displayed frame, or freezes it in place.
 */
function setPlaying(active: boolean) {
  if (!render || active === playing.value) {
    return;
  }
  playing.value = active;
  if (active) {
    syncClock();
    animation = requestAnimationFrame(tick);
  } else {
    cancelAnimationFrame(animation);
  }
}

/**
 * Reports the new pause state to callers using v-model:paused.
 */
function togglePlayback() {
  setPlaying(!playing.value);
  emit('update:paused', !playing.value);
}

/**
 * Keeps the still illustration visible when the system preference disables motion.
 */
function applyMotionPreference() {
  setPlaying(!props.paused && !preference?.matches);
}

/**
 * Rebuilds the palette and snow whenever an appearance control changes.
 */
function draw() {
  const context = canvas.value?.getContext('2d');
  if (!context) {
    return;
  }
  render = createChristmasTree(context, props);
  render(frame);
}

watch(() => [props.ditherOrder, props.shimmer, props.snowflakes], draw);
watch([cycleDuration, cycleFrames], syncClock);
watch(() => props.paused, (paused) => setPlaying(!paused));

onMounted(() => {
  draw();
  preference = matchMedia('(prefers-reduced-motion: reduce)');
  preference.addEventListener('change', applyMotionPreference);
  applyMotionPreference();
});

onUnmounted(() => {
  cancelAnimationFrame(animation);
  preference?.removeEventListener('change', applyMotionPreference);
});
</script>

<template>
  <div class="christmas-tree">
    <canvas
      ref="canvas"
      :width="width"
      :height="height"
      :style="{ maxWidth: `${size}px` }"
      role="img"
      aria-label="A snowy Christmas tree with a golden star, garlands, and colorful lights in a dithered night scene."
    />
    <Button type="button" variant="ghost" class="min-h-11 cursor-pointer" @click="togglePlayback">
      {{ playing ? 'Pause animation' : 'Play animation' }}
    </Button>
  </div>
</template>

<style scoped>
.christmas-tree {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

canvas {
  display: block;
  width: 100%;
  height: auto;
  image-rendering: pixelated;
}
</style>
