<script setup lang="ts">
/**
 * A framed part of a page: a header, content and a footer, each of them optional. Set `as` to
 * `section` or `form` where the card is one.
 */
import type { PrimitiveProps } from 'reka-ui';
import { Primitive } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { type CardVariants, cardVariants } from './Card';

interface Props extends PrimitiveProps {
  size?: CardVariants['size'];
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  as: 'div',
  size: 'default',
});
</script>

<template>
  <Primitive
    data-slot="card"
    :data-size="size"
    :as="as"
    :as-child="asChild"
    :class="cn(cardVariants({ size }), props.class)"
  >
    <slot />
  </Primitive>
</template>
