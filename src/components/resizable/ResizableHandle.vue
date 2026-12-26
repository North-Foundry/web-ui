<script setup lang="ts">
/**
 * The line between two panels, dragged or moved with the arrow keys to resize them. It is a plain
 * line; `with-handle` draws a grip on it, whose icon the slot replaces. Give it an `aria-label`,
 * since it takes the focus.
 */
import { GripVertical } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { SplitterResizeHandleEmits, SplitterResizeHandleProps } from 'reka-ui'
import { SplitterResizeHandle, useForwardPropsEmits } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { cn } from '../../lib/utils'
import { resizableGripClasses, resizableHandleClasses } from './ResizableHandle'

interface Props extends SplitterResizeHandleProps {
  /** Draws a grip in the middle of the line. */
  withHandle?: boolean,
  class?: HTMLAttributes['class']
}

const props = defineProps<Props>()
const emits = defineEmits<SplitterResizeHandleEmits>()

const delegatedProps = reactiveOmit(props, 'class', 'withHandle')
const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <SplitterResizeHandle
    data-slot="resizable-handle"
    v-bind="forwarded"
    :class="cn(resizableHandleClasses, props.class)"
  >
    <div
      v-if="withHandle"
      data-slot="resizable-grip"
      :class="resizableGripClasses"
    >
      <slot>
        <GripVertical
          class="size-3"
          aria-hidden="true"
        />
      </slot>
    </div>
  </SplitterResizeHandle>
</template>
