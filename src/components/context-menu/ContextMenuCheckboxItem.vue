<script setup lang="ts">
/**
 * An option in the menu that turns on and off, such as showing a toolbar. Bind it with
 * `v-model`; prevent its `select` event to keep the menu open while the user flips several.
 */
import { Check } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { ContextMenuCheckboxItemEmits, ContextMenuCheckboxItemProps } from 'reka-ui'
import { ContextMenuCheckboxItem, ContextMenuItemIndicator, useForwardPropsEmits } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import {
  dropdownMenuCheckboxIndicatorClasses,
  dropdownMenuCheckboxItemClasses
} from '../dropdown-menu/DropdownMenuCheckboxItem'

const props = defineProps<ContextMenuCheckboxItemProps & { class?: HTMLAttributes['class'] }>()
const emits = defineEmits<ContextMenuCheckboxItemEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <ContextMenuCheckboxItem
    data-slot="context-menu-checkbox-item"
    v-bind="forwarded"
    :class="cn(dropdownMenuCheckboxItemClasses, props.class)"
  >
    <span
      data-slot="context-menu-checkbox-indicator"
      :class="dropdownMenuCheckboxIndicatorClasses"
    >
      <ContextMenuItemIndicator>
        <Check
          data-slot="context-menu-check"
          class="size-4"
        />
      </ContextMenuItemIndicator>
    </span>
    <slot />
  </ContextMenuCheckboxItem>
</template>
