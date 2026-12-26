<script setup lang="ts">
/**
 * The ident before the mailbox: rings open from the middle, the word lights up and comes near. It is
 * decoration, hidden from screen readers; a click or any key skips it.
 */
import { onBeforeUnmount, onMounted } from 'vue'

import IdentWord from './IdentWord.vue'

const emit = defineEmits<{
  /** The ident is over, or was skipped. */
  end: []
}>()

/** Milliseconds on screen: the rings, the word, and the word coming near. */
const length = 3500

const rings = [
  { radius: 145, colour: 'var(--id-stripe-1)' },
  { radius: 165, colour: 'var(--id-stripe-2)' },
  { radius: 185, colour: 'var(--id-stripe-3)' },
  { radius: 205, colour: 'var(--id-stripe-4)' }
]

let timer: ReturnType<typeof setTimeout> | undefined

/**
 * Ends the ident at a key, whichever it is.
 */
function skip(): void {
  emit('end')
}

onMounted(() => {
  timer = setTimeout(skip, length)
  window.addEventListener('keydown', skip)
})

onBeforeUnmount(() => {
  clearTimeout(timer)
  window.removeEventListener('keydown', skip)
})
</script>

<template>
  <div
    aria-hidden="true"
    class="
      dark grid min-h-dvh cursor-pointer place-items-center overflow-clip bg-background
      text-foreground
    "
    @click="skip"
  >
    <svg
      viewBox="-40 -140 440 430"
      class="near w-[min(28rem,70vw)] overflow-visible"
    >
      <defs>
        <!-- The rings leave a band free for the word. -->
        <mask
          id="ident-band"
          maskUnits="userSpaceOnUse"
          x="-60"
          y="-160"
          width="480"
          height="470"
        >
          <path
            fill="#fff"
            d="M-60-160H420V-14H-60zM-60 160H420V310H-60z"
          />
        </mask>
      </defs>
      <g
        mask="url(#ident-band)"
        fill="none"
        stroke-width="7"
      >
        <circle
          v-for="(ring, index) in rings"
          :key="ring.radius"
          class="ring-open"
          cx="173"
          cy="75"
          :r="ring.radius"
          :stroke="ring.colour"
          :style="{ animationDelay: `${300 + index * 100}ms` }"
        />
      </g>
      <IdentWord class="light" />
    </svg>
  </div>
</template>

<style scoped>
.near {
  filter: var(--id-halo);
  animation: near 0.9s 2.7s ease-in forwards;
}

.ring-open {
  transform-origin: 173px 75px;
  animation: ring-open 1.3s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.light {
  animation: light 0.9s 1.4s both;
}

@keyframes near {
  to {
    scale: 1.35;
  }
}

@keyframes ring-open {
  from {
    opacity: 0;
    scale: 0;
  }
}

@keyframes light {
  from {
    filter: brightness(4) blur(14px);
    opacity: 0;
  }
}
</style>
