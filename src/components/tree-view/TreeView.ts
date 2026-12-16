/**
 * What an indent column draws in front of a row. Themes without connector lines leave every column
 * blank; they only indent.
 *
 * - `line`: a vertical line, because an ancestor further left still has siblings below.
 * - `blank`: nothing, because that ancestor was the last of its siblings.
 * - `tee`: the row's own connector, with more siblings below it.
 * - `elbow`: the row's own connector, as the last of its siblings.
 */
export type TreeViewGuide = 'line' | 'blank' | 'tee' | 'elbow';

/**
 * The part of a Reka flattened tree item the layout needs.
 */
export interface TreeViewFlatItem {
  level: number;
}

/**
 * A visible row and the guides drawn in its indent columns, one per level above its own.
 */
export interface TreeViewRow<I extends TreeViewFlatItem> {
  item: I;
  guides: TreeViewGuide[];
}

/**
 * Works out the connector guides of every visible row, in the order Reka flattens them.
 *
 * Root rows get none. A row at level `n` gets `n - 1` columns: for each ancestor below the root a
 * `line` while that ancestor has siblings further down, otherwise `blank`, then its own `tee` or
 * `elbow`. A row is the last of its siblings when no later row reaches its level before one climbs
 * above it.
 */
export function treeViewRows<I extends TreeViewFlatItem>(items: readonly I[]): TreeViewRow<I>[] {
  const isLast = items.map((item, index) => {
    for (const next of items.slice(index + 1)) {
      if (next.level < item.level) {
        return true;
      }
      if (next.level === item.level) {
        return false;
      }
    }
    return true;
  });

  /**
   * Whether the ancestor at each level of the current branch was the last of its siblings.
   */
  const lastAtLevel: boolean[] = [];

  return items.map((item, index) => {
    lastAtLevel[item.level] = isLast[index] ?? true;
    lastAtLevel.length = item.level + 1;

    const guides: TreeViewGuide[] = [];
    for (let level = 2; level < item.level; level += 1) {
      guides.push(lastAtLevel[level] ? 'blank' : 'line');
    }
    if (item.level > 1) {
      guides.push(isLast[index] ? 'elbow' : 'tee');
    }

    return { item, guides };
  });
}

/**
 * The tree's list: a plain column of rows with a little air around them.
 */
export const treeViewClasses = `
  flex
  flex-col
  gap-px

  p-1

  text-control
  text-foreground
`;

/**
 * One row, after the file tree of shadcn-vue's sidebar block: a rounded line that lights up under
 * the pointer and stays lit while selected.
 */
export const treeViewItemClasses = `
  flex
  items-center
  gap-1.5

  h-control-sm
  pr-2

  rounded-md

  outline-none
  cursor-default
  select-none

  hover:bg-accent
  hover:text-accent-foreground
  focus-visible:ring-[3px]
  focus-visible:ring-ring/50
  data-selected:bg-accent
  data-selected:font-medium
  data-selected:text-accent-foreground
  data-disabled:pointer-events-none
  data-disabled:opacity-50

  [&_svg]:pointer-events-none
  [&_svg]:shrink-0
  [&_svg:not([class*='size-'])]:size-4
`;

/**
 * An indent column. It only takes room here; a theme with connector lines draws them in it.
 */
export const treeViewGuideClasses = `
  self-stretch
  shrink-0

  w-5
`;

/**
 * The expander's column: the chevron of a branch, or an empty slot of the same width on a leaf.
 */
export const treeViewToggleClasses = `
  flex
  items-center
  justify-center
  self-stretch
  shrink-0

  w-5

  text-muted-foreground
`;

/**
 * The chevron; the component turns it down while its branch is open.
 */
export const treeViewChevronClasses = 'size-4 transition-transform';

/**
 * The folder or file glyph in front of the label.
 */
export const treeViewIconClasses = 'size-4 text-muted-foreground';

/**
 * The label, cut short with an ellipsis rather than wrapped.
 */
export const treeViewLabelClasses = 'truncate';
