<script setup lang="ts">
/**
 * Every effect side by side, each on a cover that plays it when pressed.
 */
import { RotateCcw } from '@lucide/vue'
import { useTemplateRef } from 'vue'

import { Button, type MotionEffect } from '@north-foundry/web-ui'

import type { CoverArt } from '../view-stack/records'
import MotionStage from './MotionStage.vue'

/** The effects in pairs, one for each side or distance. */
const effects: { effect: MotionEffect, art: CoverArt, text: string }[] = [
  { effect: 'slide-start', art: 'harbour', text: 'Slides past the start side.' },
  { effect: 'slide-end', art: 'harbour', text: 'Slides past the end side.' },
  { effect: 'turn-start', art: 'foundry', text: 'Turns away like a cube, to the start.' },
  { effect: 'turn-end', art: 'foundry', text: 'Turns away like a cube, to the end.' },
  { effect: 'near', art: 'atlas', text: 'Grows towards you and fades.' },
  { effect: 'far', art: 'atlas', text: 'Shrinks away from you and fades.' },
  { effect: 'dither-start', art: 'static', text: 'Dissolves towards the start.' },
  { effect: 'dither-end', art: 'static', text: 'Dissolves towards the end.' },
  { effect: 'tube-near', art: 'tower', text: 'Shuts to a bright line that runs past you.' },
  { effect: 'tube-far', art: 'tower', text: 'Shuts to a line, then to a distant spot.' }
]

const stages = useTemplateRef<{ play: () => void }[]>('stages')

/**
 * Plays every effect at once.
 */
function playAll(): void {
  stages.value?.forEach((stage) => stage.play())
}
</script>

<template>
  <div class="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-6 p-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-heading font-medium">Ten ways to leave, and to come back</h1>
        <p class="text-control text-muted-foreground">Press a cover to take it off its record.</p>
      </div>
      <Button @click="playAll"><RotateCcw />Play all</Button>
    </div>
    <div class="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-5">
      <button
        v-for="({ effect, art, text }, index) in effects"
        :key="effect"
        type="button"
        class="flex min-w-0 flex-col gap-2 rounded text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        @click="stages?.[index]?.play()"
      >
        <MotionStage
          ref="stages"
          :art="art"
          :enter="effect"
          :leave="effect"
          class="w-full"
        />
        <span>
          <span class="block font-mono text-control">{{ effect }}</span>
          <span class="block text-micro text-muted-foreground">{{ text }}</span>
        </span>
      </button>
    </div>
  </div>
</template>
