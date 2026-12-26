<script setup lang="ts">
/**
 * One row of a nested list.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { sidebarMenuSubItemClasses } from './SidebarMenuSubItem'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <li
    data-slot="sidebar-menu-sub-item"
    data-sidebar="menu-sub-item"
    :class="cn(sidebarMenuSubItemClasses, props.class)"
  >
    <slot />
  </li>
</template>
