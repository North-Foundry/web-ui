<script setup lang="ts">
/**
 * A section of the sidebar: a label, an optional action and a menu.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { sidebarGroupClasses } from './SidebarGroup'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="sidebar-group"
    data-sidebar="group"
    :class="cn(sidebarGroupClasses, props.class)"
  >
    <slot />
  </div>
</template>
