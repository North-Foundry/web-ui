import type { Ref } from 'vue';
import { computed } from 'vue';

import type { NumberFault, NumberRules } from '../core/rules';
import { faultOf, hasWholeSteps, limitPassed } from '../core/rules';
import { fractionLength, readNumber } from '../core/text';
import { injectNumberFieldSettings } from '../NumberField';
import type { NumberFieldNumpadLabels } from '../NumberFieldNumpad';
import type { NumberEdit } from './useNumberEdit';

/** The rules of a number field and the words for them, as `useNumberRules` returns them. */
export type NumberFieldRules = ReturnType<typeof useNumberRules>;

/**
 * Holds the number in the field against the field's range, step and format, and puts in words what
 * is wrong with it.
 */
export function useNumberRules(
  { format, notation, value }: NumberEdit,
  labels: Readonly<Ref<NumberFieldNumpadLabels>>,
) {
  const { props: settings } = injectNumberFieldSettings();

  const rules = computed<NumberRules>(() =>
    settings.allowInvalid
      ? {}
      : {
          max: settings.max,
          min: settings.min,
          step: settings.stepSnapping === false ? undefined : (settings.step ?? 1),
        },
  );

  /** How many decimals a number may have: none where the steps are whole, else the format's. */
  const fractionLimit = computed(() =>
    hasWholeSteps(rules.value, notation.value) ? 0 : notation.value.fractionDigits,
  );

  /** Whether the field takes numbers below zero. */
  const isSigned = computed(() => settings.min === undefined || settings.min < 0);

  /** The rule the number breaks, if any. */
  const fault = computed(() => faultOf(value.value, rules.value));

  /** The range the field takes, as far as it has one, in words. */
  const range = computed(() => {
    const { min, max } = settings;
    if (min !== undefined && max !== undefined) {
      return labels.value.range(format(min), format(max));
    }
    if (min !== undefined) {
      return labels.value.min(format(min));
    }
    return max === undefined ? '' : labels.value.max(format(max));
  });

  /**
   * Puts a rule in words.
   */
  function describe(rule: NumberFault): string {
    switch (rule) {
      case 'max':
        return labels.value.max(format(settings.max ?? 0));
      case 'min':
        return labels.value.min(format(settings.min ?? 0));
      case 'step':
        return labels.value.step(format(settings.step ?? 1));
    }
  }

  /**
   * Tells whether an edit adds a decimal the number has no room for.
   */
  function hasTooManyDecimals(after: string, before: string): boolean {
    const length = fractionLength(after, notation.value);
    return length > fractionLimit.value && length > fractionLength(before, notation.value);
  }

  /**
   * Returns why a text cannot take the place of another in the field, or nothing where it can.
   */
  function refusalOf(after: string, before: string): string {
    if (hasTooManyDecimals(after, before)) {
      return labels.value.fraction(fractionLimit.value);
    }
    const limit = limitPassed(readNumber(after, notation.value), rules.value);
    return limit ? describe(limit) : '';
  }

  return { describe, fault, fractionLimit, isSigned, range, refusalOf, rules };
}
