<script setup lang="ts">
/**
 * The link or button of a nested row. `is-active` marks the page on screen; `sm` sets smaller text.
 */
import type { PrimitiveProps } from 'reka-ui';
import { Primitive } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { sidebarMenuSubButtonClasses } from './SidebarMenuSubButton';

interface Props extends PrimitiveProps {
  size?: 'sm' | 'default';
  isActive?: boolean;
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  as: 'a',
  size: 'default',
});
</script>

<template>
  <Primitive
    data-slot="sidebar-menu-sub-button"
    data-sidebar="menu-sub-button"
    :data-size="size"
    :data-active="isActive || undefined"
    :as="as"
    :as-child="asChild"
    :class="cn(sidebarMenuSubButtonClasses, props.class)"
  >
    <slot />
  </Primitive>
</template>
