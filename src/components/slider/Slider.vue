<script setup lang="ts">
/**
 * An accessible slider for one value or a range, horizontal or vertical, with one thumb per value.
 */
import { reactiveOmit } from '@vueuse/core'
import type { SliderRootEmits, SliderRootProps } from 'reka-ui'
import { SliderRange, SliderRoot, SliderThumb, SliderTrack, useForwardPropsEmits } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import {
  sliderClasses,
  sliderRangeClasses,
  sliderThumbClasses,
  sliderTrackClasses
} from './Slider'

const props = withDefaults(
  defineProps<
    SliderRootProps & {
      class?: HTMLAttributes['class'],
      /**
       * The thumb's shape where a theme draws one: `pointer` aims at the track, `box` is a plain
       * rectangle, after XP.css's box indicator. The default theme's round thumb ignores it.
       */
      indicator?: 'pointer' | 'box'
    }
  >(),
  { indicator: 'pointer' }
)
const emits = defineEmits<SliderRootEmits>()

const delegatedProps = reactiveOmit(props, 'class', 'indicator')
const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <SliderRoot
    v-slot="{ modelValue: values }"
    data-slot="slider"
    :data-indicator="props.indicator"
    v-bind="forwarded"
    :class="cn(sliderClasses, props.class)"
  >
    <SliderTrack
      data-slot="slider-track"
      :class="sliderTrackClasses"
    >
      <SliderRange
        data-slot="slider-range"
        :class="sliderRangeClasses"
      />
    </SliderTrack>

    <SliderThumb
      v-for="(_, key) in values"
      :key="key"
      data-slot="slider-thumb"
      :data-indicator="props.indicator"
      :class="sliderThumbClasses"
    />
  </SliderRoot>
</template>
