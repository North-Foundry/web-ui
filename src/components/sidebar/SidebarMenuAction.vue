<script setup lang="ts">
/**
 * A small button at the end of a row, beside its main one, such as the trigger of a menu. With
 * `show-on-hover` it stays out of sight until the row is in use; the icon rail hides it. It
 * is the theme's own ghost button.
 */
import type { PrimitiveProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { Button } from '../button';
import { sidebarMenuActionClasses, sidebarMenuActionHoverClasses } from './SidebarMenuAction';
import { sidebarRowOffsetClasses } from './SidebarMenuBadge';

interface Props extends PrimitiveProps {
  showOnHover?: boolean;
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  as: 'button',
});
</script>

<template>
  <Button
    data-sidebar="menu-action"
    variant="ghost"
    size="icon-xs"
    :as="as"
    :as-child="asChild"
    :class="
      cn(
        sidebarMenuActionClasses,
        sidebarRowOffsetClasses,
        showOnHover && sidebarMenuActionHoverClasses,
        props.class,
      )
    "
  >
    <slot />
  </Button>
</template>
