<script setup lang="ts">
/**
 * The backdrop and the panel at the side of the screen, teleported to `body` and wrapped in the
 * trigger's scheme class, so a sheet opened from a `.paper` band opens on paper. A click on the
 * backdrop, Escape or the button in its corner closes it. Put the content in a `SheetBody`, the part
 * that scrolls while the title and the buttons stay in view.
 *
 * It is a dialog in another place, so it carries the dialog's slots and every theme draws it as one
 * of its windows; `data-side` tells the two apart.
 */
import { X } from '@lucide/vue'
import { reactiveOmit } from '@vueuse/core'
import type { DialogContentEmits, DialogContentProps } from 'reka-ui'
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  injectDialogRootContext,
  useForwardPropsEmits
} from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { useExposedLayer } from '../../lib/layer'
import { useScheme } from '../../lib/scheme'
import { cn } from '../../lib/utils'
import { alertDialogOverlayClasses } from '../alert-dialog/AlertDialogContent'
import { dialogCloseButtonClasses } from '../dialog/DialogContent'
import { type SheetContentVariants, sheetContentVariants } from './SheetContent'

defineOptions({
  inheritAttrs: false
})

const props = withDefaults(
  defineProps<
    DialogContentProps & {
      class?: HTMLAttributes['class'],
      showCloseButton?: boolean,
      closeLabel?: string,
      /**
       * The side of the screen it stands against: `right` or `left`.
       */
      side?: SheetContentVariants['side'],
      /**
       * How wide the sheet can get: `sm`, `default` or `lg`.
       */
      size?: SheetContentVariants['size']
    }
  >(),
  {
    showCloseButton: true,
    closeLabel: 'Close',
    side: 'right'
  }
)
const emits = defineEmits<DialogContentEmits>()

const delegatedProps = reactiveOmit(
  props,
  'class',
  'showCloseButton',
  'closeLabel',
  'side',
  'size'
)

const forwarded = useForwardPropsEmits(delegatedProps, emits)

const rootContext = injectDialogRootContext()
const scheme = useScheme(rootContext.triggerElement, rootContext.open)
useExposedLayer('layer')
</script>

<template>
  <DialogPortal>
    <div
      ref="layer"
      :class="scheme"
      class="contents"
    >
      <DialogOverlay
        data-slot="dialog-overlay"
        :class="alertDialogOverlayClasses"
      />
      <DialogContent
        data-slot="dialog-content"
        :data-side="side"
        v-bind="{ ...$attrs, ...forwarded }"
        :class="cn(sheetContentVariants({ side, size }), props.class)"
      >
        <slot />
        <DialogClose
          v-if="showCloseButton"
          data-slot="dialog-close-button"
          :aria-label="closeLabel"
          :class="dialogCloseButtonClasses"
        >
          <X />
        </DialogClose>
      </DialogContent>
    </div>
  </DialogPortal>
</template>
