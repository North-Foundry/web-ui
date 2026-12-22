<script setup lang="ts">
/**
 * A non-interactive heading in the menu, such as a group's name or the account the menu
 * belongs to. `inset` lines it up with the rows that have an icon or a check.
 */
import { reactiveOmit } from '@vueuse/core';
import type { MenubarLabelProps } from 'reka-ui';
import { MenubarLabel, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { dropdownMenuLabelClasses } from '../dropdown-menu/DropdownMenuLabel';

const props = defineProps<
  MenubarLabelProps & { class?: HTMLAttributes['class']; inset?: boolean }
>();

const delegatedProps = reactiveOmit(props, 'class', 'inset');

const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <MenubarLabel
    data-slot="menubar-label"
    :data-inset="inset ? '' : undefined"
    v-bind="forwarded"
    :class="cn(dropdownMenuLabelClasses, props.class)"
  >
    <slot />
  </MenubarLabel>
</template>
