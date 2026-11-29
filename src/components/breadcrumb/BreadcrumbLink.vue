<script setup lang="ts">
/**
 * A link to an ancestor page. Pass `as-child` to render a router link instead of an anchor.
 */
import type { PrimitiveProps } from 'reka-ui';
import { Primitive } from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { cn } from '../../lib/utils';
import { breadcrumbLinkClasses } from './BreadcrumbLink';

const props = withDefaults(defineProps<PrimitiveProps & { class?: HTMLAttributes['class'] }>(), {
  as: 'a',
});
</script>

<template>
  <Primitive
    data-slot="breadcrumb-link"
    :as="as"
    :as-child="asChild"
    :class="cn(breadcrumbLinkClasses, props.class)"
  >
    <slot />
  </Primitive>
</template>
