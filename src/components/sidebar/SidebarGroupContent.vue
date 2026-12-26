<script setup lang="ts">
/**
 * What a group holds under its label.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { sidebarGroupContentClasses } from './SidebarGroupContent'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div
    data-slot="sidebar-group-content"
    data-sidebar="group-content"
    :class="cn(sidebarGroupContentClasses, props.class)"
  >
    <slot />
  </div>
</template>
