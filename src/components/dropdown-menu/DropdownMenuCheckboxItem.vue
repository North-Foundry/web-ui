<script setup lang="ts">
/**
 * An option in the menu that turns on and off, such as showing a toolbar. Bind it with
 * `v-model`; prevent its `select` event to keep the menu open while the user flips several.
 */
import { Check } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { DropdownMenuCheckboxItemEmits, DropdownMenuCheckboxItemProps } from 'reka-ui'
import { DropdownMenuCheckboxItem, DropdownMenuItemIndicator, useForwardPropsEmits } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import {
  dropdownMenuCheckboxIndicatorClasses,
  dropdownMenuCheckboxItemClasses
} from './DropdownMenuCheckboxItem'

const props = defineProps<DropdownMenuCheckboxItemProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<DropdownMenuCheckboxItemEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <DropdownMenuCheckboxItem
    data-slot="dropdown-menu-checkbox-item"
    v-bind="forwarded"
    :class="cn(dropdownMenuCheckboxItemClasses, props.class)"
  >
    <span
      data-slot="dropdown-menu-checkbox-indicator"
      :class="dropdownMenuCheckboxIndicatorClasses"
    >
      <DropdownMenuItemIndicator>
        <Check
          data-slot="dropdown-menu-check"
          class="size-4"
        />
      </DropdownMenuItemIndicator>
    </span>
    <slot />
  </DropdownMenuCheckboxItem>
</template>
