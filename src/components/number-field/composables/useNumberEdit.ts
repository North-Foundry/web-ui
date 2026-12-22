import { useEventListener } from '@vueuse/core';
import { injectNumberFieldRootContext, useLocale } from 'reka-ui';
import { computed, ref } from 'vue';

import type { TextEdit } from '../core/text';
import { atEnd, numberNotation, readNumber } from '../core/text';
import { injectNumberFieldSettings } from '../NumberField';

/** The text in a number field, as `useNumberEdit` follows and changes it. */
export type NumberEdit = ReturnType<typeof useNumberEdit>;

/**
 * Follows the text and the selection in the number field around it, and writes in it as if from
 * the keyboard.
 */
export function useNumberEdit(replaceOnType: () => boolean) {
  const field = injectNumberFieldRootContext();
  const { props: settings } = injectNumberFieldSettings();

  const input = computed(() => field.inputEl.value);
  const locale = useLocale(computed(() => settings.locale));
  const notation = computed(() => numberNotation(locale.value, settings.formatOptions));
  const formatter = computed(() => new Intl.NumberFormat(locale.value, settings.formatOptions));

  /** The text in the field, followed as it changes. */
  const text = ref('');
  /** Whether the next digit starts a new number, while the field has no selection to tell it by. */
  const fresh = ref(false);
  /** Counts the changes of the field's selection, which the DOM does not make reactive. */
  const selectionChanges = ref(0);

  const value = computed(() => readNumber(text.value, notation.value));

  /**
   * Writes a number as the field does.
   */
  function format(number: number): string {
    return formatter.value.format(number);
  }

  /**
   * Tells whether the caret is in the field.
   */
  function isFocused(): boolean {
    return input.value !== undefined && document.activeElement === input.value;
  }

  /**
   * Reads the text again after the field has changed it.
   */
  function sync(): void {
    text.value = input.value?.value ?? '';
  }

  /**
   * Selects the whole number, for the next digit to replace it, or puts the caret at its end.
   */
  function placeCaret(): void {
    const element = input.value;
    sync();
    fresh.value = replaceOnType();
    if (!element || !isFocused()) {
      return;
    }
    if (fresh.value) {
      element.select();
    } else {
      const { start, end } = atEnd(element.value, notation.value);
      element.setSelectionRange(start, end);
    }
  }

  /**
   * Returns the field's text and selection. A field without the focus has no selection to go by,
   * so it stands for the whole number or for its end.
   */
  function current(): TextEdit {
    /* Read only so that what depends on the edit follows it: the edit itself comes from the DOM. */
    void [text.value, fresh.value, selectionChanges.value];
    const element = input.value;
    const content = element?.value ?? '';
    const end = content.length;
    if (element && isFocused()) {
      return {
        text: content,
        start: element.selectionStart ?? end,
        end: element.selectionEnd ?? end,
      };
    }
    return fresh.value ? { text: content, start: 0, end } : atEnd(content, notation.value);
  }

  /**
   * Writes an edit in the field as if it had been typed.
   */
  function write(edit: TextEdit): void {
    const element = input.value;
    if (!element) {
      return;
    }
    element.value = edit.text;
    element.dispatchEvent(new Event('input', { bubbles: true }));
    if (isFocused()) {
      element.setSelectionRange(edit.start, edit.end);
    }
  }

  useEventListener(input, 'input', () => {
    sync();
    fresh.value = false;
  });

  useEventListener(input, ['select', 'selectionchange', 'keyup', 'pointerup'], () => {
    selectionChanges.value++;
  });

  return { current, format, fresh, input, notation, placeCaret, sync, text, value, write };
}
