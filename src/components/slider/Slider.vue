<script setup lang="ts">
/**
 * An accessible slider for one value or a range, horizontal or vertical, with one thumb per value.
 */
import { reactiveOmit } from '@vueuse/core';
import type { SliderRootEmits, SliderRootProps } from 'reka-ui';
import { SliderRange, SliderRoot, SliderThumb, SliderTrack, useForwardPropsEmits } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import {
  sliderClasses,
  sliderRangeClasses,
  sliderThumbClasses,
  sliderTrackClasses,
} from './Slider';

const props = defineProps<SliderRootProps & { class?: HTMLAttributes['class'] }>();
const emits = defineEmits<SliderRootEmits>();

const delegatedProps = reactiveOmit(props, 'class');
const forwarded = useForwardPropsEmits(delegatedProps, emits);
</script>

<template>
  <SliderRoot
    v-slot="{ modelValue }"
    data-slot="slider"
    v-bind="forwarded"
    :class="cn(sliderClasses, props.class)"
  >
    <SliderTrack data-slot="slider-track" :class="sliderTrackClasses">
      <SliderRange data-slot="slider-range" :class="sliderRangeClasses" />
    </SliderTrack>

    <SliderThumb
      v-for="(_, key) in modelValue"
      :key="key"
      data-slot="slider-thumb"
      :class="sliderThumbClasses"
    />
  </SliderRoot>
</template>
