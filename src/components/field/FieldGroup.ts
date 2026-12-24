/**
 * Classes of the field group: the stack of fields inside a set or a form. It is the container that
 * responsive fields measure, and a nested group or a checkbox group packs tighter.
 */
export const fieldGroupClasses = `
  group/field-group
  @container/field-group
  flex
  flex-col
  gap-5

  w-full

  data-[slot=checkbox-group]:gap-3
  *:data-[slot=field-group]:gap-4
`;
