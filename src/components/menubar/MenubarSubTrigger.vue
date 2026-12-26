<script setup lang="ts">
/**
 * The item that opens a submenu, by hover, click or the right arrow key. It ends with a chevron;
 * the desktop themes draw their own arrow in its place. `inset` lines it up with the rows that
 * have an icon or a check.
 */
import { ChevronRight } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { MenubarSubTriggerProps } from 'reka-ui'
import { MenubarSubTrigger, useForwardProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { dropdownMenuSubTriggerClasses } from '../dropdown-menu/DropdownMenuSubTrigger'

const props = defineProps<
  MenubarSubTriggerProps & { class?: HTMLAttributes['class'], inset?: boolean }
>()

const delegatedProps = reactiveOmit(props, 'class', 'inset')

const forwarded = useForwardProps(delegatedProps)
</script>

<template>
  <MenubarSubTrigger
    data-slot="menubar-sub-trigger"
    :data-inset="inset ? '' : undefined"
    v-bind="forwarded"
    :class="cn(dropdownMenuSubTriggerClasses, props.class)"
  >
    <slot />
    <ChevronRight
      data-slot="menubar-sub-arrow"
      class="ml-auto"
    />
  </MenubarSubTrigger>
</template>
