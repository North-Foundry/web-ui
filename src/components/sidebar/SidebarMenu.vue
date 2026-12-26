<script setup lang="ts">
/**
 * The list of rows of a group.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { sidebarMenuClasses } from './SidebarMenu'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <ul
    data-slot="sidebar-menu"
    data-sidebar="menu"
    :class="cn(sidebarMenuClasses, props.class)"
  >
    <slot />
  </ul>
</template>
