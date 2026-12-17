<script setup lang="ts">
/**
 * The backdrop and the dialog panel, teleported to `body` and wrapped in the trigger's scheme
 * class, so a dialog opened from a `.paper` band opens on paper. The panel shares the alert
 * dialog's surface and adds a close button in its corner; pass `:show-close-button="false"` to
 * leave it out. Unlike an alert dialog, a click on the backdrop or Escape closes it.
 */
import { X } from '@lucide/vue';
import { reactiveOmit } from '@vueuse/core';
import type { DialogContentEmits, DialogContentProps } from 'reka-ui';
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  injectDialogRootContext,
  useForwardPropsEmits,
} from 'reka-ui';
import type { HTMLAttributes } from 'vue';

import { useScheme } from '../../lib/scheme';
import { cn } from '../../lib/utils';
import {
  alertDialogContentClasses,
  alertDialogOverlayClasses,
} from '../alert-dialog/AlertDialogContent';
import { dialogCloseButtonClasses } from './DialogContent';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<
    DialogContentProps & {
      class?: HTMLAttributes['class'];
      showCloseButton?: boolean;
      closeLabel?: string;
    }
  >(),
  {
    showCloseButton: true,
    closeLabel: 'Close',
  },
);
const emits = defineEmits<DialogContentEmits>();

const delegatedProps = reactiveOmit(props, 'class', 'showCloseButton', 'closeLabel');

const forwarded = useForwardPropsEmits(delegatedProps, emits);

const rootContext = injectDialogRootContext();
const scheme = useScheme(rootContext.triggerElement, rootContext.open);
</script>

<template>
  <DialogPortal>
    <div :class="scheme" class="contents">
      <DialogOverlay data-slot="dialog-overlay" :class="alertDialogOverlayClasses" />
      <DialogContent
        data-slot="dialog-content"
        v-bind="{ ...$attrs, ...forwarded }"
        :class="cn(alertDialogContentClasses, props.class)"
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
