<script setup lang="ts">
/**
 * One thing in a row: what it is and what can be done with it. With `as-child` a link or a button
 * becomes the item. Inside an `ItemGroup` a plain item is an entry of the list; wrap a link or a
 * button in an element with `role="listitem"` there, so that it keeps its own role.
 */
import type { PrimitiveProps } from 'reka-ui';
import { Primitive } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { type ItemVariants, injectItemGroup, itemVariants, joinedItemClasses } from './Item';

interface Props extends PrimitiveProps {
  variant?: ItemVariants['variant'];
  size?: ItemVariants['size'];
  class?: HTMLAttributes['class'];
}

const props = withDefaults(defineProps<Props>(), {
  as: 'div',
  variant: 'default',
  size: 'default',
});

const group = injectItemGroup(null);
</script>

<template>
  <Primitive
    data-slot="item"
    :data-variant="variant"
    :data-size="size"
    :role="group?.list && as === 'div' && !asChild ? 'listitem' : undefined"
    :as="as"
    :as-child="asChild"
    :class="cn(itemVariants({ variant, size }), group?.joined && joinedItemClasses, props.class)"
  >
    <slot />
  </Primitive>
</template>
