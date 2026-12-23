/**
 * Classes of a step's button: the mark above its text in a row, beside it in a column.
 */
export const stepperTriggerClasses = `
  flex
  gap-2

  min-w-0
  max-w-full
  p-1

  rounded-md

  outline-none

  focus-visible:ring-3
  focus-visible:ring-ring/50
  disabled:pointer-events-none
  data-[orientation=horizontal]:flex-col
  data-[orientation=horizontal]:items-center
  data-[orientation=horizontal]:text-center
  data-[orientation=vertical]:items-start
  data-[orientation=vertical]:gap-3
  data-[orientation=vertical]:text-start
`;
