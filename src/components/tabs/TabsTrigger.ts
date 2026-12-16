/**
 * One tab: flat in the list's colour, lifted onto the background with a soft shadow when active.
 */
export const tabsTriggerClasses = `
  inline-flex
  flex-1
  items-center
  justify-center
  gap-1.5

  h-[calc(100%-1px)]
  px-2
  py-1

  rounded-md
  border
  border-transparent

  text-control
  font-medium
  whitespace-nowrap
  text-foreground
  dark:text-muted-foreground

  transition-[color,box-shadow]

  focus-visible:border-ring
  focus-visible:ring-[3px]
  focus-visible:ring-ring/50
  focus-visible:outline-1
  focus-visible:outline-ring

  disabled:pointer-events-none
  disabled:opacity-50

  data-[state=active]:bg-background
  data-[state=active]:shadow-sm
  dark:data-[state=active]:border-input
  dark:data-[state=active]:bg-input/30
  dark:data-[state=active]:text-foreground

  [&_svg]:pointer-events-none
  [&_svg]:shrink-0
  [&_svg:not([class*='size-'])]:size-4
`;
