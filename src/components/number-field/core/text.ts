/**
 * The number in a text box as text: how a locale writes it, what each key does to it and what it is
 * worth. Nothing here touches the page.
 *
 * @packageDocumentation
 */

/** How the field's locale and format write a number. */
export interface NumberNotation {
  decimal: string;
  digits: string[];
  fractionDigits: number;
  group: string;
  minus: string;
  percent: boolean;
}

/**
 * Reads the notation of a locale and format from what `Intl.NumberFormat` writes.
 */
export function numberNotation(
  locale: string,
  options: Intl.NumberFormatOptions = {},
): NumberNotation {
  const { maximumFractionDigits, numberingSystem } = new Intl.NumberFormat(
    locale,
    options,
  ).resolvedOptions();
  const parts = new Intl.NumberFormat(locale, {
    ...options,
    currencySign: 'standard',
    maximumFractionDigits: 1,
    maximumSignificantDigits: undefined,
    minimumFractionDigits: 1,
    minimumSignificantDigits: undefined,
    notation: 'standard',
    signDisplay: 'auto',
    useGrouping: true,
  }).formatToParts(-1234567.5);
  const digit = new Intl.NumberFormat(locale, { numberingSystem, useGrouping: false });

  /**
   * Returns the text of a part of the sample number, or the given one where it has none.
   */
  function part(type: Intl.NumberFormatPartTypes, fallback: string): string {
    return parts.find((item) => item.type === type)?.value ?? fallback;
  }

  return {
    decimal: part('decimal', '.'),
    digits: Array.from({ length: 10 }, (_, value) => digit.format(value)),
    fractionDigits: maximumFractionDigits ?? 0,
    group: part('group', ''),
    minus: part('minusSign', '-'),
    percent: options.style === 'percent',
  };
}

/** A text box's text and the selection in it, collapsed where it is only a caret. */
export interface TextEdit {
  text: string;
  start: number;
  end: number;
}

/**
 * Tells whether a character is a digit, in the locale's writing or the Latin one.
 */
function isDigit(char: string | undefined, notation: NumberNotation): boolean {
  return char !== undefined && (notation.digits.includes(char) || /^\d$/.test(char));
}

/**
 * Returns where the digits begin and end in a text that may carry a unit, or its end twice where
 * it has none.
 */
function digitSpan(text: string, notation: NumberNotation): [number, number] {
  const chars = [...text].map((char) => isDigit(char, notation) || char === notation.decimal);
  const first = chars.indexOf(true);
  return first < 0 ? [text.length, text.length] : [first, chars.lastIndexOf(true) + 1];
}

/**
 * Returns the edit of a text whose caret stands after its last digit, before any unit.
 */
export function atEnd(text: string, notation: NumberNotation): TextEdit {
  const [, end] = digitSpan(text, notation);
  return { text, start: end, end };
}

/**
 * Tells whether an edit has the whole text selected, so that what is typed takes its place.
 */
export function isAllSelected({ text, start, end }: TextEdit): boolean {
  return text.length > 0 && start === 0 && end === text.length;
}

/**
 * Drops the thousands separators, which would end up in the wrong place as digits come and go; the
 * field writes them again once the number is taken.
 */
function withoutGroups({ text, start, end }: TextEdit, notation: NumberNotation): TextEdit {
  const { group } = notation;
  if (!group) {
    return { text, start, end };
  }

  /**
   * Drops the separators that stand between two digits of a piece of the text.
   */
  function strip(until: number): string {
    return [...text]
      .filter(
        (char, index) =>
          index < until &&
          !(
            char === group &&
            isDigit(text[index - 1], notation) &&
            isDigit(text[index + 1], notation)
          ),
      )
      .join('');
  }

  return { text: strip(text.length), start: strip(start).length, end: strip(end).length };
}

/**
 * Counts the digits after the decimal separator.
 */
export function fractionLength(text: string, notation: NumberNotation): number {
  const index = text.indexOf(notation.decimal);
  return index < 0
    ? 0
    : [...text.slice(index)].filter((char) => isDigit(char, notation)).length;
}

/**
 * Puts a digit or the decimal separator in place of the selection. A caret past the number, after
 * its unit, moves back to the number's end, and a leading zero gives way to the first digit.
 */
export function insert(edit: TextEdit, typed: string, notation: NumberNotation): TextEdit {
  const { text, start, end } = withoutGroups(edit, notation);
  const [first, last] = digitSpan(text, notation);
  const isCaret = start === end;
  const from = isCaret && first < last ? Math.min(start, last) : start;
  const to = isCaret ? from : end;
  let before = text.slice(0, from);
  const after = text.slice(to);

  if (typed === notation.decimal) {
    if (!isDigit(before.at(-1), notation)) {
      before += notation.digits[0];
    }
  } else if (
    isDigit(typed, notation) &&
    before.at(-1) === notation.digits[0] &&
    !isDigit(before.at(-2), notation) &&
    before.at(-2) !== notation.decimal
  ) {
    before = before.slice(0, -1);
  }

  const caret = before.length + typed.length;
  return { text: before + typed + after, start: caret, end: caret };
}

/**
 * Deletes the selection or, with a caret or the whole text selected, the digit before the caret or
 * the last one. A text left with no digits is emptied, so no unit stays behind.
 */
export function erase(edit: TextEdit, notation: NumberNotation): TextEdit {
  const plain = withoutGroups(edit, notation);
  const [first, last] = digitSpan(plain.text, notation);
  let { start, end } = plain;
  if (isAllSelected(plain) || start === end) {
    end = isAllSelected(plain) ? last : Math.min(end, last);
    start = Math.max(end - 1, end > first ? first : 0);
  }
  const text = plain.text.slice(0, start) + plain.text.slice(end);
  const empty = ![...text].some((char) => isDigit(char, notation));
  return empty ? { text: '', start: 0, end: 0 } : { text, start, end: start };
}

/**
 * Adds the minus sign to a number or takes it away.
 */
export function toggleSign(edit: TextEdit, notation: NumberNotation): TextEdit {
  const { text } = edit;
  const sign = [notation.minus, '-', '−'].find((mark) => text.includes(mark));
  const next = sign ? text.replace(sign, '') : notation.minus + text;
  return atEnd(next, notation);
}

/**
 * Reads the number a text shows, a percentage as its fraction, or nothing where it has no digits.
 */
export function readNumber(text: string, notation: NumberNotation): number | undefined {
  const { text: plain } = withoutGroups({ text, start: 0, end: 0 }, notation);
  const [first, last] = digitSpan(plain, notation);
  const latin = [...plain.slice(first, last)]
    .map((char) => {
      const digit = notation.digits.indexOf(char);
      return digit < 0 ? char : String(digit);
    })
    .join('')
    .replace(notation.decimal, '.');
  const size = latin ? Number(latin) : Number.NaN;
  if (Number.isNaN(size)) {
    return undefined;
  }
  const negative = [notation.minus, '-', '−', '('].some((mark) => plain.includes(mark));
  const value = notation.percent ? Number((size / 100).toPrecision(15)) : size;
  return negative ? -value : value;
}
