<script setup lang="ts">
/**
 * A native table in a frame that scrolls sideways when the table is wider than its place. Classes
 * and attributes go to the table. Name it with a `TableCaption`, `aria-label` or
 * `aria-labelledby`. With `striped` every other row of the body has a faint ground, in place of the
 * lines between them.
 *
 * While it overflows, the frame is a named region in the tab order, so the keyboard can scroll it.
 */
import { useResizeObserver } from '@vueuse/core';
import { computed, type HTMLAttributes, ref, useAttrs, useTemplateRef } from 'vue';

import { cn } from '../../lib/utils';
import { tableClasses, tableContainerClasses } from './Table';

defineOptions({ inheritAttrs: false });

const props = defineProps<{
  class?: HTMLAttributes['class'];
  /**
   * Tints every other row of the body, to follow a long row across.
   */
  striped?: boolean;
}>();

const attrs = useAttrs();
const container = useTemplateRef<HTMLDivElement>('container');
const table = useTemplateRef<HTMLTableElement>('table');
const overflows = ref(false);
const captionId = ref<string>();

/** The frame's attributes while it scrolls, named after the table; none while everything fits. */
const region = computed(() => {
  if (!overflows.value) {
    return {};
  }
  const label = attrs['aria-label'] as string | undefined;
  const labelledby =
    (attrs['aria-labelledby'] as string | undefined) ?? (label ? undefined : captionId.value);
  return {
    tabindex: 0,
    role: label || labelledby ? 'region' : undefined,
    'aria-label': label,
    'aria-labelledby': labelledby,
  };
});

useResizeObserver([container, table], () => {
  if (!container.value || !table.value) {
    return;
  }
  overflows.value = container.value.scrollWidth > container.value.clientWidth;
  captionId.value = table.value.caption?.id || undefined;
});
</script>

<template>
  <div
    ref="container"
    data-slot="table-container"
    v-bind="region"
    :class="tableContainerClasses"
  >
    <table
      ref="table"
      data-slot="table"
      :data-striped="props.striped ? '' : undefined"
      v-bind="$attrs"
      :class="cn(tableClasses, props.class)"
    >
      <slot />
    </table>
  </div>
</template>
