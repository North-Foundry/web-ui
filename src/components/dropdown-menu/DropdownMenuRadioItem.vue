<script setup lang="ts">
/**
 * One choice of a radio group in the menu. With the `segment` appearance, put an icon in the
 * slot and an `aria-label` on the item. Segments stay menu items, so arrow keys reach them; a
 * toggle group inside a menu would be out of keyboard reach, as the menu traps Tab.
 */
import { Circle } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { DropdownMenuRadioItemEmits, DropdownMenuRadioItemProps } from 'reka-ui'
import { DropdownMenuItemIndicator, DropdownMenuRadioItem, useForwardPropsEmits } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import {
  type DropdownMenuRadioItemVariants,
  dropdownMenuRadioItemVariants
} from './DropdownMenuRadioItem'

const props = defineProps<
  DropdownMenuRadioItemProps & {
    class?: HTMLAttributes['class'],
    appearance?: DropdownMenuRadioItemVariants['appearance']
  }
>()
const emits = defineEmits<DropdownMenuRadioItemEmits>()

const delegatedProps = reactiveOmit(props, 'class', 'appearance')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <DropdownMenuRadioItem
    data-slot="dropdown-menu-radio-item"
    :data-appearance="appearance ?? 'row'"
    v-bind="forwarded"
    :class="cn(dropdownMenuRadioItemVariants({ appearance }), props.class)"
  >
    <span
      v-if="appearance !== 'segment'"
      data-slot="dropdown-menu-radio-indicator"
      class="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center"
    >
      <DropdownMenuItemIndicator>
        <Circle
          data-slot="dropdown-menu-radio-dot"
          class="size-2 fill-current"
        />
      </DropdownMenuItemIndicator>
    </span>
    <slot />
  </DropdownMenuRadioItem>
</template>
