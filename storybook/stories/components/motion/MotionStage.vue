<script setup lang="ts">
/**
 * One cover that `Motion` takes away from its disc and puts back.
 */
import { ref, watch } from 'vue'

import { Motion, type MotionEffect } from '@north-foundry/web-ui'

import RecordCover from '../view-stack/RecordCover.vue'
import type { CoverArt } from '../view-stack/records'
import RecordDisc from './RecordDisc.vue'

/** How long the disc stays in sight before the cover comes back, in milliseconds. */
const PAUSE = 250

const props = defineProps<{ enter: MotionEffect, leave: MotionEffect, art: CoverArt }>()

const shown = ref(true)
let comingBack = false

/**
 * Takes the cover away and then puts it back, to see both effects.
 */
function play(): void {
  comingBack = shown.value
  shown.value = !shown.value
}

/**
 * Takes the cover away, or puts it back, and leaves it there.
 */
function toggle(): void {
  comingBack = false
  shown.value = !shown.value
}

/**
 * Puts back a cover that has gone, if it is meant to return.
 */
function onEnd(): void {
  setTimeout(() => {
    if (comingBack) {
      comingBack = false
      shown.value = true
    }
  }, PAUSE)
}

// A new effect shows itself as soon as it is chosen.
watch(() => [props.enter, props.leave], play)

defineExpose({ play, toggle, shown })
</script>

<template>
  <div class="relative aspect-square overflow-clip rounded bg-muted">
    <RecordDisc class="absolute inset-0 size-full" />
    <Motion
      :enter="enter"
      :leave="leave"
      @end="onEnd"
    >
      <RecordCover
        v-if="shown"
        :art="art"
        class="relative w-full"
      />
    </Motion>
  </div>
</template>
