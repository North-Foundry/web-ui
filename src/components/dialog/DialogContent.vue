<script setup lang="ts">
/**
 * The backdrop and the dialog panel, teleported to `body` and wrapped in the trigger's scheme
 * class, so a dialog opened from a `.paper` band opens on paper. The panel shares the alert
 * dialog's surface and adds a close button in its corner; pass `:show-close-button="false"` to
 * leave it out. Unlike an alert dialog, a click on the backdrop or Escape closes it.
 *
 * Put the content in a `DialogBody` to keep the title and the buttons in view while it scrolls.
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
import {
  alertDialogContentClasses,
  alertDialogOverlayClasses
} from '../alert-dialog/AlertDialogContent'
import {
  type DialogContentVariants,
  dialogCloseButtonClasses,
  dialogContentVariants
} from './DialogContent'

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
       * How wide the dialog can get: `sm`, `default`, `lg` or `xl`.
       */
      size?: DialogContentVariants['size'],
      /**
       * Makes the dialog as tall as the screen, less a margin, whatever it holds.
       */
      fullHeight?: boolean
    }
  >(),
  {
    showCloseButton: true,
    closeLabel: 'Close'
  }
)
const emits = defineEmits<DialogContentEmits>()

const delegatedProps = reactiveOmit(
  props,
  'class',
  'showCloseButton',
  'closeLabel',
  'size',
  'fullHeight'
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
        v-bind="{ ...$attrs, ...forwarded }"
        :class="
          cn(alertDialogContentClasses, dialogContentVariants({ size, fullHeight }), props.class)
        "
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
