/**
 * The shadcn-vue message scroller: a chat thread that follows new messages, anchors new turns and
 * keeps the reading position, with its composables and types.
 *
 * @packageDocumentation
 */

export { default as MessageScroller } from './MessageScroller.vue';
export { default as MessageScrollerButton } from './MessageScrollerButton.vue';
export { default as MessageScrollerContent } from './MessageScrollerContent.vue';
export { default as MessageScrollerItem } from './MessageScrollerItem.vue';
export { default as MessageScrollerProvider } from './MessageScrollerProvider.vue';
export { default as MessageScrollerViewport } from './MessageScrollerViewport.vue';
export {
  type MessageScrollerButtonDirection,
  type MessageScrollerDefaultScrollPosition,
  type MessageScrollerProviderProps,
  type MessageScrollerScrollable,
  type MessageScrollerScrollAlign,
  type MessageScrollerScrollOptions,
  type MessageScrollerVisibilityState,
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
} from './useMessageScroller';
