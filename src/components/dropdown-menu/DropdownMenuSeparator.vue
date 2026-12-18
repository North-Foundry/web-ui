<script setup lang="ts">
/**
 * A hairline between groups in the menu.
 */
import { reactiveOmit } from '@vueuse/core';
import type { DropdownMenuSeparatorProps } from 'reka-ui';
import { DropdownMenuSeparator } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { dropdownMenuSeparatorClasses } from './DropdownMenuSeparator';

const props = defineProps<DropdownMenuSeparatorProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');
</script>

<template>
  <DropdownMenuSeparator
    data-slot="dropdown-menu-separator"
    v-bind="delegatedProps"
    :class="cn(dropdownMenuSeparatorClasses, props.class)"
  />
</template>
