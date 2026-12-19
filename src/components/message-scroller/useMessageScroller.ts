/**
 * The scroll engine of the shadcn-vue message scroller (new-york-v4).
 *
 * It follows the live edge while the reader stays at the bottom, anchors a new turn near the top of
 * the viewport, keeps the reading position when older messages are prepended and reports which
 * edges can still be scrolled to. Departures from the registry source: braces on every branch,
 * a comment on every function and the repository's quote and semicolon style.
 */

import type { ComputedRef, InjectionKey, Ref, ShallowRef } from 'vue';
import {
  computed,
  getCurrentScope,
  inject,
  onMounted,
  onScopeDispose,
  provide,
  shallowRef,
  watch,
} from 'vue';

export type MessageScrollerDefaultScrollPosition = 'start' | 'end' | 'last-anchor';
export type MessageScrollerButtonDirection = 'start' | 'end';
export type MessageScrollerScrollAlign = 'start' | 'center' | 'end' | 'nearest';

export interface MessageScrollerScrollOptions {
  align?: MessageScrollerScrollAlign;
  behavior?: ScrollBehavior;
  scrollMargin?: number;
}

export interface MessageScrollerScrollable {
  start: boolean;
  end: boolean;
}

export interface MessageScrollerVisibilityState {
  currentAnchorId: string | null;
  visibleMessageIds: string[];
}

export interface MessageScrollerProviderProps {
  /** Follows the newest content while the reader is at the bottom. */
  autoScroll?: boolean;
  /** Where the scroller lands when its first messages render. */
  defaultScrollPosition?: MessageScrollerDefaultScrollPosition;
  /** Distance in pixels within which an edge counts as reached. */
  scrollEdgeThreshold?: number;
  /** Pixels of the previous message left visible above an anchored turn. */
  scrollPreviousItemPeek?: number;
  /** Extra offset in pixels applied when scrolling to a message. */
  scrollMargin?: number;
}

const DEFAULT_SCROLL_EDGE_THRESHOLD = 8;
const DEFAULT_SCROLL_PREVIOUS_ITEM_PEEK = 64;
const DEFAULT_SCROLL_MARGIN = 0;
const SCROLL_EPSILON = 0.5;
const AUTOSCROLLING_TIMEOUT = 180;

/**
 * Keys that scroll the focused viewport, treated as the reader taking over.
 */
export const SCROLL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'End', 'Home', 'PageDown', 'PageUp', ' ']);

const EMPTY_SCROLLABLE: MessageScrollerScrollable = { start: false, end: false };
const EMPTY_VISIBLE_IDS: string[] = [];
const EMPTY_VISIBILITY: MessageScrollerVisibilityState = {
  currentAnchorId: null,
  visibleMessageIds: EMPTY_VISIBLE_IDS,
};

type Mode = 'following-bottom' | 'free-scrolling' | 'anchored-to-message' | 'settling-jump';

interface PrependRestore {
  element: HTMLElement;
  viewportTop: number;
}

interface PendingScrollToMessage {
  messageId: string;
  options?: MessageScrollerScrollOptions;
}

/**
 * Compares two scrollable states field by field.
 */
function scrollableEqual(a: MessageScrollerScrollable, b: MessageScrollerScrollable): boolean {
  return a.start === b.start && a.end === b.end;
}

/**
 * Compares two visibility states, including the order of the visible messages.
 */
function visibilityEqual(a: MessageScrollerVisibilityState, b: MessageScrollerVisibilityState): boolean {
  if (a.currentAnchorId !== b.currentAnchorId || a.visibleMessageIds.length !== b.visibleMessageIds.length) {
    return false;
  }

  return a.visibleMessageIds.every((id, index) => id === b.visibleMessageIds[index]);
}

/**
 * Reads a computed CSS length as a number, falling back to zero.
 */
function parseNumber(value: string | null | undefined): number {
  if (!value) {
    return 0;
  }

  const parsed = Number.parseFloat(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Returns an element's block padding at the start and the end.
 */
function getPadding(element: HTMLElement): { start: number; end: number } {
  const style = window.getComputedStyle(element);

  return {
    end: parseNumber(style.paddingBlockEnd || style.paddingBottom),
    start: parseNumber(style.paddingBlockStart || style.paddingTop),
  };
}

/**
 * Returns the padding of the content element that holds the spacer.
 */
function getContentPadding(spacer: HTMLElement | null): { start: number; end: number } {
  const parent = spacer?.parentElement;

  return parent ? getPadding(parent) : { end: 0, start: 0 };
}

/**
 * Returns the row gap between the content's children.
 */
function getRowGap(element: HTMLElement | null): number {
  if (!element) {
    return 0;
  }

  const style = window.getComputedStyle(element);
  const gap = style.rowGap === 'normal' ? style.gap : style.rowGap;

  return parseNumber(gap);
}

/**
 * Lists the rendered children of the content, leaving out the spacer.
 */
function getMessageChildren(content: HTMLElement, spacer: HTMLElement | null): HTMLElement[] {
  return Array.from(content.children).filter(
    (child): child is HTMLElement => child instanceof HTMLElement && child !== spacer,
  );
}

/**
 * Returns an element's offset from the top of the scrollable content.
 */
function getElementOffsetTop(element: HTMLElement, viewport: HTMLElement): number {
  const elementRect = element.getBoundingClientRect();
  const viewportRect = viewport.getBoundingClientRect();

  return elementRect.top - viewportRect.top + viewport.scrollTop;
}

/**
 * Returns an element's offset from the top of the visible viewport.
 */
function getRelativeTop(element: HTMLElement, viewport: HTMLElement): number {
  return element.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
}

/**
 * Measures the height of the messages, without the spacer below them.
 */
function measureContentHeight({
  content,
  spacer,
  viewport,
}: {
  content: HTMLElement;
  spacer: HTMLElement | null;
  viewport: HTMLElement;
}): number {
  const children = getMessageChildren(content, spacer);
  const padding = getPadding(content);
  const viewportRect = viewport.getBoundingClientRect();
  const scrollTop = viewport.scrollTop;
  let height = padding.start + padding.end;

  for (const child of children) {
    const rect = child.getBoundingClientRect();
    height = Math.max(height, rect.bottom - viewportRect.top + scrollTop + padding.end);
  }

  return height;
}

/**
 * Returns the largest scroll offset the element allows.
 */
function maxScrollTop(element: HTMLElement): number {
  return Math.max(0, element.scrollHeight - element.clientHeight);
}

/**
 * Returns the spacer height needed to reach a scroll offset beyond the end of the messages.
 */
function computeSpacerHeight({
  content,
  scrollTop,
  spacer,
  viewport,
}: {
  content: HTMLElement;
  scrollTop: number;
  spacer: HTMLElement | null;
  viewport: HTMLElement;
}): number {
  const contentHeight = measureContentHeight({ content, spacer, viewport });

  return scrollTop + viewport.clientHeight - contentHeight;
}

/**
 * Returns the scroll offset that places an element at the requested alignment.
 */
function computeScrollTopForElement({
  align,
  element,
  scrollMargin,
  spacer,
  viewport,
}: {
  align: MessageScrollerScrollAlign;
  element: HTMLElement;
  scrollMargin: number;
  spacer: HTMLElement | null;
  viewport: HTMLElement;
}): number {
  const offsetTop = getElementOffsetTop(element, viewport);
  const height = element.getBoundingClientRect().height;
  const padding = getContentPadding(spacer);

  if (align === 'center') {
    const available = Math.max(0, viewport.clientHeight - padding.start - padding.end);

    return offsetTop - padding.start - (available - height) / 2 - scrollMargin;
  }
  if (align === 'end') {
    return offsetTop - viewport.clientHeight + height + padding.end + scrollMargin;
  }
  if (align === 'nearest') {
    const bottom = offsetTop + height;
    const visibleTop = viewport.scrollTop + padding.start;
    const visibleBottom = viewport.scrollTop + viewport.clientHeight - padding.end;

    if (offsetTop >= visibleTop && bottom <= visibleBottom) {
      return viewport.scrollTop;
    }

    return offsetTop < visibleTop
      ? offsetTop - padding.start - scrollMargin
      : bottom - viewport.clientHeight + padding.end + scrollMargin;
  }

  return offsetTop - padding.start - scrollMargin;
}

/**
 * Tells whether there is content above or below the visible part of the viewport.
 */
function computeScrollable({
  content,
  scrollEdgeThreshold,
  spacer,
  viewport,
}: {
  content: HTMLElement | null;
  scrollEdgeThreshold: number;
  spacer: HTMLElement | null;
  viewport: HTMLElement | null;
}): MessageScrollerScrollable {
  if (!viewport || !content) {
    return EMPTY_SCROLLABLE;
  }

  const contentHeight = measureContentHeight({ content, spacer, viewport });

  return {
    start: viewport.scrollTop > scrollEdgeThreshold,
    end: contentHeight - viewport.scrollTop - viewport.clientHeight > scrollEdgeThreshold,
  };
}

/**
 * Lists the visible messages and the anchor the reader has scrolled past most recently.
 */
function computeVisibility({
  content,
  scrollMargin,
  scrollPreviousItemPeek,
  spacer,
  viewport,
  visibleMessageIds,
}: {
  content: HTMLElement | null;
  scrollMargin: number;
  scrollPreviousItemPeek: number;
  spacer: HTMLElement | null;
  viewport: HTMLElement | null;
  visibleMessageIds: Set<string>;
}): MessageScrollerVisibilityState {
  if (!content || !viewport) {
    return EMPTY_VISIBILITY;
  }

  const viewportRect = viewport.getBoundingClientRect();
  const anchorLine = viewportRect.top + scrollMargin + scrollPreviousItemPeek;
  const noIntersectionObserver = typeof IntersectionObserver === 'undefined';
  const visible: string[] = [];
  let currentAnchorId: string | null = null;

  for (const child of getMessageChildren(content, spacer)) {
    const messageId = child.dataset.messageId;

    if (!messageId) {
      continue;
    }

    const isAnchor = child.dataset.scrollAnchor === 'true';
    const rect = isAnchor || noIntersectionObserver ? child.getBoundingClientRect() : null;
    const isVisible =
      noIntersectionObserver && rect
        ? rect.bottom > anchorLine && rect.top < viewportRect.bottom
        : visibleMessageIds.has(messageId);

    if (isVisible) {
      visible.push(messageId);
    }
    if (isAnchor && rect && rect.top <= anchorLine + SCROLL_EPSILON) {
      currentAnchorId = messageId;
    }
  }

  return visible.length === 0 && currentAnchorId === null
    ? EMPTY_VISIBILITY
    : { currentAnchorId, visibleMessageIds: visible };
}

/**
 * Returns the first scroll anchor at or after an index.
 */
function findFirstAnchorFrom(elements: HTMLElement[], startIndex: number): HTMLElement | null {
  for (let index = startIndex; index < elements.length; index++) {
    const element = elements[index];

    if (element?.dataset.scrollAnchor === 'true') {
      return element;
    }
  }

  return null;
}

/**
 * Returns the first scroll anchor the engine has not scrolled to yet.
 */
function findFirstUnhandledAnchor(elements: HTMLElement[], handled: WeakSet<HTMLElement>): HTMLElement | null {
  for (const element of elements) {
    if (element.dataset.scrollAnchor === 'true' && !handled.has(element)) {
      return element;
    }
  }

  return null;
}

/**
 * Tells whether more than one scroll anchor appears at or after an index.
 */
function hasMultipleAnchorsFrom(elements: HTMLElement[], startIndex: number): boolean {
  let count = 0;

  for (let index = startIndex; index < elements.length; index++) {
    if (elements[index]?.dataset.scrollAnchor === 'true') {
      count += 1;

      if (count > 1) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Returns the last scroll anchor in the list.
 */
function findLastAnchor(elements: HTMLElement[]): HTMLElement | null {
  for (let index = elements.length - 1; index >= 0; index--) {
    const element = elements[index];

    if (element?.dataset.scrollAnchor === 'true') {
      return element;
    }
  }

  return null;
}

/**
 * Returns the first message that is at least partly inside the viewport.
 */
function findFirstVisibleMessage({
  content,
  spacer,
  viewport,
}: {
  content: HTMLElement;
  spacer: HTMLElement | null;
  viewport: HTMLElement;
}): HTMLElement | null {
  const viewportRect = viewport.getBoundingClientRect();

  for (const child of getMessageChildren(content, spacer)) {
    if (!child.dataset.messageId) {
      continue;
    }

    const rect = child.getBoundingClientRect();

    if (rect.bottom > viewportRect.top && rect.top < viewportRect.bottom) {
      return child;
    }
  }

  return null;
}

export interface MessageScrollerContext {
  autoscrolling: Readonly<ShallowRef<boolean>>;
  scrollable: Readonly<ShallowRef<MessageScrollerScrollable>>;
  scrollableAttr: ComputedRef<string | undefined>;
  visibility: Readonly<ShallowRef<MessageScrollerVisibilityState>>;
  acquireVisibility: () => void;
  releaseVisibility: () => void;
  handleContentChange: () => void;
  handleResize: () => void;
  scrollToEnd: (options?: { behavior?: ScrollBehavior }) => boolean;
  scrollToMessage: (messageId: string, options?: MessageScrollerScrollOptions) => boolean;
  scrollToStart: (options?: { behavior?: ScrollBehavior }) => boolean;
  setContentElement: (element: HTMLElement | null) => void;
  setSpacerElement: (element: HTMLElement | null) => void;
  setViewportElement: (element: HTMLElement | null) => void;
  setPreserveScrollOnPrepend: (value: boolean) => void;
  syncAfterScroll: () => void;
  userScrollIntent: () => void;
}

export type RegisterMessage = (
  messageId: string,
  element: HTMLElement | null,
  previousElement: HTMLElement | null,
) => void;

const CONTEXT_KEY: InjectionKey<MessageScrollerContext> = Symbol('MessageScrollerContext');
const REGISTER_KEY: InjectionKey<RegisterMessage> = Symbol('MessageScrollerRegister');

/**
 * Creates the scroll engine shared by the parts of one message scroller.
 */
function createEngine(props: MessageScrollerProviderProps) {
  /**
   * Reads whether the scroller follows the live edge.
   */
  const autoScroll = (): boolean => props.autoScroll ?? false;

  /**
   * Reads where the scroller lands on its first messages.
   */
  const defaultScrollPosition = (): MessageScrollerDefaultScrollPosition => props.defaultScrollPosition ?? 'end';

  /**
   * Reads the distance within which an edge counts as reached.
   */
  const scrollEdgeThreshold = (): number => props.scrollEdgeThreshold ?? DEFAULT_SCROLL_EDGE_THRESHOLD;

  /**
   * Reads how much of the previous message stays visible above an anchored turn.
   */
  const scrollPreviousItemPeek = (): number => props.scrollPreviousItemPeek ?? DEFAULT_SCROLL_PREVIOUS_ITEM_PEEK;

  /**
   * Reads the extra offset applied when scrolling to a message.
   */
  const scrollMargin = (): number => props.scrollMargin ?? DEFAULT_SCROLL_MARGIN;

  let viewport: HTMLElement | null = null;
  let content: HTMLElement | null = null;
  let spacer: HTMLElement | null = null;
  let spacerGap = 0;
  let spacerHeight = 0;
  let mode: Mode = autoScroll() ? 'following-bottom' : 'free-scrolling';
  let streamingTurn: HTMLElement | null = null;
  let firstItem: HTMLElement | null = null;
  let itemCount = 0;
  let lastScrollTop = 0;
  let defaultScrollPositionApplied = false;
  let preserveScrollOnPrepend = true;
  let prependRestore: PrependRestore | null = null;
  let pendingScrollToMessage: PendingScrollToMessage | null = null;
  let stateFrame: number | null = null;
  let visibilityFrame: number | null = null;
  let pendingScrollFrame: number | null = null;
  let autoscrollingTimeout: number | null = null;
  let visibilityObserver: IntersectionObserver | null = null;
  let visibilityConsumers = 0;
  const messageElements = new Map<string, HTMLElement>();
  const visibleMessageIds = new Set<string>();
  const handledScrollAnchors = new WeakSet<HTMLElement>();

  const autoscrolling = shallowRef(false);
  const scrollable = shallowRef<MessageScrollerScrollable>(EMPTY_SCROLLABLE);
  const visibility = shallowRef<MessageScrollerVisibilityState>(EMPTY_VISIBILITY);
  const scrollableAttr = computed(() => {
    const attr = [scrollable.value.start && 'start', scrollable.value.end && 'end'].filter(Boolean).join(' ');

    return attr || undefined;
  });

  /**
   * Switches between following the bottom and free scrolling from the latest scroll movement.
   */
  function updateModeFromScroll(next: MessageScrollerScrollable): void {
    const scrollTop = viewport?.scrollTop ?? 0;
    const scrolledUp = scrollTop < lastScrollTop - SCROLL_EPSILON;
    lastScrollTop = scrollTop;

    if (autoScroll() && !next.end && mode !== 'settling-jump' && mode !== 'anchored-to-message') {
      mode = 'following-bottom';
    } else if (mode === 'following-bottom' && next.end && scrolledUp && !autoscrolling.value) {
      mode = 'free-scrolling';
    }
  }

  /**
   * Measures the scrollable edges and publishes them when they change.
   */
  function commitScrollState(): void {
    const measured = computeScrollable({
      content,
      scrollEdgeThreshold: scrollEdgeThreshold(),
      spacer,
      viewport,
    });
    updateModeFromScroll(measured);
    const next = mode === 'following-bottom' ? { ...measured, end: false } : measured;

    if (!scrollableEqual(scrollable.value, next)) {
      scrollable.value = next;
    }
  }

  /**
   * Commits the scroll state on the next animation frame, once per frame.
   */
  function scheduleStateCommit(): void {
    if (stateFrame === null) {
      stateFrame = window.requestAnimationFrame(() => {
        stateFrame = null;
        commitScrollState();
      });
    }
  }

  /**
   * Recomputes visibility on the next animation frame while something consumes it.
   */
  function scheduleVisibilitySync(): void {
    if (visibilityConsumers === 0) {
      return;
    }
    if (visibilityFrame === null) {
      visibilityFrame = window.requestAnimationFrame(() => {
        visibilityFrame = null;

        if (visibilityConsumers > 0) {
          const next = computeVisibility({
            content,
            scrollMargin: scrollMargin(),
            scrollPreviousItemPeek: scrollPreviousItemPeek(),
            spacer,
            viewport,
            visibleMessageIds,
          });

          if (!visibilityEqual(visibility.value, next)) {
            visibility.value = next;
          }
        }
      });
    }
  }

  /**
   * Flags a programmatic scroll for a short time so it is not mistaken for the reader's.
   */
  function setAutoscrolling(active: boolean): void {
    if (autoscrollingTimeout !== null) {
      window.clearTimeout(autoscrollingTimeout);
      autoscrollingTimeout = null;
    }
    if (autoscrolling.value !== active) {
      autoscrolling.value = active;
      commitScrollState();
    }
    if (active) {
      autoscrollingTimeout = window.setTimeout(() => {
        autoscrollingTimeout = null;
        autoscrolling.value = false;
        commitScrollState();
      }, AUTOSCROLLING_TIMEOUT);
    }
  }

  /**
   * Sizes the spacer that lets a turn sit at the top while its reply is still short.
   */
  function setSpacerHeight(height: number): void {
    if (!spacer) {
      return;
    }

    const next = Math.max(0, Math.ceil(height));

    if (spacerHeight !== next) {
      spacerHeight = next;
      spacer.hidden = next === 0;
      spacer.style.height = `${next}px`;
      spacer.style.marginTop = next > 0 ? `${-spacerGap}px` : '';
    }
  }

  /**
   * Scrolls the viewport to an offset, committing the state immediately when already there.
   */
  function scrollTo(
    top: number,
    {
      behavior = 'auto',
      autoscrolling: isAutoscrolling = false,
    }: { behavior?: ScrollBehavior; autoscrolling?: boolean } = {},
  ): void {
    if (!viewport) {
      return;
    }

    const target = Math.max(0, top);

    if (Math.abs(viewport.scrollTop - target) <= SCROLL_EPSILON) {
      viewport.scrollTop = target;
      commitScrollState();

      return;
    }
    if (isAutoscrolling) {
      setAutoscrolling(true);
    }

    viewport.scrollTo({ top: target, behavior });
    scheduleStateCommit();
  }

  /**
   * Scrolls to the first message and stops following the bottom.
   */
  function scrollToStart({ behavior = 'auto' }: { behavior?: ScrollBehavior } = {}): boolean {
    if (!viewport) {
      return false;
    }

    setSpacerHeight(0);
    streamingTurn = null;
    mode = 'free-scrolling';
    scrollTo(0, { behavior });
    scheduleVisibilitySync();

    return true;
  }

  /**
   * Scrolls to the newest content and resumes following it when auto-scroll is on.
   */
  function scrollToEnd({ behavior = 'auto' }: { behavior?: ScrollBehavior } = {}): boolean {
    if (!viewport) {
      return false;
    }

    setSpacerHeight(0);
    streamingTurn = null;
    mode = autoScroll() ? 'following-bottom' : 'free-scrolling';
    scrollTo(maxScrollTop(viewport), { autoscrolling: true, behavior });
    scheduleVisibilitySync();

    return true;
  }

  /**
   * Scrolls an element into place, growing the spacer when the content below it is too short.
   */
  function scrollToElement(
    element: HTMLElement,
    { align = 'start', behavior = 'auto', scrollMargin: margin = scrollMargin() }: MessageScrollerScrollOptions = {},
    { keepPreviousPeek = false }: { keepPreviousPeek?: boolean } = {},
  ): boolean {
    if (!content || !viewport || !content.contains(element)) {
      return false;
    }

    const targetScrollTop = computeScrollTopForElement({
      align,
      element,
      scrollMargin: keepPreviousPeek ? margin + scrollPreviousItemPeek() : margin,
      spacer,
      viewport,
    });
    setSpacerHeight(computeSpacerHeight({ content, scrollTop: targetScrollTop, spacer, viewport }));
    prependRestore = { element, viewportTop: getRelativeTop(element, viewport) };
    mode = keepPreviousPeek ? 'anchored-to-message' : 'settling-jump';
    streamingTurn = keepPreviousPeek ? element : null;
    scrollTo(targetScrollTop, { behavior });
    scheduleVisibilitySync();

    return true;
  }

  /**
   * Keeps the anchored turn in place while its reply grows below it.
   */
  function reanchorToAnchoredMessage(): boolean {
    if (!streamingTurn || !streamingTurn.isConnected || mode !== 'anchored-to-message') {
      return false;
    }

    return scrollToElement(streamingTurn, { align: 'start' }, { keepPreviousPeek: true });
  }

  /**
   * Scrolls to a registered message, or remembers the request until the message renders.
   */
  function scrollToMessage(messageId: string, options?: MessageScrollerScrollOptions): boolean {
    const element = messageElements.get(messageId);

    if (element) {
      defaultScrollPositionApplied = true;

      if (scrollToElement(element, options)) {
        pendingScrollToMessage = null;

        return true;
      }

      pendingScrollToMessage = { messageId, options };

      return true;
    }
    if (itemCount === 0) {
      pendingScrollToMessage = { messageId, options };
      defaultScrollPositionApplied = true;

      return true;
    }

    return false;
  }

  /**
   * Performs a remembered scroll to a message once that message is available.
   */
  function flushPendingScrollToMessage(): boolean {
    if (!pendingScrollToMessage) {
      return false;
    }

    const element = messageElements.get(pendingScrollToMessage.messageId);

    if (!element || !scrollToElement(element, pendingScrollToMessage.options)) {
      return false;
    }

    pendingScrollToMessage = null;
    defaultScrollPositionApplied = true;

    return true;
  }

  /**
   * Moves the viewport by the distance prepended content pushed the reference message.
   */
  function applyPrependRestore(): boolean {
    if (!prependRestore || !viewport || !prependRestore.element.isConnected) {
      return false;
    }

    const delta = getRelativeTop(prependRestore.element, viewport) - prependRestore.viewportTop;

    if (Math.abs(delta) <= SCROLL_EPSILON) {
      return false;
    }

    viewport.scrollTop += delta;
    prependRestore.viewportTop = getRelativeTop(prependRestore.element, viewport);
    scheduleStateCommit();
    scheduleVisibilitySync();

    return true;
  }

  /**
   * Records the first visible message and its position, to restore after a prepend.
   */
  function capturePrependAnchor(): void {
    if (!content || !viewport) {
      prependRestore = null;

      return;
    }

    const element = findFirstVisibleMessage({ content, spacer, viewport });
    prependRestore = element ? { element, viewportTop: getRelativeTop(element, viewport) } : null;
  }

  /**
   * Flushes a remembered scroll to a message on the next animation frame.
   */
  function schedulePrependFlush(): void {
    if (pendingScrollFrame === null) {
      pendingScrollFrame = window.requestAnimationFrame(() => {
        pendingScrollFrame = null;

        if (flushPendingScrollToMessage()) {
          capturePrependAnchor();
        }
      });
    }
  }

  /**
   * Places the viewport at its default position the first time messages render.
   */
  function applyDefaultScrollPosition(): boolean {
    if (defaultScrollPositionApplied || itemCount === 0) {
      return false;
    }

    const position = defaultScrollPosition();
    let applied = false;

    if (position === 'last-anchor') {
      const lastAnchor = content && viewport ? findLastAnchor(getMessageChildren(content, spacer)) : null;

      if (!content || !viewport || !lastAnchor) {
        applied = scrollToEnd({ behavior: 'auto' });
      } else {
        const anchorOffset = getElementOffsetTop(lastAnchor, viewport);
        const contentHeight = measureContentHeight({ content, spacer, viewport });
        applied =
          contentHeight - anchorOffset <= viewport.clientHeight
            ? scrollToEnd({ behavior: 'auto' })
            : scrollToElement(lastAnchor, { align: 'start' }, { keepPreviousPeek: true });
      }
    } else {
      applied = position === 'end' ? scrollToEnd({ behavior: 'auto' }) : scrollToStart({ behavior: 'auto' });
    }

    if (applied) {
      defaultScrollPositionApplied = true;

      return true;
    }

    return false;
  }

  /**
   * Reacts to added or removed messages: restores prepends, anchors new turns or follows the end.
   */
  function applyContentChange(children: HTMLElement[], previousCount: number, previousFirst: HTMLElement | null): void {
    if (flushPendingScrollToMessage()) {
      return;
    }
    if (previousCount === 0) {
      if (
        applyDefaultScrollPosition() ||
        (children.length > 0 && autoScroll() && scrollToEnd({ behavior: 'auto' }))
      ) {
        return;
      }

      commitScrollState();
      scheduleVisibilitySync();

      return;
    }

    const previousIndex = previousFirst ? children.indexOf(previousFirst) : -1;

    if (preserveScrollOnPrepend && previousIndex > 0) {
      applyPrependRestore();

      return;
    }
    if (children.length > previousCount) {
      const anchor = findFirstAnchorFrom(children, previousCount);

      if (anchor) {
        if (autoScroll() && mode === 'following-bottom' && hasMultipleAnchorsFrom(children, previousCount)) {
          scrollToEnd({ behavior: 'auto' });

          return;
        }

        scrollToElement(anchor, { align: 'start' }, { keepPreviousPeek: true });
        handledScrollAnchors.add(anchor);

        return;
      }
    }
    if (children.length === previousCount) {
      const anchor = findFirstUnhandledAnchor(children, handledScrollAnchors);

      if (anchor) {
        scrollToElement(anchor, { align: 'start' }, { keepPreviousPeek: true });
        handledScrollAnchors.add(anchor);

        return;
      }
    }
    if (mode === 'following-bottom' && autoScroll()) {
      scrollToEnd({ behavior: 'auto' });
    } else {
      commitScrollState();
      scheduleVisibilitySync();
    }
  }

  /**
   * Re-reads the content's children after a mutation and applies the scroll policy.
   */
  function handleContentChange(): void {
    if (!content) {
      return;
    }

    const children = getMessageChildren(content, spacer);
    const previousCount = itemCount;
    const previousFirst = firstItem;
    itemCount = children.length;
    firstItem = children[0] ?? null;

    applyContentChange(children, previousCount, previousFirst);
    capturePrependAnchor();
  }

  /**
   * Keeps the live edge or the anchored turn in place when the content or viewport resizes.
   */
  function handleResize(): void {
    if (mode === 'following-bottom' && autoScroll()) {
      scrollToEnd({ behavior: 'auto' });

      return;
    }

    const previousSpacerHeight = spacerHeight;

    if (reanchorToAnchoredMessage()) {
      // The reply streaming below the anchor consumes the spacer as it grows. Once the spacer is
      // gone the reply fills the viewport and the reader is at the live edge, so auto-scroll takes
      // over. Requiring the >0 → 0 transition keeps a turn taller than the viewport in place.
      if (autoScroll() && previousSpacerHeight > 0 && spacerHeight === 0) {
        scrollToEnd({ behavior: 'auto' });
      }

      return;
    }

    scheduleStateCommit();
    scheduleVisibilitySync();
  }

  /**
   * Starts observing which registered messages intersect the viewport.
   */
  function observeVisibility(): void {
    if (!viewport || visibilityConsumers === 0) {
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      scheduleVisibilitySync();

      return;
    }
    if (!visibilityObserver) {
      visibilityObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const messageId = (entry.target as HTMLElement).dataset.messageId;

            if (!messageId) {
              continue;
            }
            if (entry.isIntersecting) {
              visibleMessageIds.add(messageId);
            } else {
              visibleMessageIds.delete(messageId);
            }
          }

          scheduleVisibilitySync();
        },
        {
          root: viewport,
          rootMargin: `${-(scrollMargin() + scrollPreviousItemPeek())}px 0px 0px 0px`,
          threshold: [0, 0.01, 0.5, 1],
        },
      );
    }

    messageElements.forEach((element) => {
      visibilityObserver?.observe(element);
    });
    scheduleVisibilitySync();
  }

  /**
   * Stops observing visibility and clears the published state.
   */
  function unobserveVisibility(): void {
    if (visibilityFrame !== null) {
      window.cancelAnimationFrame(visibilityFrame);
      visibilityFrame = null;
    }

    visibilityObserver?.disconnect();
    visibilityObserver = null;
    visibleMessageIds.clear();

    if (!visibilityEqual(visibility.value, EMPTY_VISIBILITY)) {
      visibility.value = EMPTY_VISIBILITY;
    }
  }

  /**
   * Registers a visibility consumer, starting observation for the first one.
   */
  function acquireVisibility(): void {
    visibilityConsumers += 1;

    if (visibilityConsumers === 1) {
      observeVisibility();
    }
  }

  /**
   * Unregisters a visibility consumer, stopping observation after the last one.
   */
  function releaseVisibility(): void {
    visibilityConsumers -= 1;

    if (visibilityConsumers === 0) {
      unobserveVisibility();
    }
  }

  /**
   * Adds or removes a message element from the registry used for jumps and visibility.
   */
  const registerMessage: RegisterMessage = (messageId, element, previousElement) => {
    if (element) {
      messageElements.set(messageId, element);
      visibilityObserver?.observe(element);
      scheduleVisibilitySync();

      if (pendingScrollToMessage?.messageId === messageId) {
        schedulePrependFlush();
      }

      return;
    }
    if (previousElement && messageElements.get(messageId) === previousElement) {
      messageElements.delete(messageId);
      visibleMessageIds.delete(messageId);
      visibilityObserver?.unobserve(previousElement);
      scheduleVisibilitySync();
    }
  };

  /**
   * Hands scrolling back to the reader when they wheel, swipe or use the keyboard.
   */
  function userScrollIntent(): void {
    if (mode === 'following-bottom' || mode === 'anchored-to-message' || mode === 'settling-jump') {
      streamingTurn = null;
      mode = 'free-scrolling';
    }
  }

  /**
   * Attaches the viewport and starts any visibility observation requested before it mounted.
   */
  function setViewportElement(element: HTMLElement | null): void {
    viewport = element;

    if (element) {
      observeVisibility();
    }
  }

  /**
   * Attaches the element that holds the messages.
   */
  function setContentElement(element: HTMLElement | null): void {
    content = element;
  }

  /**
   * Attaches the spacer and reads the gap it must compensate for.
   */
  function setSpacerElement(element: HTMLElement | null): void {
    spacer = element;
    spacerGap = getRowGap(element?.parentElement ?? null);
  }

  /**
   * Turns the preservation of the reading position on prepend on or off.
   */
  function setPreserveScrollOnPrepend(value: boolean): void {
    preserveScrollOnPrepend = value;
  }

  /**
   * Refreshes the scroll state, the visibility and the prepend reference after a scroll.
   */
  function syncAfterScroll(): void {
    commitScrollState();
    scheduleVisibilitySync();
    capturePrependAnchor();
  }

  /**
   * Applies a change of the auto-scroll prop.
   */
  function onAutoScrollChange(): void {
    if (autoScroll() && mode === 'following-bottom' && itemCount > 0) {
      scrollToEnd({ behavior: 'auto' });

      return;
    }

    commitScrollState();
  }

  /**
   * Cancels pending frames and timers and disconnects the observer.
   */
  function destroy(): void {
    if (stateFrame !== null) {
      window.cancelAnimationFrame(stateFrame);
      stateFrame = null;
    }
    if (visibilityFrame !== null) {
      window.cancelAnimationFrame(visibilityFrame);
      visibilityFrame = null;
    }
    if (autoscrollingTimeout !== null) {
      window.clearTimeout(autoscrollingTimeout);
      autoscrollingTimeout = null;
    }
    if (pendingScrollFrame !== null) {
      window.cancelAnimationFrame(pendingScrollFrame);
      pendingScrollFrame = null;
    }

    visibilityObserver?.disconnect();
    visibilityObserver = null;
  }

  const context: MessageScrollerContext = {
    autoscrolling,
    scrollable,
    scrollableAttr,
    visibility,
    acquireVisibility,
    releaseVisibility,
    handleContentChange,
    handleResize,
    scrollToEnd,
    scrollToMessage,
    scrollToStart,
    setContentElement,
    setSpacerElement,
    setViewportElement,
    setPreserveScrollOnPrepend,
    syncAfterScroll,
    userScrollIntent,
  };

  return { context, registerMessage, applyDefaultScrollPosition, onAutoScrollChange, destroy };
}

/**
 * Creates the engine for a scroller and provides it to the parts rendered inside.
 */
export function provideMessageScroller(props: MessageScrollerProviderProps) {
  const engine = createEngine(props);
  provide(CONTEXT_KEY, engine.context);
  provide(REGISTER_KEY, engine.registerMessage);

  watch(
    () => props.autoScroll ?? false,
    () => engine.onAutoScrollChange(),
  );

  onMounted(() => {
    engine.applyDefaultScrollPosition();
    // The viewport attaches in its own onMounted, after the content ran its first change without
    // it. Sync again now that every element is wired up.
    engine.context.syncAfterScroll();
  });

  onScopeDispose(() => engine.destroy());

  return engine;
}

/**
 * Returns the engine of the enclosing scroller, failing outside one.
 */
export function useMessageScrollerContext(): MessageScrollerContext {
  const context = inject(CONTEXT_KEY, null);

  if (!context) {
    throw new Error('useMessageScroller must be used within a MessageScroller.');
  }

  return context;
}

/**
 * Returns the message registry of the enclosing scroller, failing outside one.
 */
export function useMessageScrollerRegister(): RegisterMessage {
  const register = inject(REGISTER_KEY, null);

  if (!register) {
    throw new Error('MessageScrollerItem must be used within a MessageScroller.');
  }

  return register;
}

/**
 * Exposes the scroll commands of the enclosing scroller.
 */
export function useMessageScroller() {
  const { scrollToEnd, scrollToMessage, scrollToStart } = useMessageScrollerContext();

  return { scrollToEnd, scrollToMessage, scrollToStart };
}

/**
 * Exposes whether the enclosing scroller can still scroll towards each edge.
 */
export function useMessageScrollerScrollable(): Ref<MessageScrollerScrollable> {
  const { scrollable } = useMessageScrollerContext();

  return computed(() => scrollable.value);
}

/**
 * Exposes the visible messages and the current anchor, observing them while the caller lives.
 */
export function useMessageScrollerVisibility(): Ref<MessageScrollerVisibilityState> {
  const { acquireVisibility, releaseVisibility, visibility } = useMessageScrollerContext();
  acquireVisibility();

  if (getCurrentScope()) {
    onScopeDispose(releaseVisibility);
  }

  return computed(() => visibility.value);
}
