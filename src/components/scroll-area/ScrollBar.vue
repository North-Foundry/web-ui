<script setup lang="ts">
/**
 * A scroll area's drawn scroll bar, vertical unless `orientation` says otherwise. Add a horizontal
 * one inside a scroll area whose content is wider than it.
 */
import { reactiveOmit } from '@vueuse/core'
import type { ScrollAreaScrollbarProps } from 'reka-ui'
import { ScrollAreaScrollbar, ScrollAreaThumb } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import {
  scrollAreaThumbClasses,
  scrollBarClasses,
  scrollBarOrientationClasses
} from './ScrollArea'

const props = withDefaults(
  defineProps<ScrollAreaScrollbarProps & { class?: HTMLAttributes['class'] }>(),
  { orientation: 'vertical' }
)

const delegatedProps = reactiveOmit(props, 'class')
</script>

<template>
  <ScrollAreaScrollbar
    data-slot="scroll-area-scrollbar"
    v-bind="delegatedProps"
    :class="cn(scrollBarClasses, scrollBarOrientationClasses[props.orientation], props.class)"
  >
    <ScrollAreaThumb
      data-slot="scroll-area-thumb"
      :class="scrollAreaThumbClasses"
    />
  </ScrollAreaScrollbar>
</template>
