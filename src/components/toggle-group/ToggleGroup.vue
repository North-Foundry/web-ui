<script setup lang="ts">
/**
 * Buttons joined into one control that stay down once pressed: `type="single"` keeps one down,
 * `multiple` any number. Name it with `aria-label` or `aria-labelledby`.
 *
 * With `single`, pressing the chosen item again clears the value; bind `modelValue` and ignore the
 * empty update where one option must always be chosen.
 */
import { reactiveOmit } from '@vueuse/core';
import type { ToggleGroupRootEmits, ToggleGroupRootProps } from 'reka-ui';
import { ToggleGroupRoot, useForwardPropsEmits } from 'reka-ui';
import { computed, type HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { buttonGroupVariants } from '../button-group/ButtonGroup';
import { type ToggleGroupVariants, provideToggleGroupSettings } from './ToggleGroup';

interface Props extends ToggleGroupRootProps {
  size?: ToggleGroupVariants['size'];
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  orientation: 'horizontal',
});
const emits = defineEmits<ToggleGroupRootEmits>();

const delegatedProps = reactiveOmit(props, 'class', 'size');
const forwarded = useForwardPropsEmits(delegatedProps, emits);

provideToggleGroupSettings({ size: computed(() => props.size) });
</script>

<template>
  <ToggleGroupRoot
    v-slot="slotProps"
    data-slot="toggle-group"
    :data-orientation="orientation"
    v-bind="forwarded"
    :class="cn(buttonGroupVariants({ orientation }), props.class)"
  >
    <slot v-bind="slotProps" />
  </ToggleGroupRoot>
</template>
