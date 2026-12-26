<script setup lang="ts">
/**
 * The trail of pages leading to the current one, announced as a breadcrumb landmark.
 */
import type { HTMLAttributes } from 'vue'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <nav
    aria-label="Breadcrumb"
    data-slot="breadcrumb"
    :class="props.class"
  >
    <slot />
  </nav>
</template>
