<script setup lang="ts">
/**
 * The modal dialog of a number field's numpad, titled with the field's name. The dialog has no
 * trigger of its own: the field stands in for one, giving the dialog its scheme.
 */
import { injectDialogRootContext } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { watchEffect } from 'vue';

import { cn } from '../../lib/utils';
import { DialogContent, DialogHeader, DialogTitle } from '../dialog';
import { numberFieldNumpadDialogClasses } from './NumberFieldNumpad';

const props = defineProps<{
  class?: HTMLAttributes['class'];
  closeLabel: string;
  field?: HTMLElement;
  id: string;
  title: string;
}>();

const dialog = injectDialogRootContext();
dialog.contentId = props.id;

watchEffect(() => {
  dialog.triggerElement.value = props.field;
});
</script>

<template>
  <DialogContent
    :aria-describedby="undefined"
    :close-label="closeLabel"
    :class="cn(numberFieldNumpadDialogClasses.panel, props.class)"
  >
    <DialogHeader :class="numberFieldNumpadDialogClasses.header">
      <DialogTitle>{{ title }}</DialogTitle>
    </DialogHeader>
    <slot />
  </DialogContent>
</template>
