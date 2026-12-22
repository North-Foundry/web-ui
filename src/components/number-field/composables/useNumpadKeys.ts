import { injectNumberFieldRootContext } from 'reka-ui';
import type { Ref } from 'vue';
import { computed, nextTick } from 'vue';

import type { NumpadKey } from '../../numpad';
import { stepFrom } from '../core/rules';
import type { TextEdit } from '../core/text';
import { erase, insert, isAllSelected, toggleSign } from '../core/text';
import { injectNumberFieldSettings } from '../NumberField';
import type { NumberFieldNumpadLabels } from '../NumberFieldNumpad';
import type { Announcement } from './useAnnouncement';
import type { NumberEdit } from './useNumberEdit';
import type { NumberFieldRules } from './useNumberRules';

/** The keys that type a character. */
const typingKeys: readonly NumpadKey[] = [
  ...(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const),
  'decimal',
];

/** The keys of the keyboard that stand for a key of the pad, digits aside. */
const keyboardKeys: Readonly<Record<string, NumpadKey>> = {
  ',': 'decimal',
  '.': 'decimal',
  '-': 'sign',
  Backspace: 'backspace',
  Delete: 'clear',
};

/**
 * Carries out the keys of the pad on the number in the field, and tells which have nothing to do.
 */
export function useNumpadKeys(
  edit: NumberEdit,
  { fractionLimit, isSigned, refusalOf, rules }: NumberFieldRules,
  labels: Readonly<Ref<NumberFieldNumpadLabels>>,
  announce: Announcement['announce'],
) {
  const field = injectNumberFieldRootContext();
  const { props: settings } = injectNumberFieldSettings();
  const { current, format, notation, placeCaret, text, value, write } = edit;

  /** The keys with nothing to do: steps with nowhere to go and digits there is no room for. */
  const idleKeys = computed<NumpadKey[]>(() => {
    const { min, max } = settings;
    const number = value.value;
    const keys = typingKeys.filter((key) => !attempt(characterOf(key)).edit);
    if (number !== undefined && max !== undefined && number >= max) {
      keys.push('increase');
    }
    if (number !== undefined && min !== undefined && number <= min) {
      keys.push('decrease');
    }
    return keys;
  });

  /**
   * Returns the character a digit or the decimal key types.
   */
  function characterOf(key: NumpadKey): string {
    return key === 'decimal' ? notation.value.decimal : (notation.value.digits[Number(key)] ?? key);
  }

  /**
   * Returns the edit a typed character makes, or why the field has no room for it.
   */
  function attempt(typed: string): { edit?: TextEdit; refusal: string } {
    const before = current();
    const after = insert(before, typed, notation.value);
    const hasTwoSeparators = after.text.split(notation.value.decimal).length > 2;
    if (hasTwoSeparators || !field.validate(after.text)) {
      return { refusal: '' };
    }
    const refusal = refusalOf(after.text, before.text);
    return refusal ? { refusal } : { edit: after, refusal };
  }

  /**
   * Puts a character in the field, or returns why there is no room for it.
   */
  function type(typed: string): string {
    const { edit: after, refusal } = attempt(typed);
    if (after) {
      write(after);
    }
    return refusal;
  }

  /**
   * Changes the number's sign, leaving it selected if it was.
   */
  function changeSign(): void {
    const before = current();
    write(toggleSign(before, notation.value));
    if (isAllSelected(before)) {
      placeCaret();
    }
  }

  /**
   * Moves the number one step and takes it, as the field's own buttons do.
   */
  async function step(direction: 1 | -1): Promise<void> {
    const next = stepFrom(value.value, direction, rules.value, settings.step ?? 1);
    field.applyInputValue(format(next));
    await nextTick();
    placeCaret();
  }

  /**
   * Carries out a key of the pad and tells assistive technology what the field now holds.
   */
  async function press(key: NumpadKey): Promise<void> {
    let refusal = '';
    switch (key) {
      case 'backspace':
        write(erase(current(), notation.value));
        break;
      case 'clear':
        write({ text: '', start: 0, end: 0 });
        break;
      case 'sign':
        changeSign();
        break;
      case 'increase':
        await step(1);
        break;
      case 'decrease':
        await step(-1);
        break;
      default:
        refusal = type(characterOf(key));
    }
    void announce([text.value || labels.value.empty, refusal].filter(Boolean).join('. '));
  }

  /**
   * Returns the key of the pad a key of the keyboard stands for, if the pad has it.
   */
  function keyFor(typed: string): NumpadKey | undefined {
    const key = /^\d$/.test(typed) ? (typed as NumpadKey) : keyboardKeys[typed];
    const isMissing =
      (key === 'decimal' && !fractionLimit.value) || (key === 'sign' && !isSigned.value);
    return isMissing ? undefined : key;
  }

  return { idleKeys, keyFor, press };
}
