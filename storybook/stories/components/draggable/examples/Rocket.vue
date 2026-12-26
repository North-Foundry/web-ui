<script setup lang="ts">
/**
 * A rocket whose hull fills with its load. `launch` sends it up and brings the next one to the pad.
 */
import { nextTick, ref, useId } from 'vue'

const props = defineProps<{
  /** How full the hull is, from 0 to 1. */
  level: number
}>()

const HULL = 'M32 4 C44 16 48 32 48 48 V92 H16 V48 C16 32 20 16 32 4 Z'
const hull = useId()
const rocket = ref<SVGSVGElement>()
const burning = ref(false)

/** From lift-off until the next rocket stands on the pad; the level then changes at once. */
const away = ref(false)

/**
 * Flies the rocket off, calls `delivered` once it is out of sight and rolls in the next one, empty.
 * With reduced motion the load is simply delivered.
 */
async function launch(delivered: () => void): Promise<void> {
  const element = rocket.value
  if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    delivered()
    return
  }

  away.value = true
  burning.value = true
  await element.animate(
    [
      { transform: 'translate(0, 0)' },
      { transform: 'translate(-1px, 1px)', offset: 0.08 },
      { transform: 'translate(1px, 0)', offset: 0.16 },
      { transform: 'translate(-1px, 1px)', offset: 0.24 },
      { transform: 'translate(0, 0)', offset: 0.32, easing: 'cubic-bezier(0.6, 0, 0.9, 0.4)' },
      { transform: 'translate(0, -400%)' }
    ],
    { duration: 1600, fill: 'forwards' }
  ).finished

  burning.value = false
  delivered()
  await nextTick()
  element.getAnimations().forEach((animation) => animation.cancel())
  await element.animate(
    [{ transform: 'translateY(30%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
    { duration: 400, easing: 'ease-out' }
  ).finished
  away.value = false
}

defineExpose({ launch })
</script>

<template>
  <svg
    ref="rocket"
    viewBox="0 0 64 128"
    class="h-36 overflow-visible"
    aria-hidden="true"
  >
    <defs>
      <clipPath :id="hull"><path :d="HULL" /></clipPath>
    </defs>
    <path
      v-if="burning"
      d="M22 100 C22 112 28 118 32 128 C36 118 42 112 42 100 Z"
      class="animate-pulse fill-destructive"
    />
    <path
      d="M16 64 L4 88 V98 L16 92 Z M48 64 L60 88 V98 L48 92 Z"
      class="fill-muted-foreground"
    />
    <rect
      x="24"
      y="92"
      width="16"
      height="8"
      class="fill-muted-foreground"
    />
    <path
      :d="HULL"
      class="fill-muted"
    />
    <g :clip-path="`url(#${hull})`">
      <rect
        x="16"
        y="4"
        width="32"
        height="88"
        class="fill-primary"
        :class="!away && 'transition-transform duration-500 ease-out'"
        :style="{ transform: `translateY(${(1 - props.level) * 88}px)` }"
      />
    </g>
    <path
      :d="HULL"
      class="fill-none stroke-foreground stroke-2"
    />
    <circle
      cx="32"
      cy="38"
      r="7"
      class="fill-background stroke-foreground stroke-2"
    />
  </svg>
</template>
