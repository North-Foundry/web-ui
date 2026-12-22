/**
 * What a number field allows: which rule a number breaks, when a digit is one too many and where a
 * step leads. Nothing here touches the page.
 *
 * @packageDocumentation
 */
import type { NumberNotation } from './text';

/** What a number field allows. */
export interface NumberRules {
  max?: number;
  min?: number;
  step?: number;
}

/** The rule a number breaks. */
export type NumberFault = 'max' | 'min' | 'step';

/**
 * Returns how many steps a number is from the first one, whole within rounding error.
 */
function stepsTo(value: number, step: number, min = 0): number {
  const steps = (value - min) / step;
  const whole = Math.round(steps);
  return Math.abs(steps - whole) < 1e-6 ? whole : steps;
}

/**
 * Tells whether every number the steps reach is whole as the format shows it, so that a decimal
 * could only lead to a number the field would change.
 */
export function hasWholeSteps({ min = 0, step }: NumberRules, notation: NumberNotation): boolean {
  const scale = notation.percent ? 100 : 1;
  return (
    step !== undefined &&
    [min, step].every((value) => Number.isInteger(Number((value * scale).toPrecision(12))))
  );
}

/**
 * Returns the rule a number breaks, if any; no number breaks none.
 */
export function faultOf(
  value: number | undefined,
  { min, max, step }: NumberRules,
): NumberFault | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (max !== undefined && value > max) {
    return 'max';
  }
  if (min !== undefined && value < min) {
    return 'min';
  }
  return step && !Number.isInteger(stepsTo(value, step, min)) ? 'step' : undefined;
}

/**
 * Returns the limit a number is past for good, however many digits follow: 150 of 99 at most, but
 * not 1 of at least 10, which may become 15. A number that would fit with its sign changed is let
 * through too, since the sign may come after the digits.
 */
export function limitPassed(
  value: number | undefined,
  { min, max }: NumberRules,
): 'max' | 'min' | undefined {
  if (value === undefined) {
    return undefined;
  }
  const isNegative = value < 0;
  const size = Math.abs(value);
  const limit = isNegative ? min : max;
  const other = isNegative ? max : min;
  const isInside = limit === undefined || size <= (isNegative ? -limit : limit);
  const fitsOtherSign = other !== undefined && size <= (isNegative ? other : -other);
  if (isInside || fitsOtherSign) {
    return undefined;
  }
  return isNegative ? 'min' : 'max';
}

/**
 * Returns the next number up or down: the next step on the field's grid or, without one, a step
 * from the number itself. An empty field starts from its minimum or from zero.
 */
export function stepFrom(
  value: number | undefined,
  direction: 1 | -1,
  { min, max, step }: NumberRules,
  size: number,
): number {
  const low = min ?? -Infinity;
  const high = max ?? Infinity;
  if (value === undefined) {
    return Math.min(Math.max(0, low), high);
  }
  let next = value + direction * size;
  if (step) {
    const steps = stepsTo(value, step, min);
    next = (min ?? 0) + (direction > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1) * step;
  }
  const inside = Number(next.toPrecision(12));
  if (inside > high) {
    return value > high ? high : value;
  }
  return inside < low ? (value < low ? low : value) : inside;
}
