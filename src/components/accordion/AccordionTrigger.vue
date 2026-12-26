<script setup lang="ts">
/**
 * The heading of a section, a button that opens and closes it. The `icon` slot replaces the
 * chevron.
 */
import { ChevronDown } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { AccordionTriggerProps } from 'reka-ui'
import { AccordionHeader, AccordionTrigger } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { accordionIconClasses, accordionTriggerClasses } from './AccordionTrigger'

const props = defineProps<AccordionTriggerProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')
</script>

<template>
  <AccordionHeader
    data-slot="accordion-header"
    class="flex"
  >
    <AccordionTrigger
      data-slot="accordion-trigger"
      v-bind="delegatedProps"
      :class="cn(accordionTriggerClasses, props.class)"
    >
      <slot />
      <slot name="icon">
        <ChevronDown
          data-slot="accordion-icon"
          :class="accordionIconClasses"
        />
      </slot>
    </AccordionTrigger>
  </AccordionHeader>
</template>
