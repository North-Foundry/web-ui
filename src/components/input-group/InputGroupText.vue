<script setup lang="ts">
/**
 * Muted text inside an addon.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { inputGroupTextClasses } from './InputGroupText';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <span :class="cn(inputGroupTextClasses, props.class)">
    <slot />
  </span>
</template>
