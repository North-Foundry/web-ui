import { onScopeDispose } from 'vue';

/** The keys that are not digits, by what they do. */
export type NumpadAction =
  | 'backspace'
  | 'clear'
  | 'decimal'
  | 'decrease'
  | 'increase'
  | 'sign';

/** A key of the pad: a digit, always written 0 to 9 whatever the locale shows, or an action. */
export type NumpadKey = `${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}` | NumpadAction;

/** The names assistive technology reads for the pad and its keys, and the clear key's legend. */
export interface NumpadLabels {
  backspace: string;
  clear: string;
  clearKey: string;
  decimal: string;
  decrease: string;
  increase: string;
  pad: string;
  sign: string;
}

/** The labels used where the caller gives none. */
export const numpadLabels: NumpadLabels = {
  backspace: 'Delete last digit',
  clear: 'Clear',
  clearKey: 'C',
  decimal: 'Decimal separator',
  decrease: 'Decrease',
  increase: 'Increase',
  pad: 'Numeric keypad',
  sign: 'Change sign',
};

/** How large the keys are: a control's height, or more for a pad in a dialog of its own. */
export type NumpadSize = 'default' | 'lg';

/** Classes of the pad: four columns of equal keys, taller where the pointer is a finger. */
export const numpadClasses = {
  root: `
    grid
    grid-cols-4

    select-none
    touch-manipulation
  `,
  key: `
    w-full

    tabular-nums

    aria-disabled:opacity-50
  `,
};

/** Classes each size adds to the pad, to its keys and to the icons on them. */
export const numpadSizeClasses: Record<NumpadSize, { root: string; key: string; icon: string }> = {
  default: {
    root: `
      gap-1.5
    `,
    key: `
      h-control
      pointer-coarse:h-11

      text-base
    `,
    icon: '',
  },
  lg: {
    root: `
      gap-2
    `,
    key: `
      h-12

      text-lg
    `,
    icon: `
      size-5
    `,
  },
};

/** Where a key sits: its column, counted from 0, and how many columns it covers. */
interface NumpadCell {
  key: NumpadKey;
  column: number;
  span: number;
}

/**
 * Lays the keys out in rows, 1-2-3 at the top as on a phone, with the editing and stepping keys
 * down the last column. The zero widens over the places of the keys a number has no use for.
 */
export function numpadRows(decimal: boolean, signed: boolean): NumpadCell[][] {
  const zeroColumn = signed ? 1 : 0;
  const last: NumpadCell[] = [
    { key: '0', column: zeroColumn, span: (decimal ? 2 : 3) - zeroColumn },
    { key: 'decrease', column: 3, span: 1 },
  ];
  if (signed) {
    last.unshift({ key: 'sign', column: 0, span: 1 });
  }
  if (decimal) {
    last.splice(-1, 0, { key: 'decimal', column: 2, span: 1 });
  }
  const full: NumpadKey[][] = [
    ['1', '2', '3', 'backspace'],
    ['4', '5', '6', 'clear'],
    ['7', '8', '9', 'increase'],
  ];
  return [...full.map((row) => row.map((key, column) => ({ key, column, span: 1 }))), last];
}

/**
 * Returns the key an arrow, Home or End moves to from `from`, which is `from` itself at an edge,
 * or nothing for any other keyboard key.
 */
export function nextNumpadKey(
  rows: NumpadCell[][],
  from: NumpadKey,
  pressed: string,
): NumpadKey | undefined {
  const rowIndex = rows.findIndex((row) => row.some((cell) => cell.key === from));
  const row = rows[rowIndex];
  if (!row) {
    return undefined;
  }
  const index = row.findIndex((cell) => cell.key === from);
  const column = row[index]?.column ?? 0;

  switch (pressed) {
    case 'ArrowLeft':
      return row[Math.max(index - 1, 0)]?.key;
    case 'ArrowRight':
      return row[Math.min(index + 1, row.length - 1)]?.key;
    case 'Home':
      return row[0]?.key;
    case 'End':
      return row.at(-1)?.key;
    case 'ArrowUp':
    case 'ArrowDown': {
      const target = rows[rowIndex + (pressed === 'ArrowUp' ? -1 : 1)];
      const under = target?.find(
        (cell) => column >= cell.column && column < cell.column + cell.span,
      );
      return under?.key ?? from;
    }
    default:
      return undefined;
  }
}

/** The keys that repeat while held. */
const repeatingKeys: readonly NumpadKey[] = ['backspace', 'decrease', 'increase'];

/** How long a key is held before it repeats, and the time between repeats, in milliseconds. */
const repeatDelay = 450;
const repeatInterval = 90;

/**
 * Turns pointer and click events into presses. A click presses once, which covers the keyboard and
 * assistive technology; a repeating key held down presses on, and its closing click is dropped.
 */
export function useNumpadPress(press: (key: NumpadKey) => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let repeated = false;

  /**
   * Stops a repeat in course.
   */
  function release(): void {
    clearTimeout(timer);
    timer = undefined;
  }

  /**
   * Presses the key and asks for the next repeat.
   */
  function repeat(key: NumpadKey): void {
    repeated = true;
    press(key);
    timer = setTimeout(() => repeat(key), repeatInterval);
  }

  /**
   * Starts waiting for a hold on the keys that repeat.
   */
  function hold(key: NumpadKey, event: PointerEvent): void {
    release();
    repeated = false;
    if (event.button === 0 && repeatingKeys.includes(key)) {
      timer = setTimeout(() => repeat(key), repeatDelay);
    }
  }

  /**
   * Presses once, unless the click ends a hold that has already pressed.
   */
  function click(key: NumpadKey): void {
    release();
    if (!repeated) {
      press(key);
    }
    repeated = false;
  }

  onScopeDispose(release);

  return { click, hold, release };
}
