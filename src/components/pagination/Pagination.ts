/**
 * Every message of the pagination, by code, with the parameters its sentence can use.
 */
export interface PaginationMessages {
  /**
   * Names the landmark.
   */
  'pagination.label': Record<never, never>;
  /**
   * The button that goes back one page.
   */
  'pagination.previous': Record<never, never>;
  /**
   * The button that goes on one page.
   */
  'pagination.next': Record<never, never>;
  /**
   * Names the field that holds the current page and takes the one to go to.
   */
  'pagination.page': Record<never, never>;
  /**
   * Follows the field, as in "of 12". `pageCount` is already written in the language.
   */
  'pagination.count': { pageCount: string };
}

/**
 * The code of a message of the pagination.
 */
export type PaginationMessageCode = keyof PaginationMessages;

/**
 * The page that some typed text asks for, brought within those that exist; `undefined` when it is
 * not a whole number.
 */
export function readTypedPage(text: string, pageCount = Infinity): number | undefined {
  const digits = text.trim();
  if (!/^\d+$/.test(digits)) {
    return undefined;
  }
  return Math.min(Math.max(1, Number(digits)), pageCount);
}

/**
 * Classes of the landmark: one line that reads "back, 8 of 12, on".
 */
export const paginationClasses = `
  flex
  items-center
  gap-1

  text-control
  tabular-nums
`;

/**
 * Classes of the buttons on both sides. One that leads nowhere is only `aria-disabled`, so it keeps
 * the focus of whoever pressed it to get to the last page.
 */
export const paginationStepClasses = `
  aria-disabled:pointer-events-none
  aria-disabled:opacity-40
`;

/**
 * Classes of the field with the current page. Its width follows the digits of the last page, so
 * nothing moves from one page to the next.
 */
export const paginationFieldClasses = `
  h-control-sm
  px-1

  text-center
`;

/**
 * Classes of the words after the field.
 */
export const paginationCountClasses = `
  px-1.5

  whitespace-nowrap
  text-muted-foreground
`;
