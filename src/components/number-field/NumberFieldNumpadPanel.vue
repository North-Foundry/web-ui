<script setup lang="ts">
/**
 * The popover panel of a number field's numpad. The popover has no trigger of its own: the field
 * stands in for one, giving the panel its place, its scheme and the clicks that do not close it.
 */
import { injectPopoverRootContext } from 'reka-ui';
import { computed, watchEffect } from 'vue';

import { PopoverContent } from '../popover';

const props = defineProps<{
  field?: HTMLElement;
  id: string;
  /** Whether the panel has yet to grow by a line, whose room then counts in choosing its side. */
  reserveLine?: boolean;
}>();

/** The room kept to the edges of the page, and over and under the panel for a line to come. */
const collisionPadding = computed(() => {
  const block = props.reserveLine ? 40 : 8;
  return { bottom: block, left: 8, right: 8, top: block };
});

const popover = injectPopoverRootContext();
popover.contentId = props.id;

watchEffect(() => {
  popover.triggerElement.value = props.field;
});
</script>

<template>
  <PopoverContent :reference="field" :collision-padding="collisionPadding">
    <slot />
  </PopoverContent>
</template>
