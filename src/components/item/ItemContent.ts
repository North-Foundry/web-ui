/**
 * Classes of the item's text column, which may shrink so that a long name can be truncated.
 * In the smallest size it is a single line.
 */
export const itemContentClasses = `
  flex-1

  min-w-0

  group-data-[size=xs]/item:flex
  group-data-[size=xs]/item:items-baseline
  group-data-[size=xs]/item:gap-2
`;
