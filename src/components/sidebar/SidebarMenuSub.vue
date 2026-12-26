<script setup lang="ts">
/**
 * A nested list of rows, hung from a line under its parent. The icon rail hides it.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { sidebarMenuSubClasses } from './SidebarMenuSub'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <ul
    data-slot="sidebar-menu-sub"
    data-sidebar="menu-sub"
    :class="cn(sidebarMenuSubClasses, props.class)"
  >
    <slot />
  </ul>
</template>
