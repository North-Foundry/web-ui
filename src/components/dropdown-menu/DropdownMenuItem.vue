<script setup lang="ts">
/**
 * One action in the menu. Selecting it closes the menu unless the `select` event is prevented.
 * `inset` lines a row without an icon up with the rows that have one or a check.
 */
import { reactiveOmit } from '@vueuse/core';
import type { DropdownMenuItemEmits, DropdownMenuItemProps } from 'reka-ui';
import { DropdownMenuItem, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { type DropdownMenuItemVariants, dropdownMenuItemVariants } from './DropdownMenuItem';

const props = defineProps<DropdownMenuItemProps & {
  class?: HTMLAttributes['class'];
  variant?: DropdownMenuItemVariants['variant'];
  inset?: boolean;
}>();
const emits = defineEmits<DropdownMenuItemEmits>();

const delegatedProps = reactiveOmit(props, 'class', 'variant', 'inset');

const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
  <DropdownMenuItem
    data-slot="dropdown-menu-item"
    :data-variant="variant ?? 'default'"
    :data-inset="inset ? '' : undefined"
    v-bind="forwarded"
    :class="cn(dropdownMenuItemVariants({ variant }), props.class)"
  >
    <slot />
  </DropdownMenuItem>
</template>
