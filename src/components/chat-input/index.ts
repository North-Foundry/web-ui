/**
 * The chat input: a message composer that grows with its text, with its variants, behaviour
 * rules and types.
 *
 * @packageDocumentation
 */

export { default as ChatInput } from './ChatInput.vue';
export {
  CHAT_INPUT_DEFAULT_MAX_ROWS,
  type ChatInputAddonVariants,
  type ChatInputKeyEvent,
  type ChatInputLayout,
  type ChatInputLayoutMode,
  type ChatInputSubmitState,
  type ChatInputTextareaVariants,
  canSubmitMessage,
  chatInputAddonVariants,
  chatInputClasses,
  chatInputTextareaVariants,
  isSubmitKey,
  nextAutoExpanded,
  resolveRows,
} from './ChatInput';
