<script setup lang="ts">
/**
 * The tooltip's label, teleported to `body` beside its trigger. It wraps itself in the trigger's
 * scheme class, so a tooltip opened from a `.paper` band is a paper one.
 */
import { reactiveOmit } from '@vueuse/core'
import type { TooltipContentEmits, TooltipContentProps } from 'reka-ui'
import {
  TooltipArrow,
  TooltipContent,
  TooltipPortal,
  injectTooltipRootContext,
  useForwardPropsEmits
} from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { useExposedLayer } from '../../lib/layer'
import { useScheme } from '../../lib/scheme'
import { cn } from '../../lib/utils'
import { tooltipArrowClasses, tooltipContentClasses } from './TooltipContent'

defineOptions({
  inheritAttrs: false
})

const props = withDefaults(defineProps<TooltipContentProps & { class?: HTMLAttributes['class'] }>(), {
  sideOffset: 4
})
const emits = defineEmits<TooltipContentEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)

const rootContext = injectTooltipRootContext()
const scheme = useScheme(rootContext.trigger, rootContext.open)
useExposedLayer('layer')
</script>

<template>
  <TooltipPortal>
    <div
      ref="layer"
      :class="scheme"
      class="contents"
    >
      <TooltipContent
        data-slot="tooltip-content"
        v-bind="{ ...$attrs, ...forwarded }"
        :class="cn(tooltipContentClasses, props.class)"
      >
        <slot />
        <TooltipArrow
          data-slot="tooltip-arrow"
          :class="tooltipArrowClasses"
        />
      </TooltipContent>
    </div>
  </TooltipPortal>
</template>
