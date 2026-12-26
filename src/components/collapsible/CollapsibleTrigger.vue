<script setup lang="ts">
/**
 * The control that opens and closes the content: a line of text after a chevron, which the `icon`
 * slot replaces. Pass `as-child` to make your own control the trigger.
 *
 * Like the popover's trigger, with `as-child` it adds no styles and leaves the child's own
 * `data-slot` in place, so a button keeps the slot the themes find it by.
 */
import { ChevronRight } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { CollapsibleTriggerProps } from 'reka-ui'
import { CollapsibleTrigger } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { collapsibleIconClasses, collapsibleTriggerClasses } from './CollapsibleTrigger'

const props = defineProps<CollapsibleTriggerProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')
</script>

<template>
  <CollapsibleTrigger
    v-if="props.asChild"
    v-bind="delegatedProps"
    :class="props.class"
  >
    <slot />
  </CollapsibleTrigger>
  <CollapsibleTrigger
    v-else
    data-slot="collapsible-trigger"
    v-bind="delegatedProps"
    :class="cn(collapsibleTriggerClasses, props.class)"
  >
    <slot name="icon">
      <ChevronRight
        data-slot="collapsible-icon"
        :class="collapsibleIconClasses"
      />
    </slot>
    <slot />
  </CollapsibleTrigger>
</template>
