<script setup lang="ts">
/**
 * The main button of a row, or with `as-child` a link styled as one. `is-active` marks the page on
 * screen. The label is its last `<span>`; `tooltip` repeats it beside the icon rail, which has no
 * room for it.
 */
import type { PrimitiveProps } from 'reka-ui'
import { Primitive } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip'
import { type SidebarMenuButtonVariants, sidebarMenuButtonVariants } from './SidebarMenuButton'
import { useSidebar } from './SidebarProvider'

interface Props extends PrimitiveProps {
  variant?: SidebarMenuButtonVariants['variant'],
  size?: SidebarMenuButtonVariants['size'],
  isActive?: boolean,
  tooltip?: string,
  class?: HTMLAttributes['class']
}

defineOptions({
  inheritAttrs: false
})

const props = withDefaults(defineProps<Props>(), {
  as: 'button',
  variant: 'default',
  size: 'default'
})

const { isMobile, state } = useSidebar()
</script>

<template>
  <Tooltip :disabled="!tooltip || state !== 'collapsed' || isMobile">
    <TooltipTrigger as-child>
      <Primitive
        data-slot="sidebar-menu-button"
        data-sidebar="menu-button"
        :data-size="size"
        :data-active="isActive || undefined"
        :as="as"
        :as-child="asChild"
        :class="cn(sidebarMenuButtonVariants({ variant, size }), props.class)"
        v-bind="$attrs"
      >
        <slot />
      </Primitive>
    </TooltipTrigger>
    <TooltipContent
      side="right"
      align="center"
    >
      {{ tooltip }}
    </TooltipContent>
  </Tooltip>
</template>
