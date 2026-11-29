/**
 * Classes of the group: one field surface around a control and its addons. It grows with a
 * textarea or block addons, and takes the control's focus and invalid states.
 */
export const inputGroupClasses = `
  group/input-group
  relative
  flex
  items-center

  h-9
  w-full
  min-w-0

  rounded-md
  border
  border-input

  shadow-xs
  transition-[color,box-shadow]
  outline-none

  has-[>textarea]:h-auto
  has-[>[data-align=inline-start]]:[&>input]:pl-2
  has-[>[data-align=inline-end]]:[&>input]:pr-2
  has-[>[data-align=block-start]]:h-auto
  has-[>[data-align=block-start]]:flex-col
  has-[>[data-align=block-start]]:[&>input]:pb-3
  has-[>[data-align=block-end]]:h-auto
  has-[>[data-align=block-end]]:flex-col
  has-[>[data-align=block-end]]:[&>input]:pt-3
  has-[[data-slot=input-group-control]:focus-visible]:border-ring
  has-[[data-slot=input-group-control]:focus-visible]:ring-3
  has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50
  has-[[data-slot][aria-invalid=true]]:border-destructive
  has-[[data-slot][aria-invalid=true]]:ring-destructive/20

  dark:bg-input/30
  dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40
`;
