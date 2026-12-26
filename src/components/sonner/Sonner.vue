<script setup lang="ts">
/**
 * Where toasts appear: place one `Toaster` in the app and call `toast()` anywhere. It wraps
 * vue-sonner's toaster with the theme's look: Lucide icons, the error icon in the destructive
 * colour, the package's spinner while a toast loads, and the classes in `Sonner.ts` on every part.
 * The list inherits the page's font, which vue-sonner's stylesheet replaces with the system's.
 * A spread stack stays open while the pointer is over it, also where a toast has just gone.
 * The Windows XP and Vista themes redraw the toasts as their notification balloons.
 *
 * Toasts take the scheme of the band the toaster sits in, so a toaster inside `.paper` shows paper
 * toasts. Give a toaster an `id` and pass the same `toasterId` to `toast()` to aim at it.
 */
import { CircleCheck, CircleX, Info, TriangleAlert, X } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { ToasterProps } from 'vue-sonner'
import { Toaster } from 'vue-sonner'
import { computed } from 'vue'

import { cn } from '../../lib/utils'
import { Spinner } from '../spinner'
import { toastClasses } from './Sonner'
import { useStackHover } from './useStackHover'

const props = withDefaults(defineProps<ToasterProps>(), {
  position: 'bottom-right'
})

const { onMouseleave } = useStackHover()

const delegatedProps = reactiveOmit(props, 'class', 'toastOptions')

/**
 * The caller's toast options over the theme's classes, each part's classes merged with the
 * caller's for that part.
 */
const toastOptions = computed(() => {
  const own = props.toastOptions ?? {}
  const classes = Object.fromEntries(
    Object.entries(toastClasses).map(([part, value]) => [
      part,
      cn(value as string, own.classes?.[part as keyof typeof toastClasses])
    ])
  )
  return { ...own, classes: { ...own.classes, ...classes } }
})
</script>

<template>
  <Toaster
    data-slot="toaster"
    v-bind="delegatedProps"
    :class="cn('toaster group font-[inherit]', props.class)"
    :toast-options="toastOptions"
    @mouseleave="onMouseleave"
  >
    <template #success-icon>
      <CircleCheck
        class="size-4"
        aria-hidden="true"
      />
    </template>
    <template #info-icon>
      <Info
        class="size-4"
        aria-hidden="true"
      />
    </template>
    <template #warning-icon>
      <TriangleAlert
        class="size-4"
        aria-hidden="true"
      />
    </template>
    <template #error-icon>
      <CircleX
        class="size-4 text-destructive"
        aria-hidden="true"
      />
    </template>
    <template #loading-icon>
      <Spinner size="md" />
    </template>
    <template #close-icon>
      <X
        class="size-3"
        aria-hidden="true"
      />
    </template>
  </Toaster>
</template>
