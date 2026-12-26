<script setup lang="ts">
/**
 * A busy indicator for work whose length is unknown, announced as a status with its label. The
 * Windows Vista theme draws it as Windows 7's busy ring.
 */
import { LoaderCircle } from '@lucide/vue'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { ICON_STROKE_WIDTH } from '../icon/Icon'
import {
  SPINNER_LABEL,
  type SpinnerVariants,
  spinnerGlyphClasses,
  spinnerVariants
} from './Spinner'

interface Props {
  size?: SpinnerVariants['size'],
  label?: string,
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  label: SPINNER_LABEL
})
</script>

<template>
  <span
    data-slot="spinner"
    role="status"
    :aria-label="label"
    :class="cn(spinnerVariants({ size }), props.class)"
  >
    <LoaderCircle
      aria-hidden="true"
      :stroke-width="ICON_STROKE_WIDTH"
      :class="spinnerGlyphClasses"
    />
  </span>
</template>
