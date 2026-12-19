/**
 * Classes of the jump button: centred on the thread's edge, it fades and slides out of view
 * while there is nothing more to scroll to in its direction.
 */
export const messageScrollerButtonClasses = `
  absolute
  left-1/2
  -translate-x-1/2

  rounded-full
  border
  border-border

  bg-background

  text-foreground

  shadow-float
  transition-[translate,scale,opacity]
  duration-200

  hover:bg-muted
  hover:text-foreground
  data-[active=false]:pointer-events-none
  data-[active=false]:scale-95
  data-[active=false]:opacity-0
  data-[active=false]:duration-400
  data-[active=false]:ease-in
  data-[active=true]:translate-y-0
  data-[active=true]:scale-100
  data-[active=true]:opacity-100
  data-[active=true]:ease-out
  data-[direction=end]:bottom-4
  data-[direction=end]:data-[active=false]:translate-y-full
  data-[direction=start]:top-4
  data-[direction=start]:data-[active=false]:-translate-y-full

  data-[direction=start]:[&_svg]:rotate-180
`;
