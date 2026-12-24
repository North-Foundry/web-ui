<script setup lang="ts">
/**
 * One section that opens and closes, for content most people can skip. Several sections under
 * headings are an accordion.
 */
import { reactiveOmit } from '@vueuse/core';
import type { CollapsibleRootEmits, CollapsibleRootProps } from 'reka-ui';
import { CollapsibleRoot, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';

const props = withDefaults(
  defineProps<CollapsibleRootProps & { class?: HTMLAttributes['class'] }>(),
  {
    open: undefined,
    unmountOnHide: true,
  },
);
const emits = defineEmits<CollapsibleRootEmits>();

const delegatedProps = reactiveOmit(props, 'class');
const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
  <CollapsibleRoot
    v-slot="slotProps"
    data-slot="collapsible"
    v-bind="forwarded"
    :class="cn('w-full', props.class)"
  >
    <slot v-bind="slotProps" />
  </CollapsibleRoot>
</template>
