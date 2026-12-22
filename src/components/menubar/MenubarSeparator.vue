<script setup lang="ts">
/**
 * A hairline between groups in the menu.
 */
import { reactiveOmit } from '@vueuse/core';
import type { MenubarSeparatorProps } from 'reka-ui';
import { MenubarSeparator } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { dropdownMenuSeparatorClasses } from '../dropdown-menu/DropdownMenuSeparator';

const props = defineProps<MenubarSeparatorProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');
</script>

<template>
  <MenubarSeparator
    data-slot="menubar-separator"
    v-bind="delegatedProps"
    :class="cn(dropdownMenuSeparatorClasses, props.class)"
  />
</template>
