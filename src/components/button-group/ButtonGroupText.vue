<script setup lang="ts">
/**
 * Text joined to the controls of a button group, such as a prefix or a unit. With `as-child` it
 * can be the label of a field in the group.
 */
import type { PrimitiveProps } from 'reka-ui';
import { Primitive } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { buttonGroupTextClasses } from './ButtonGroupText';

interface Props extends PrimitiveProps {
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  as: 'div',
});
</script>

<template>
  <Primitive
    data-slot="button-group-text"
    :as="as"
    :as-child="asChild"
    :class="cn(buttonGroupTextClasses, props.class)"
  >
    <slot />
  </Primitive>
</template>
