/**
 * Classes of the line from a step's mark to the next one, in the accent once the step is done.
 */
export const stepperSeparatorClasses = `
  absolute

  bg-border

  transition-colors

  data-[orientation=horizontal]:start-[calc(50%+--spacing(6))]
  data-[orientation=horizontal]:top-4.75
  data-[orientation=horizontal]:h-0.5
  data-[orientation=horizontal]:w-[calc(100%---spacing(12))]
  data-[orientation=vertical]:start-4.75
  data-[orientation=vertical]:top-11
  data-[orientation=vertical]:bottom-1
  data-[orientation=vertical]:w-0.5
  data-[state=completed]:bg-primary
`;
