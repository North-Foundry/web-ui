<script setup lang="ts">
/**
 * One action in the menu. Selecting it closes the menu unless the `select` event is prevented.
 * `inset` lines a row without an icon up with the rows that have one or a check.
 */
import { reactiveOmit } from '@vueuse/core';
import type { MenubarItemEmits, MenubarItemProps } from 'reka-ui';
import { MenubarItem, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import {
  type DropdownMenuItemVariants,
  dropdownMenuItemVariants,
} from '../dropdown-menu/DropdownMenuItem';

const props = defineProps<MenubarItemProps & {
  class?: HTMLAttributes['class'];
  variant?: DropdownMenuItemVariants['variant'];
  inset?: boolean;
}>();
const emits = defineEmits<MenubarItemEmits>();

const delegatedProps = reactiveOmit(props, 'class', 'variant', 'inset');

const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
  <MenubarItem
    data-slot="menubar-item"
    :data-variant="variant ?? 'default'"
    :data-inset="inset ? '' : undefined"
    v-bind="forwarded"
    :class="cn(dropdownMenuItemVariants({ variant }), props.class)"
  >
    <slot />
  </MenubarItem>
</template>
