/**
 * Classes and behaviour rules of the chat input, the composer built from `InputGroup`.
 *
 * The group is a three-column grid: leading controls, the textarea, trailing controls. The compact
 * layout keeps all three on one row; the expanded layout gives the textarea the whole first row
 * and moves the controls to a toolbar row below it. Only grid placement and padding change
 * between the two, so the textarea and the controls keep their DOM nodes, focus and selection.
 */
import { type VariantProps, cva } from 'class-variance-authority';

/**
 * The layout the chat input is drawn in.
 */
export type ChatInputLayout = 'compact' | 'expanded';

/**
 * How the layout is chosen: `auto` follows the text, `expanded` pins the expanded layout.
 */
export type ChatInputLayoutMode = 'auto' | 'expanded';

/**
 * The tallest the textarea grows, in rows, before it scrolls.
 */
export const CHAT_INPUT_DEFAULT_MAX_ROWS = 8;

/**
 * Classes added to the group: the grid that places the controls around the textarea. A missing
 * leading slot leaves its `auto` column empty and zero wide.
 */
export const chatInputClasses = `
  grid
  grid-cols-[auto_minmax(0,1fr)_auto]
  items-center

  h-auto
`;

/**
 * Returns the textarea's placement and padding for a layout. Its padding facing a control in the
 * compact layout matches the control's inset from the border, so a leading button sits as far
 * from the text as from the edge. The expanded layout keeps the compact top padding, so the first
 * line of text does not move vertically when the layout changes. Past `maxRows` it scrolls with a
 * thin scrollbar, as the message scroller does.
 */
export const chatInputTextareaVariants = cva(
  `
    min-h-0

    wrap-break-word

    [scrollbar-width:thin]
  `,
  {
    variants: {
      layout: {
        compact: `
          col-start-2
          row-start-1

          py-3
          pr-1.5
        `,
        expanded: `
          col-span-3
          col-start-1
          row-start-1

          px-3
          pt-3
          pb-1.5
        `,
      },
      leading: {
        true: '',
        false: '',
      },
      overflowing: {
        true: 'overflow-y-auto',
        false: 'overflow-y-hidden',
      },
    },
    compoundVariants: [
      { layout: 'compact', leading: true, class: 'pl-1.5' },
      { layout: 'compact', leading: false, class: 'pl-3' },
    ],
    defaultVariants: {
      layout: 'compact',
      leading: false,
      overflowing: false,
    },
  },
);

/**
 * Returns the placement of a group of controls. The controls keep the same inset from the border
 * on every side; in the compact layout the side facing the text has none, because the textarea's
 * own padding provides it. In the expanded layout the trailing controls also cover the empty
 * middle of the toolbar, so a click there focuses the textarea like any passive addon content.
 */
export const chatInputAddonVariants = cva(
  `
    gap-1

    p-1.5

    has-[>button]:m-0
  `,
  {
    variants: {
      side: {
        leading: 'col-start-1',
        trailing: '',
      },
      layout: {
        compact: 'row-start-1',
        expanded: 'row-start-2',
      },
    },
    compoundVariants: [
      { side: 'leading', layout: 'compact', class: 'pr-0' },
      { side: 'trailing', layout: 'compact', class: 'col-start-3 pl-0' },
      {
        side: 'trailing',
        layout: 'expanded',
        class: `
          col-span-2
          col-start-2
          justify-end
        `,
      },
    ],
    defaultVariants: {
      side: 'leading',
      layout: 'compact',
    },
  },
);

export type ChatInputTextareaVariants = VariantProps<typeof chatInputTextareaVariants>;
export type ChatInputAddonVariants = VariantProps<typeof chatInputAddonVariants>;

/**
 * Returns whether the automatic layout is expanded after a measurement.
 *
 * The layout changes only on edges: it expands when the text starts needing more than one row at
 * the compact width and collapses when it stops needing them. Both tests use the compact width,
 * whatever the current layout, so the wider text area of the expanded layout can never make the
 * text fit and collapse it again. Before the first measurement the current state, the initial
 * layout, is kept unless the text already needs several rows.
 */
export function nextAutoExpanded(
  expanded: boolean,
  previousMultiline: boolean | undefined,
  multiline: boolean,
): boolean {
  if (previousMultiline === undefined) {
    return expanded || multiline;
  } else if (multiline && !previousMultiline) {
    return true;
  } else if (!multiline && previousMultiline) {
    return false;
  }
  return expanded;
}

/**
 * The state that decides whether a message can be submitted.
 */
export interface ChatInputSubmitState {
  value: string;
  disabled: boolean;
  readonly: boolean;
  loading: boolean;
  allowEmptySubmit: boolean;
}

/**
 * Returns whether the message can be submitted: the field is editable, no reply is being
 * generated, and the text holds more than whitespace unless empty messages are allowed.
 */
export function canSubmitMessage(state: ChatInputSubmitState): boolean {
  if (state.disabled || state.readonly || state.loading) {
    return false;
  }
  return state.allowEmptySubmit || state.value.trim().length > 0;
}

/**
 * The keyboard event fields that decide what Enter does.
 */
export type ChatInputKeyEvent = Pick<
  KeyboardEvent,
  'key' | 'shiftKey' | 'altKey' | 'ctrlKey' | 'metaKey' | 'isComposing' | 'keyCode'
>;

/**
 * Returns whether a key press asks to submit. Enter submits when `submitOnEnter` is on, and
 * Ctrl+Enter or Cmd+Enter always do. Shift+Enter and Alt+Enter keep inserting a new line, and an
 * Enter that confirms an input method composition never submits: Safari reports that one with
 * `isComposing` off but `keyCode` 229.
 */
export function isSubmitKey(event: ChatInputKeyEvent, submitOnEnter: boolean): boolean {
  if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) {
    return false;
  } else if (event.ctrlKey || event.metaKey) {
    return true;
  } else if (event.shiftKey || event.altKey) {
    return false;
  }
  return submitOnEnter;
}

/**
 * Returns the row limits as whole numbers of at least one, with the maximum never below the
 * minimum.
 */
export function resolveRows(minRows: number, maxRows: number): { min: number; max: number } {
  const min = Number.isFinite(minRows) ? Math.max(1, Math.floor(minRows)) : 1;
  const max = Number.isFinite(maxRows) ? Math.max(min, Math.floor(maxRows)) : Math.max(min, CHAT_INPUT_DEFAULT_MAX_ROWS);
  return { min, max };
}
