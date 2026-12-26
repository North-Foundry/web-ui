<script setup lang="ts">
/**
 * What the collapsible shows while it is open. Classes go to the panel inside the sliding part, so
 * padding does not disturb the animation.
 */
import { reactiveOmit } from '@vueuse/core'
import type { CollapsibleContentProps } from 'reka-ui'
import { CollapsibleContent } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { collapsibleContentClasses } from './CollapsibleContent'

const props = defineProps<CollapsibleContentProps & { class?: HTMLAttributes['class'] }>()

const delegatedProps = reactiveOmit(props, 'class')
</script>

<template>
  <CollapsibleContent
    data-slot="collapsible-content"
    v-bind="delegatedProps"
    :class="collapsibleContentClasses"
  >
    <div
      data-slot="collapsible-panel"
      :class="cn('pt-3', props.class)"
    >
      <slot />
    </div>
  </CollapsibleContent>
</template>
