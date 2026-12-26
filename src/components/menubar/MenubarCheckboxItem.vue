<script setup lang="ts">
/**
 * An option in the menu that turns on and off, such as showing a toolbar. Bind it with
 * `v-model`; prevent its `select` event to keep the menu open while the user flips several.
 */
import { Check } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { MenubarCheckboxItemEmits, MenubarCheckboxItemProps } from 'reka-ui'
import { MenubarCheckboxItem, MenubarItemIndicator, useForwardPropsEmits } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import {
  dropdownMenuCheckboxIndicatorClasses,
  dropdownMenuCheckboxItemClasses
} from '../dropdown-menu/DropdownMenuCheckboxItem'

const props = defineProps<MenubarCheckboxItemProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<MenubarCheckboxItemEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <MenubarCheckboxItem
    data-slot="menubar-checkbox-item"
    v-bind="forwarded"
    :class="cn(dropdownMenuCheckboxItemClasses, props.class)"
  >
    <span
      data-slot="menubar-checkbox-indicator"
      :class="dropdownMenuCheckboxIndicatorClasses"
    >
      <MenubarItemIndicator>
        <Check
          data-slot="menubar-check"
          class="size-4"
        />
      </MenubarItemIndicator>
    </span>
    <slot />
  </MenubarCheckboxItem>
</template>
