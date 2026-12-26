<script setup lang="ts">
/**
 * The panel of a submenu, teleported to `body` beside its sub-trigger. Like the menu's panel, it
 * wraps itself in the trigger's scheme class, so a submenu of a paper menu is paper too.
 */
import { reactiveOmit } from '@vueuse/core'
import type { ContextMenuSubContentEmits, ContextMenuSubContentProps } from 'reka-ui'
import { ContextMenuPortal, ContextMenuSubContent, useForwardPropsEmits } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { useExposedLayer } from '../../lib/layer'
import { cn } from '../../lib/utils'
import { contextMenuContentClasses } from './ContextMenuContent'
import { useContextMenuScheme } from './useContextMenuScheme'

defineOptions({
  inheritAttrs: false
})

const props = defineProps<ContextMenuSubContentProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<ContextMenuSubContentEmits>()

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
      <ContextMenuSubContent
        data-slot="context-menu-sub-content"
        v-bind="{ ...$attrs, ...forwarded }"
        :class="cn(contextMenuContentClasses, props.class)"
      >
        <slot />
      </ContextMenuSubContent>
    </div>
  </ContextMenuPortal>
</template>
