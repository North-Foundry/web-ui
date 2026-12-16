<script setup lang="ts">
/**
 * A progress bar: how much of a task is done, or a sweeping bar while the amount is unknown.
 */
import { reactiveOmit } from '@vueuse/core';
import type { ProgressRootProps } from 'reka-ui';
import { ProgressIndicator, ProgressRoot } from 'reka-ui';
import { computed, type HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { progressClasses, progressIndicatorClasses, progressValue } from './Progress';

const props = withDefaults(
  defineProps<ProgressRootProps & { class?: HTMLAttributes['class'] }>(),
  { modelValue: 0 },
);

const delegatedProps = reactiveOmit(props, 'class');
const value = computed(() => progressValue(props.modelValue, props.max));
</script>

<template>
  <ProgressRoot
    data-slot="progress"
    v-bind="delegatedProps"
    :class="cn(progressClasses, props.class)"
    :style="{ '--progress-value': value }"
  >
    <ProgressIndicator data-slot="progress-indicator" :class="progressIndicatorClasses" />
  </ProgressRoot>
</template>
