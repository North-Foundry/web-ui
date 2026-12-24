/**
 * Classes of the card's footer, which wraps onto more lines when its buttons do not fit.
 */
export const cardFooterClasses = `
  flex
  flex-wrap
  items-center
  gap-2

  px-(--card-space)
  py-[min(var(--card-space),--spacing(4))]

  rounded-b-[calc(var(--radius-md)-1px)]
  border-t
  border-border
`;
