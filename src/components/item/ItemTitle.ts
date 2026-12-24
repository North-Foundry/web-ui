/**
 * Classes of the item's title. On the single line of the smallest size it gives way last.
 */
export const itemTitleClasses = `
  font-medium
  wrap-anywhere

  group-data-[size=xs]/item:max-w-full
  group-data-[size=xs]/item:shrink-0
  group-data-[size=xs]/item:truncate
  group-data-[size=xs]/item:not-last:max-w-2/3
`;
