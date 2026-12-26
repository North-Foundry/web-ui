<script setup lang="ts">
/**
 * One row of a menu. It places the badge and the action over its button.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { sidebarMenuItemClasses } from './SidebarMenuItem'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <li
    data-slot="sidebar-menu-item"
    data-sidebar="menu-item"
    :class="cn(sidebarMenuItemClasses, props.class)"
  >
    <slot />
  </li>
</template>
