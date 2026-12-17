/**
 * Classes of the number field's parts, after shadcn-vue's number field: the input's field with
 * the value centred between a minus button on the left and a plus button on the right, both
 * ghost icons that tint under the pointer.
 */
export const numberFieldClasses = {
  root: `
    grid
    gap-1.5
  `,
  content: `
    relative
  `,
  input: `
    px-9

    text-center
    tabular-nums
  `,
  button: `
    absolute
    top-1/2
    flex
    items-center
    justify-center

    size-7

    rounded-sm

    text-muted-foreground

    -translate-y-1/2
    outline-none
    hover:bg-accent
    hover:text-accent-foreground
    disabled:pointer-events-none
    disabled:opacity-40

    [&_svg]:size-4
  `,
  decrement: `
    left-1
  `,
  increment: `
    right-1
  `,
};
