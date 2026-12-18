<script setup lang="ts">
/**
 * A non-interactive heading in the menu, such as a group's name or the account the menu
 * belongs to. `inset` lines it up with the rows that have an icon or a check.
 */
import { reactiveOmit } from '@vueuse/core';
import type { DropdownMenuLabelProps } from 'reka-ui';
import { DropdownMenuLabel, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { dropdownMenuLabelClasses } from './DropdownMenuLabel';

const props = defineProps<
  DropdownMenuLabelProps & { class?: HTMLAttributes['class']; inset?: boolean }
>();

const delegatedProps = reactiveOmit(props, 'class', 'inset');

const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <DropdownMenuLabel
    data-slot="dropdown-menu-label"
    :data-inset="inset ? '' : undefined"
    v-bind="forwarded"
    :class="cn(dropdownMenuLabelClasses, props.class)"
  >
    <slot />
  </DropdownMenuLabel>
</template>
