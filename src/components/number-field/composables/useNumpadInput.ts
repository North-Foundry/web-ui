import { useEventListener } from '@vueuse/core';
import type { Ref } from 'vue';

import type { Announcement } from './useAnnouncement';
import type { NumberEdit } from './useNumberEdit';
import type { NumberFieldRules } from './useNumberRules';
import type { NumpadPanel } from './useNumpadPanel';

/** What the field's events act on. */
export interface NumpadInputOptions {
  announce: Announcement['announce'];
  edit: NumberEdit;
  /** Moves the focus to the keys. */
  focusKeys: () => void;
  open: Readonly<Ref<boolean>>;
  opensOnPress: () => boolean;
  panel: NumpadPanel;
  rules: NumberFieldRules;
}

/**
 * Listens to the field's text box: a press or Alt+Down opens the numpad and, while it is open,
 * typing keeps to the rules and the field leaves the number alone until it is confirmed.
 */
export function useNumpadInput({
  announce,
  edit: { current, input },
  focusKeys,
  open,
  opensOnPress,
  panel,
  rules,
}: NumpadInputOptions): void {
  useEventListener(input, 'click', (event) => {
    if (opensOnPress() && !open.value) {
      /* A click with no pointer behind it is a screen reader's, which then needs the keys. */
      panel.show(event.detail === 0 && !(event as PointerEvent).pointerType);
    }
  });

  /* Typed digits there is no room for are refused, like the pad's, instead of changed later. */
  useEventListener(input, 'beforeinput', (event: InputEvent) => {
    if (!open.value || !event.data || event.isComposing) {
      return;
    }
    const { text: before, start, end } = current();
    const after = before.slice(0, start) + event.data + before.slice(end);
    const refusal = rules.refusalOf(after, before);
    if (refusal) {
      event.preventDefault();
      void announce(refusal);
    }
  });

  /*
   * The field takes its number when it loses the focus. While the focus only moves to the pad the
   * number is still being written, so the field is not told.
   */
  useEventListener(
    input,
    'blur',
    (event: FocusEvent) => {
      if (panel.isInside(event.relatedTarget)) {
        event.stopImmediatePropagation();
      }
    },
    { capture: true },
  );
  useEventListener(
    input,
    'change',
    (event) => {
      if (open.value) {
        event.stopImmediatePropagation();
      }
    },
    { capture: true },
  );

  /* Captured before the field's own handler, which would step the number and take it on Enter. */
  useEventListener(
    input,
    'keydown',
    (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown' && event.altKey) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (open.value) {
          focusKeys();
        } else {
          panel.show(true);
        }
      } else if (event.key === 'Enter' && open.value && !event.isComposing) {
        event.preventDefault();
        event.stopImmediatePropagation();
        panel.confirm();
      }
    },
    { capture: true },
  );
}
