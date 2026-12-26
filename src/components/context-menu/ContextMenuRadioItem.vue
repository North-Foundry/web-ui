<script setup lang="ts">
/**
 * One choice of a radio group in the menu, with a dot in the gutter while it is chosen.
 */
import { Circle } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { ContextMenuRadioItemEmits, ContextMenuRadioItemProps } from 'reka-ui'
import { ContextMenuItemIndicator, ContextMenuRadioItem, useForwardPropsEmits } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { dropdownMenuRadioItemVariants } from '../dropdown-menu/DropdownMenuRadioItem'

const props = defineProps<ContextMenuRadioItemProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<ContextMenuRadioItemEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <ContextMenuRadioItem
    data-slot="context-menu-radio-item"
    v-bind="forwarded"
    :class="cn(dropdownMenuRadioItemVariants(), props.class)"
  >
    <span
      data-slot="context-menu-radio-indicator"
      class="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center"
    >
      <ContextMenuItemIndicator>
        <Circle
          data-slot="context-menu-radio-dot"
          class="size-2 fill-current"
        />
      </ContextMenuItemIndicator>
    </span>
    <slot />
  </ContextMenuRadioItem>
</template>
