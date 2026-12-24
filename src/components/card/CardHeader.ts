/**
 * Classes of the card's header: the title over the description, and a column for the action.
 */
export const cardHeaderClasses = `
  grid
  auto-rows-min
  items-start
  gap-x-4
  gap-y-1

  min-w-0
  px-(--card-space)

  has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto]
`;
