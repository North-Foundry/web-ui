<script setup lang="ts">
/**
 * The dialog's content, between the header and the footer. It is the part that scrolls when the
 * dialog runs out of height, so the title and the buttons stay in view.
 *
 * `data-scrolled` marks it once its content has moved under the header. While it overflows with
 * nothing in it to focus, such as a long text, it is a region named by the title in the tab order,
 * so the keyboard can scroll it.
 *
 * To keep a row of tabs in view too, put the `TabsList` before the body, in a `Tabs` with the class
 * `contents` around the list, the body and the footer.
 *
 * When its content changes height, as when switching tabs, the dialog moves to the new one smoothly;
 * `:animate-height="false"` makes it change at once.
 */
import { useMutationObserver, useResizeObserver } from '@vueuse/core';
import { injectDialogRootContext } from 'reka-ui';
import { computed, type HTMLAttributes, onMounted, ref, useTemplateRef } from 'vue';

import { cn } from '../../lib/utils';
import { dialogBodyClasses } from './DialogBody';
import { useBodyResize } from './useBodyResize';

const props = withDefaults(
  defineProps<{ class?: HTMLAttributes['class']; animateHeight?: boolean }>(),
  { animateHeight: true },
);

/**
 * What the Tab key can reach inside the body, which then scrolls to it by itself.
 */
const focusable = `:is(
  a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]
):not(:disabled, [tabindex='-1'], [type='hidden'])`;

const rootContext = injectDialogRootContext(null);
const body = useTemplateRef<HTMLDivElement>('body');
const scrolled = ref(false);
const needsFocus = ref(false);

/**
 * The attributes that let the keyboard reach the body; none while it does not need them.
 */
const region = computed(() =>
  needsFocus.value
    ? { tabindex: 0, role: 'region', 'aria-labelledby': rootContext?.titleId || undefined }
    : {},
);

/**
 * Notes whether the content has left its top, past the few pixels a touch can move it by.
 */
function trackScroll(): void {
  scrolled.value = (body.value?.scrollTop ?? 0) > 4;
}

/**
 * Measures the body again when its size or its content changes.
 */
function measure(): void {
  if (!body.value) {
    return;
  }
  const overflows = body.value.scrollHeight > body.value.clientHeight;
  needsFocus.value = overflows && !body.value.querySelector(focusable);
  trackScroll();
}

/**
 * Measured at once as well, before the dialog looks for what to focus: a long text comes first, so
 * the arrow keys scroll it as soon as it opens.
 */
onMounted(measure);
useResizeObserver(body, measure);
useMutationObserver(body, measure, { childList: true, characterData: true, subtree: true });
useBodyResize(body, () => props.animateHeight);
</script>

<template>
  <div
    ref="body"
    data-slot="dialog-body"
    :data-scrolled="scrolled ? '' : undefined"
    v-bind="region"
    :class="cn(dialogBodyClasses, props.class)"
    @scroll.passive="trackScroll"
  >
    <slot />
  </div>
</template>
