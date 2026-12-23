<script setup lang="ts">
/**
 * A stack of headings that open and close the section under each. With `type="single"` one section
 * is open at a time, and `collapsible` lets it be closed too; with `type="multiple"` each section
 * is on its own. Arrow keys move between the headings.
 */
import { reactiveOmit } from '@vueuse/core';
import type { AccordionRootEmits, AccordionRootProps } from 'reka-ui';
import { AccordionRoot, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';

const props = defineProps<AccordionRootProps & { class?: HTMLAttributes['class'] }>();
const emits = defineEmits<AccordionRootEmits>();

const delegatedProps = reactiveOmit(props, 'class');
const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
  <AccordionRoot
    v-slot="slotProps"
    data-slot="accordion"
    v-bind="forwarded"
    :class="cn('w-full', props.class)"
  >
    <slot v-bind="slotProps" />
  </AccordionRoot>
</template>
