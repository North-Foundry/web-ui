<script setup lang="ts">
/**
 * The item that opens a submenu, by hover, click or the right arrow key. It ends with a chevron;
 * the Windows XP and Vista themes draw their own arrow in its place. `inset` lines it up with the
 * rows that have an icon or a check.
 */
import { ChevronRight } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { DropdownMenuSubTriggerProps } from 'reka-ui'
import { DropdownMenuSubTrigger, useForwardProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { dropdownMenuSubTriggerClasses } from './DropdownMenuSubTrigger'

const props = defineProps<
  DropdownMenuSubTriggerProps & { class?: HTMLAttributes['class'], inset?: boolean }
>()

const delegatedProps = reactiveOmit(props, 'class', 'inset')

const forwarded = useForwardProps(delegatedProps)
</script>

<template>
  <DropdownMenuSubTrigger
    data-slot="dropdown-menu-sub-trigger"
    :data-inset="inset ? '' : undefined"
    v-bind="forwarded"
    :class="cn(dropdownMenuSubTriggerClasses, props.class)"
  >
    <slot />
    <ChevronRight
      data-slot="dropdown-menu-sub-arrow"
      class="ml-auto"
    />
  </DropdownMenuSubTrigger>
</template>
