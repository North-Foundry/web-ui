<script setup lang="ts">
/**
 * What a section shows while it is open. Classes go to the panel inside the sliding part, so
 * padding does not disturb the animation.
 */
import { reactiveOmit } from '@vueuse/core'
import type { AccordionContentProps } from 'reka-ui'
import { AccordionContent } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { accordionContentClasses } from './AccordionContent'

const props = defineProps<AccordionContentProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')
</script>

<template>
  <AccordionContent
    data-slot="accordion-content"
    v-bind="delegatedProps"
    :class="accordionContentClasses"
  >
    <div
      data-slot="accordion-panel"
      :class="cn('pt-0 pb-4', props.class)"
    >
      <slot />
    </div>
  </AccordionContent>
</template>
