import type { NumpadLabels } from '../numpad'
import { numpadLabels } from '../numpad/Numpad'
import type { NumberFault } from './core/rules'

/** Classes of the panel a number field's numpad opens in. */
export const numberFieldNumpadClasses = {
  panel: `
    flex
    flex-col
    gap-2

    w-56
    p-2
    pointer-coarse:w-72
  `,
  scrollable: `
    max-h-(--reka-popover-content-available-height)

    overflow-y-auto
  `,
  actions: `
    grid
    grid-cols-2
    gap-1.5
  `,
  action: `
    w-full
    h-control
    pointer-coarse:h-11
  `
}

/**
 * Classes of the numpad's dialog: the number over the keys and, on a screen as low as a phone on
 * its side, beside them.
 */
export const numberFieldNumpadDialogClasses = {
  panel: `
    gap-3
    short:grid-cols-2
    short:grid-rows-[auto_auto_1fr_auto]
    short:gap-x-4

    w-80
    max-w-[calc(100%-2rem)]
    sm:max-w-[calc(100%-2rem)]
    short:w-xl
  `,
  header: `
    short:col-span-2

    text-left
  `,
  readout: `
    h-12

    text-center
    text-title
    tabular-nums
    md:text-title
  `,
  pad: `
    short:col-start-2
    short:row-span-3
    short:row-start-2
  `,
  actions: `
    gap-2
    short:row-start-4
  `,
  action: `
    h-11

    text-control-touch
  `
}

/** The texts of the numpad: its keys, its two buttons and what it says about the number. */
export interface NumberFieldNumpadLabels extends NumpadLabels {
  cancel: string,
  close: string,
  corrected: (value: string) => string,
  empty: string,
  fraction: (digits: number) => string,
  max: (value: string) => string,
  min: (value: string) => string,
  ok: string,
  opened: string,
  range: (min: string, max: string) => string,
  step: (value: string) => string
}

/** The texts used where the caller gives none. */
export const numberFieldNumpadLabels: NumberFieldNumpadLabels = {
  ...numpadLabels,
  cancel: 'Cancel',
  close: 'Close',
  corrected: (value) => `Changed to ${value}`,
  empty: 'Empty',
  fraction: (digits) =>
    ['Whole numbers only', '1 decimal at most'][digits] ?? `${digits} decimals at most`,
  max: (value) => `Maximum ${value}`,
  min: (value) => `Minimum ${value}`,
  ok: 'OK',
  opened: 'Numeric keypad open',
  range: (min, max) => `${min} to ${max}`,
  step: (value) => `In steps of ${value}`
}

/** Why a number was not taken: the rule it breaks and the numpad's own words for it. */
export interface NumberFieldNumpadError {
  message: string,
  rule: NumberFault
}
