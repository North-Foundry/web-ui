<script setup lang="ts">
/**
 * The menu's floating panel, teleported to `body`. It wraps itself in the trigger's scheme class,
 * so a menu opened on a `.paper` band opens a paper panel.
 */
import { reactiveOmit } from '@vueuse/core'
import type { ContextMenuContentEmits, ContextMenuContentProps } from 'reka-ui'
import { ContextMenuContent, ContextMenuPortal, useForwardPropsEmits } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { useExposedLayer } from '../../lib/layer'
import { cn } from '../../lib/utils'
import { contextMenuContentClasses } from './ContextMenuContent'
import { useContextMenuScheme } from './useContextMenuScheme'

defineOptions({
  inheritAttrs: false
})

const props = defineProps<ContextMenuContentProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<ContextMenuContentEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)

const scheme = useContextMenuScheme()
useExposedLayer('layer')
</script>

<template>
  <ContextMenuPortal>
    <div
      ref="layer"
      :class="scheme"
      class="contents"
    >
      <ContextMenuContent
        data-slot="context-menu-content"
        v-bind="{ ...$attrs, ...forwarded }"
        :class="cn(contextMenuContentClasses, props.class)"
      >
        <slot />
      </ContextMenuContent>
    </div>
  </ContextMenuPortal>
</template>
