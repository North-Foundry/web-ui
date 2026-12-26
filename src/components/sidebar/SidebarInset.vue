<script setup lang="ts">
/**
 * The page beside the sidebar. Next to an `inset` sidebar it becomes a raised sheet.
 */
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { sidebarInsetClasses } from './SidebarInset'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <main
    data-slot="sidebar-inset"
    :class="cn(sidebarInsetClasses, props.class)"
  >
    <slot />
  </main>
</template>
