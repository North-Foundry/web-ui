<script setup lang="ts">
/**
 * The field's label, built on `Label`. It names a control by `for`, or wraps a whole field to
 * turn it into a selectable card.
 */
import { reactiveOmit } from '@vueuse/core';
import type { LabelProps } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { Label } from '../label';
import { fieldLabelClasses } from './FieldLabel';

const props = defineProps<LabelProps & { class?: HTMLAttributes['class'] }>();

const delegatedProps = reactiveOmit(props, 'class');
</script>

<template>
  <Label
    data-slot="field-label"
    v-bind="delegatedProps"
    :class="cn(fieldLabelClasses, props.class)"
  >
    <slot />
  </Label>
</template>
