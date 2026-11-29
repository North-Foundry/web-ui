/**
 * Classes shared by the group's input and textarea. The control only handles text entry; the group
 * draws the field's border, surface, hover, focus ring and disabled dimming instead.
 *
 * The standalone input and textarea declare those surface utilities under variants, such as
 * `dark:hover:bg-input/50`. `cn` only drops a utility when a later one has the same variants, so
 * each of them is cleared here with the very same variants; otherwise it survives the merge and
 * paints a second surface inside the field. `tests/input-group.test.ts` in the Storybook app
 * fails when a surface utility leaks through.
 */
export const inputGroupControlClasses = `
  flex-1

  rounded-none
  border-0

  bg-transparent

  shadow-none

  focus-visible:ring-0
  disabled:opacity-100

  dark:bg-transparent
  dark:hover:bg-transparent
`;
