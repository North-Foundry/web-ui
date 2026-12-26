<script setup lang="ts">
/**
 * One choice of a radio group in the menu, with a dot in the gutter while it is chosen.
 */
import { Circle } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { MenubarRadioItemEmits, MenubarRadioItemProps } from 'reka-ui'
import { MenubarItemIndicator, MenubarRadioItem, useForwardPropsEmits } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { dropdownMenuRadioItemVariants } from '../dropdown-menu/DropdownMenuRadioItem'

const props = defineProps<MenubarRadioItemProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<MenubarRadioItemEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <MenubarRadioItem
    data-slot="menubar-radio-item"
    v-bind="forwarded"
    :class="cn(dropdownMenuRadioItemVariants(), props.class)"
  >
    <span
      data-slot="menubar-radio-indicator"
      class="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center"
    >
      <MenubarItemIndicator>
        <Circle
          data-slot="menubar-radio-dot"
          class="size-2 fill-current"
        />
      </MenubarItemIndicator>
    </span>
    <slot />
  </MenubarRadioItem>
</template>
