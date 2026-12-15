/**
 * Classes of the group: one field surface around a control and its addons. It grows with a
 * textarea or block addons, and draws every state of the control: hover, focus, invalid and
 * disabled. The control is found by its `data-slot`, so a focused or invalid button inside an
 * addon never colors the whole field.
 *
 * Hover only strengthens the border. The `has-*` states outrank it by specificity, so focus and
 * invalid always show over hover, and a disabled field keeps its resting border. Invalid is
 * generated after focus and keeps its border while focused, as on the standalone input.
 */
export const inputGroupClasses = `
  group/input-group
  relative
  flex
  items-center

  h-control
  w-full
  min-w-0

  rounded-md
  border
  border-input

  shadow-xs
  transition-[color,box-shadow]
  outline-none

  hover:border-rule-strong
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
  has-[[data-slot=input-group-control][aria-invalid=true]]:border-destructive
  has-[[data-slot=input-group-control][aria-invalid=true]]:ring-destructive/20
  has-[[data-slot=input-group-control]:disabled]:cursor-not-allowed
  has-[[data-slot=input-group-control]:disabled]:border-input
  has-[[data-slot=input-group-control]:disabled]:opacity-50

  dark:bg-input/30
  dark:has-[[data-slot=input-group-control][aria-invalid=true]]:ring-destructive/40
`;
