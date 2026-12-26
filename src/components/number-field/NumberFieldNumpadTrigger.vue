<script setup lang="ts">
/**
 * A button that opens the field's numpad and moves the focus into it, for fields where the numpad
 * should not open by itself or needs to be easier to find. It goes beside the field's box.
 */
import { Calculator } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';

import { Button } from '../button';
import { injectNumberFieldSettings } from './NumberField';

const props = withDefaults(
  defineProps<{ class?: HTMLAttributes['class']; label?: string }>(),
  { label: 'Numeric keypad' },
);

const { numpad, props: field, stepsOnly } = injectNumberFieldSettings();

/**
 * Opens the numpad, or closes it if it is open.
 */
function toggle(event: MouseEvent): void {
  numpad.value?.toggle(event.currentTarget as HTMLElement);
}
</script>

<template>
  <Button
    type="button"
    variant="outline"
    size="icon"
    data-numpad-trigger=""
    aria-haspopup="dialog"
    :aria-label="label"
    :aria-expanded="numpad?.open.value ?? false"
    :aria-controls="numpad?.open.value ? numpad.id : undefined"
    :disabled="field.disabled || field.readonly || stepsOnly"
    :class="props.class"
    @click="toggle"
  >
    <slot>
      <Calculator />
    </slot>
  </Button>
</template>
