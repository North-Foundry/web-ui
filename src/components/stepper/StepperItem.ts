/**
 * Classes of a step. In a row the steps have equal widths, which the lines between their marks rely
 * on; in a column each leaves room for the line below its mark. The last step draws no line.
 */
export const stepperItemClasses = `
  group/stepper-item
  relative
  flex

  min-w-0

  data-[orientation=horizontal]:flex-1
  data-[orientation=horizontal]:flex-col
  data-[orientation=horizontal]:items-center
  data-[orientation=vertical]:items-start
  data-[orientation=vertical]:has-[~[data-slot=stepper-item]]:pb-6

  not-[:has(~[data-slot=stepper-item])]:*:data-[slot=stepper-separator]:hidden
`;
