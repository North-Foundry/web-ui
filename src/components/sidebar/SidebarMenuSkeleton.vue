<script setup lang="ts">
/**
 * A row still loading: a bar in place of the label and, with `show-icon`, a square in place of the
 * icon. Give each row its own `width` so a list looks like text.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { sidebarMenuSkeletonBarClasses, sidebarMenuSkeletonClasses } from './SidebarMenuSkeleton'

const props = withDefaults(
  defineProps<{
    showIcon?: boolean,
    /**
     * The length of the label's bar, as a CSS width.
     */
    width?: string,
    class?: HTMLAttributes['class']
  }>(),
  { width: '70%' }
)
</script>

<template>
  <div
    data-slot="sidebar-menu-skeleton"
    data-sidebar="menu-skeleton"
    aria-hidden="true"
    :class="cn(sidebarMenuSkeletonClasses, props.class)"
  >
    <div
      v-if="showIcon"
      :class="cn(sidebarMenuSkeletonBarClasses, 'w-4 shrink-0')"
    />
    <div
      :class="sidebarMenuSkeletonBarClasses"
      :style="{ width }"
    />
  </div>
</template>
