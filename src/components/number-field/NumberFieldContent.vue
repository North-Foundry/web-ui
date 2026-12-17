<script setup lang="ts">
/**
 * The box that holds the input and its buttons, which sit over the input's edges.
 */
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { numberFieldClasses } from './NumberField';

const props = defineProps<{ class?: HTMLAttributes['class'] }>();
</script>

<template>
  <div data-slot="number-field-content" :class="cn(numberFieldClasses.content, props.class)">
    <slot />
  </div>
</template>
