/**
 * One validation error, as a message or as an object carrying one, the shape most form libraries
 * report.
 */
export type FieldErrorItem = string | { message?: string } | undefined;

/**
 * Classes of the field error.
 */
export const fieldErrorClasses = 'text-control font-normal text-destructive';

/**
 * Classes of the list shown when a field has more than one error.
 */
export const fieldErrorListClasses = `
  flex
  flex-col
  gap-1

  ml-4

  list-disc
`;

/**
 * Reduces errors to their distinct, non-empty messages, in the order they were reported.
 */
export function fieldErrorMessages(errors: readonly FieldErrorItem[] | undefined): string[] {
  const messages = (errors ?? []).map((error) => {
    return typeof error === 'string' ? error : error?.message;
  });
  return [...new Set(messages.filter((message): message is string => Boolean(message)))];
}
