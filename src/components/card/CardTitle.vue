<script setup lang="ts">
/**
 * What the card is about. Set `as` to the heading level it has on the page, such as `h2`, so that
 * screen readers list it.
 */
import type { PrimitiveProps } from 'reka-ui';
import { Primitive } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { cardTitleClasses } from './CardTitle';

interface Props extends PrimitiveProps {
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  as: 'div',
});
</script>

<template>
  <Primitive
    data-slot="card-title"
    :as="as"
    :as-child="asChild"
    :class="cn(cardTitleClasses, props.class)"
  >
    <slot />
  </Primitive>
</template>
