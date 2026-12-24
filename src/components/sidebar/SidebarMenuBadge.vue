<script setup lang="ts">
/**
 * A count at the end of a row. The icon rail hides it, and it lets the pointer through to the row.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { sidebarMenuBadgeClasses, sidebarRowOffsetClasses } from './SidebarMenuBadge';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <div
    data-slot="sidebar-menu-badge"
    data-sidebar="menu-badge"
    :class="cn(sidebarMenuBadgeClasses, sidebarRowOffsetClasses, props.class)"
  >
    <slot />
  </div>
</template>
