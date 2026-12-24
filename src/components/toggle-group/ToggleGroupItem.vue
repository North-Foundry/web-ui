<script setup lang="ts">
/**
 * One button of a toggle group, down while its value is chosen. Themes draw it as their outline
 * push button, which is why it carries that variant.
 */
import { reactiveOmit } from '@vueuse/core';
import type { ToggleGroupItemProps } from 'reka-ui';
import { ToggleGroupItem, useForwardProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { injectToggleGroupSettings } from './ToggleGroup';
import { toggleGroupItemVariants } from './ToggleGroupItem';

const props = defineProps<ToggleGroupItemProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');
const forwardedProps = useForwardProps(delegatedProps);

const { size } = injectToggleGroupSettings();
</script>

<template>
  <ToggleGroupItem
    v-slot="slotProps"
    data-slot="toggle-group-item"
    data-variant="outline"
    :data-size="size ?? 'default'"
    v-bind="forwardedProps"
    :class="cn(toggleGroupItemVariants({ size }), props.class)"
  >
    <slot v-bind="slotProps" />
  </ToggleGroupItem>
</template>
