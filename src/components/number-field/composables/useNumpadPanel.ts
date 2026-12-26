import { useEventListener } from '@vueuse/core';
import { injectNumberFieldRootContext } from 'reka-ui';
import type { Ref } from 'vue';
import { computed, nextTick, ref, watch } from 'vue';

import { injectNumberFieldSettings } from '../NumberField';
import type { NumberFieldNumpadError, NumberFieldNumpadLabels } from '../NumberFieldNumpad';
import type { Announcement } from './useAnnouncement';
import type { NumberEdit } from './useNumberEdit';
import type { NumberFieldRules } from './useNumberRules';

/** The panel of a numpad, as `useNumpadPanel` opens and closes it. */
export type NumpadPanel = ReturnType<typeof useNumpadPanel>;

/** What the panel works with: the number, the panel's own state and its parts on the page. */
export interface NumpadPanelOptions {
  announce: Announcement['announce'];
  edit: NumberEdit;
  /** Moves the focus to the keys. */
  focusKeys: () => void;
  labels: Readonly<Ref<NumberFieldNumpadLabels>>;
  modal: () => boolean;
  open: Ref<boolean>;
  /** What holds the panel's content, a child of the surface it opens in. */
  panel: Readonly<Ref<HTMLElement | null>>;
  /** The number over the keys, where the field is out of reach. */
  readout: Readonly<Ref<HTMLInputElement | null>>;
  rules: NumberFieldRules;
}

/**
 * Opens and closes the numpad: notes the number to go back to, takes the new one or puts the first
 * back, and moves the focus in and out.
 */
export function useNumpadPanel({
  announce,
  edit,
  focusKeys,
  labels,
  modal,
  open,
  panel,
  readout,
  rules: { describe, fault, range },
}: NumpadPanelOptions) {
  const field = injectNumberFieldRootContext();
  const { props: settings, stepsOnly } = injectNumberFieldSettings();
  const { input } = edit;

  /** Whether a number that breaks a rule has been confirmed, which is when it is an error. */
  const attempted = ref(false);
  /** The field's own name, which the dialog takes for its title. */
  const fieldName = ref('');

  /** Why the number was not taken, until it is put right. */
  const error = computed<NumberFieldNumpadError | undefined>(() =>
    open.value && attempted.value && fault.value
      ? { message: describe(fault.value), rule: fault.value }
      : undefined,
  );

  /** The number to go back to. */
  let initial: { text: string; value: number | undefined } = { text: '', value: undefined };
  /** Whether the number was already taken or put back when the panel closes. */
  let settled = false;
  /** Whether the focus goes into the panel as it opens. */
  let entering = false;
  /** Where the focus goes as the panel closes. */
  let returnTo: HTMLElement | undefined;

  /**
   * Returns the name of the field: its label's text, the one given to it or the pad's.
   */
  function nameField(): string {
    const element = input.value;
    const name = element?.labels?.[0]?.textContent?.trim() || element?.getAttribute('aria-label');
    return name || labels.value.pad;
  }

  /**
   * Tells whether an element is on the surface the numpad opened in.
   */
  function isInside(element: EventTarget | null): boolean {
    return panel.value?.parentElement?.contains(element as Node | null) ?? false;
  }

  /**
   * Opens the numpad, with the focus on the keys if asked, and notes what the focus goes back to.
   */
  function show(enter: boolean, opener?: HTMLElement): void {
    if (settings.disabled || settings.readonly || stepsOnly.value || !input.value) {
      return;
    }
    entering = enter;
    returnTo = opener;
    open.value = true;
  }

  /**
   * Opens the numpad from its button, or closes it and takes the number.
   */
  function toggle(opener: HTMLElement): void {
    if (open.value) {
      open.value = false;
    } else {
      show(true, opener);
    }
  }

  /**
   * Closes the panel, giving the focus back to what opened it.
   */
  function close(): void {
    returnTo ??= input.value;
    settled = true;
    void announce('');
    open.value = false;
  }

  /**
   * Takes the number and closes, or says which rule it breaks and stays.
   */
  function confirm(): void {
    if (fault.value) {
      attempted.value = true;
      void announce(describe(fault.value));
      return;
    }
    field.applyInputValue(input.value?.value ?? '');
    close();
  }

  /**
   * Puts back the number there was and closes.
   */
  function cancel(): void {
    const { text, value } = initial;
    field.modelValue.value = value;
    edit.write({ text, start: text.length, end: text.length });
    close();
  }

  /**
   * Takes the number as the field does when it is left, and says so if the field corrected it.
   */
  async function settle(): Promise<void> {
    const typed = edit.value.value;
    const isFaulty = fault.value !== undefined;
    field.applyInputValue(input.value?.value ?? '');
    await nextTick();
    if (isFaulty && typed !== field.modelValue.value) {
      void announce(labels.value.corrected(field.textValue.value));
    }
  }

  /**
   * Gets the panel ready for the number in the field.
   */
  function start(): void {
    settled = false;
    attempted.value = false;
    fieldName.value = nameField();
    initial = { text: input.value?.value ?? '', value: field.modelValue.value };
    edit.placeCaret();
    void announce([labels.value.opened, range.value].filter(Boolean).join('. '));
  }

  /**
   * Keeps the panel open while the pointer or the focus is on a part of the field.
   */
  function onInteractOutside(event: Event): void {
    const root = input.value?.closest('[data-slot="number-field"]');
    if (root?.contains(event.target as Node)) {
      event.preventDefault();
    }
  }

  /**
   * Moves the focus to the keys when the numpad was opened from the keyboard or its button. Opened
   * by a pointer it stays in the field or, where that is covered, goes to the number over the keys.
   */
  function onOpenAutoFocus(event: Event): void {
    event.preventDefault();
    if (entering) {
      focusKeys();
    } else {
      readout.value?.focus({ preventScroll: true });
    }
  }

  /**
   * Gives the focus back, unless it has already moved elsewhere.
   */
  function onCloseAutoFocus(event: Event): void {
    event.preventDefault();
    returnTo?.focus({ preventScroll: true });
  }

  watch(
    open,
    (isOpen) => {
      if (isOpen) {
        start();
      } else if (!settled && modal()) {
        cancel();
      } else if (!settled) {
        /* Closed from outside, the focus stays where the user has put it. */
        returnTo = isInside(document.activeElement) ? input.value : undefined;
        void settle();
      }
    },
    { flush: 'sync' },
  );

  watch(
    () => field.textValue.value,
    async () => {
      await nextTick();
      if (open.value) {
        edit.placeCaret();
      } else {
        edit.sync();
      }
    },
  );

  useEventListener(input, 'input', () => {
    attempted.value = false;
  });

  return {
    cancel,
    confirm,
    error,
    fieldName,
    isInside,
    onCloseAutoFocus,
    onInteractOutside,
    onOpenAutoFocus,
    show,
    toggle,
  };
}
