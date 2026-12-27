<script setup lang="ts">
/**
 * A text to read, written as plain HTML or rendered from Markdown: headings, paragraphs, lists,
 * tables and code take the theme's type scale without a class on each. Components inside it keep
 * their own look; `data-not-typeset` leaves out anything else.
 *
 * A component that holds text of its own, such as an alert with a list, wraps it in another one.
 */
import { Primitive, type PrimitiveProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { type TypesetVariants, typesetVariants } from './Typeset'

const props = withDefaults(
  defineProps<
    PrimitiveProps & {
      class?: HTMLAttributes['class'],
      /**
       * `compact` sets the text in the size of the controls, for a dialog or a panel.
       */
      size?: TypesetVariants['size']
    }
  >(),
  { as: 'div' }
)
</script>

<template>
  <Primitive
    data-slot="typeset"
    :as="as"
    :as-child="asChild"
    :class="cn(typesetVariants({ size }), props.class)"
  >
    <slot />
  </Primitive>
</template>
