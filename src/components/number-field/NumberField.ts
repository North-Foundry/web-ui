import type { NumberFieldRootProps } from 'reka-ui';
import { createContext } from 'reka-ui';
import type { ComputedRef, Ref, ShallowRef } from 'vue';

import { buttonVariants } from '../button/Button';
import { buttonGroupVariants } from '../button-group/ButtonGroup';

/**
 * How a number field looks: as the theme draws one, wherever that puts the buttons, or as a minus
 * button, the value and a plus button joined into one control in every theme.
 */
export type NumberFieldVariant = 'default' | 'joined';

/** The numpad of a number field, as its input and its button see it. */
export interface NumberFieldNumpadHandle {
  id: string;
  /** Whether the number in the field breaks a rule the numpad is showing. */
  invalid: Readonly<Ref<boolean>>;
  open: Readonly<Ref<boolean>>;
  /** Whether the numpad stands in for the device's on-screen keyboard. */
  replacesKeyboard: Readonly<Ref<boolean>>;
  toggle: (opener: HTMLElement) => void;
}

/** What the root of a number field shares with its parts beyond reka-ui's own context. */
interface NumberFieldSettings {
  numpad: ShallowRef<NumberFieldNumpadHandle | undefined>;
  props: NumberFieldRootProps;
  /** Whether the value only moves by steps and cannot be typed. */
  stepsOnly: ComputedRef<boolean>;
  variant: ComputedRef<NumberFieldVariant>;
}

export const [injectNumberFieldSettings, provideNumberFieldSettings] =
  createContext<NumberFieldSettings>('NumberField');

/**
 * Classes of the number field's parts, after shadcn-vue's number field: the input's field with
 * the value centred between a minus button on the left and a plus button on the right, both
 * ghost icons that tint under the pointer.
 */
export const numberFieldClasses = {
  root: `
    grid
    gap-1.5
  `,
  content: `
    relative
  `,
  input: `
    px-9

    text-center
    tabular-nums
  `,
  button: `
    absolute
    top-1/2
    flex
    items-center
    justify-center

    size-7

    rounded-sm

    text-muted-foreground

    -translate-y-1/2
    outline-none
    hover:bg-accent
    hover:text-accent-foreground
    disabled:pointer-events-none
    disabled:opacity-40

    [&_svg]:size-4
  `,
  decrement: `
    left-1
  `,
  increment: `
    right-1
  `,
};

/**
 * Classes of the input while the value cannot be typed: no text cursor, since there is nothing to
 * edit, though it still takes the focus for the keys that step it. Some themes colour the cursor,
 * hence the importance.
 */
export const stepsOnlyInputClasses = 'cursor-default caret-transparent!';

/**
 * Classes of the joined variant's parts. They are a button group of outline buttons around an
 * input, and carry the same slots, so every theme already draws them.
 */
export const joinedNumberFieldClasses = {
  content: `
    ${buttonGroupVariants({ orientation: 'horizontal' })}

    w-full
  `,
  input: `
    text-center
    tabular-nums
  `,
  button: buttonVariants({ variant: 'outline', size: 'icon' }),
};
