/**
 * Sizes the chat input's textarea to its text and chooses between the compact and expanded
 * layouts.
 *
 * Text is measured in a hidden mirror textarea that copies the real one's typography, so the real
 * textarea is never collapsed to `height: auto` to read its `scrollHeight`: its scroll position,
 * caret and selection are left alone, and the only write to it is the final height. The layout is
 * always judged at the width the text would have in the compact layout, which is what keeps the
 * two layouts from flipping back and forth.
 *
 * Nothing here touches the DOM before mount, so server rendering is safe.
 */
import { type ComputedRef, type Ref, computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

import { nextAutoExpanded } from './ChatInput';

/**
 * The elements the composable measures.
 */
export interface ChatInputSizeTarget {
  group: () => HTMLElement | null | undefined;
  textarea: () => HTMLTextAreaElement | null | undefined;
  addons: () => HTMLElement[];
}

/**
 * What the composable reads from the component.
 */
export interface ChatInputSizeOptions {
  value: () => string;
  placeholder: () => string | undefined;
  /** True while the expanded layout is pinned by the `layout` prop. */
  pinned: () => boolean;
  /** The layout of the automatic mode before the first measurement. */
  defaultExpanded: boolean;
  rows: () => { min: number; max: number };
}

/**
 * The layout state and the measurement entry point.
 */
export interface ChatInputSize {
  expanded: ComputedRef<boolean>;
  overflowing: Ref<boolean>;
  update: () => void;
}

/**
 * Typography and wrapping properties the mirror copies from the textarea. Box properties are left
 * out: the mirror measures a content box of an explicit width with no padding or border.
 */
const MIRRORED_PROPERTIES = [
  'font-family',
  'font-size',
  'font-style',
  'font-weight',
  'font-stretch',
  'font-variant',
  'font-feature-settings',
  'font-variation-settings',
  'font-kerning',
  'letter-spacing',
  'word-spacing',
  'line-height',
  'text-transform',
  'text-indent',
  'text-rendering',
  'tab-size',
  'white-space',
  'word-break',
  'overflow-wrap',
  'hyphens',
  'direction',
] as const;

/**
 * Layout of the mirror: out of view, out of the accessibility tree and unable to take the pointer,
 * with a zero-height content box so its `scrollHeight` is the height of the text alone.
 */
const MIRROR_STYLE = `
  position: absolute;
  top: 0;
  left: 0;
  z-index: -1;
  visibility: hidden;
  pointer-events: none;
  overflow: hidden;
  box-sizing: content-box;
  height: 0;
  min-height: 0;
  max-height: none;
  padding: 0;
  border: 0;
  resize: none;
`;

/**
 * Returns a CSS length in pixels, or zero when it is not one.
 */
function pixels(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Returns the line height in pixels from a computed style, which may report it in pixels, as a
 * unitless factor of the font size, or as `normal`.
 */
export function lineHeightOf(style: Pick<CSSStyleDeclaration, 'lineHeight' | 'fontSize'>): number {
  const fontSize = pixels(style.fontSize) || 16;
  const lineHeight = Number.parseFloat(style.lineHeight);
  if (!Number.isFinite(lineHeight)) {
    return fontSize * 1.2;
  } else if (style.lineHeight.trim().endsWith('px')) {
    return lineHeight;
  }
  return lineHeight * fontSize;
}

/**
 * Returns the width of an addon's content, without its padding: its child elements and the gaps
 * between them. It does not depend on the layout, unlike the addon's own box.
 */
function contentWidthOf(addon: HTMLElement): number {
  const children = Array.from(addon.children) as HTMLElement[];
  if (children.length === 0) {
    return 0;
  }
  const gap = pixels(getComputedStyle(addon).columnGap);
  return children.reduce((width, child) => width + child.offsetWidth, 0) + gap * (children.length - 1);
}

/**
 * Keeps the chat input's height and layout in step with its text, its width and its fonts.
 */
export function useChatInputSize(target: ChatInputSizeTarget, options: ChatInputSizeOptions): ChatInputSize {
  const autoExpanded = ref(options.defaultExpanded);
  const expanded = computed(() => options.pinned() || autoExpanded.value);
  const overflowing = ref(false);

  /** Whether the text needed several rows at the compact width at the last measurement. */
  let previousMultiline: boolean | undefined;
  /**
   * The width the compact layout leaves to everything but the text, measured the last time the
   * compact layout was on screen, with the controls' content width at that time.
   */
  let compactGeometry: { reserve: number; controls: number } | undefined;
  let mirror: HTMLTextAreaElement | undefined;
  let observer: ResizeObserver | undefined;
  let frame = 0;
  const observed = new Set<Element>();
  const widths = new WeakMap<Element, number>();

  /**
   * Returns the mirror, creating it on first use, with the textarea's current typography.
   */
  function mirrorOf(style: CSSStyleDeclaration): HTMLTextAreaElement {
    if (!mirror) {
      mirror = document.createElement('textarea');
      mirror.setAttribute('aria-hidden', 'true');
      mirror.setAttribute('tabindex', '-1');
      mirror.setAttribute('data-slot', 'chat-input-measure');
      mirror.readOnly = true;
      document.body.appendChild(mirror);
    }
    mirror.style.cssText = MIRROR_STYLE;
    for (const property of MIRRORED_PROPERTIES) {
      mirror.style.setProperty(property, style.getPropertyValue(property));
    }
    return mirror;
  }

  /**
   * Returns the height `text` takes when wrapped to `width` pixels.
   */
  function measure(probe: HTMLTextAreaElement, text: string, width: number, lineHeight: number): number {
    if (!text) {
      return lineHeight;
    }
    probe.style.width = `${Math.max(width, 0)}px`;
    probe.value = text;
    return probe.scrollHeight;
  }

  /**
   * Returns the width the compact layout leaves for the text. With no compact measurement yet, as
   * when the input starts expanded, it uses the controls' current padding, which is never smaller
   * than their compact one, so the guess errs towards staying expanded.
   */
  function compactTextWidth(group: HTMLElement, addons: HTMLElement[], textPadding: number): number {
    const controls = addons.reduce((width, addon) => width + contentWidthOf(addon), 0);
    if (compactGeometry) {
      return group.clientWidth - compactGeometry.reserve - (controls - compactGeometry.controls);
    }
    const padding = addons.reduce((width, addon) => {
      const style = getComputedStyle(addon);
      return width + pixels(style.paddingLeft) + pixels(style.paddingRight);
    }, 0);
    return group.clientWidth - controls - padding - textPadding;
  }

  /**
   * Starts observing controls that appeared since the last measurement and stops observing the
   * ones that left.
   */
  function observeElements(elements: Element[]): void {
    if (!observer) {
      return;
    }
    for (const element of observed) {
      if (!elements.includes(element)) {
        observer.unobserve(element);
        observed.delete(element);
      }
    }
    for (const element of elements) {
      if (!observed.has(element)) {
        observer.observe(element);
        observed.add(element);
      }
    }
  }

  /**
   * Measures the text, picks the layout and sets the textarea's height. When the layout changes,
   * the height is measured again once the new layout is rendered; a second change in a row, which
   * the edge rule should rule out, settles on the expanded layout rather than looping.
   */
  function update(afterLayoutChange = false): void {
    const group = target.group();
    const field = target.textarea();
    if (!group || !field || !group.isConnected || group.clientWidth === 0) {
      return;
    }

    const addons = target.addons();
    observeElements([group, field, ...addons]);

    const style = getComputedStyle(field);
    const lineHeight = lineHeightOf(style);
    const paddingX = pixels(style.paddingLeft) + pixels(style.paddingRight);
    const boxY = pixels(style.paddingTop) + pixels(style.paddingBottom)
      + pixels(style.borderTopWidth) + pixels(style.borderBottomWidth);
    const probe = mirrorOf(style);
    const text = options.value();

    if (!expanded.value) {
      compactGeometry = {
        reserve: group.clientWidth - (field.clientWidth - paddingX),
        controls: addons.reduce((width, addon) => width + contentWidthOf(addon), 0),
      };
    }

    const multiline = measure(probe, text, compactTextWidth(group, addons, paddingX), lineHeight) > lineHeight * 1.5;
    const wasExpanded = expanded.value;
    const nextExpanded = nextAutoExpanded(autoExpanded.value, previousMultiline, multiline);
    previousMultiline = multiline;

    if (afterLayoutChange && !options.pinned() && nextExpanded !== wasExpanded) {
      autoExpanded.value = true;
    } else {
      autoExpanded.value = nextExpanded;
    }

    if (expanded.value !== wasExpanded) {
      void nextTick(() => update(true));
      return;
    }

    const { min, max } = options.rows();
    const minHeight = (expanded.value ? min : 1) * lineHeight;
    const maxHeight = max * lineHeight;
    const textHeight = measure(probe, text || options.placeholder() || '', field.clientWidth - paddingX, lineHeight);
    const height = Math.min(Math.max(textHeight, minHeight), maxHeight);

    field.style.height = `${Math.ceil(height + boxY)}px`;
    overflowing.value = textHeight > maxHeight + 1;

    if (overflowing.value && document.activeElement === field && field.selectionEnd === field.value.length) {
      field.scrollTop = field.scrollHeight;
    }
  }

  /**
   * Measures again on the next frame, once, however many times it is asked. Used for changes that
   * do not come from typing, such as a resized container or a loaded font.
   */
  function schedule(): void {
    if (frame) {
      return;
    }
    frame = requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  }

  onMounted(() => {
    observer = new ResizeObserver((entries) => {
      let changed = false;
      for (const entry of entries) {
        const width = entry.contentRect.width;
        if (widths.get(entry.target) !== width) {
          widths.set(entry.target, width);
          changed = true;
        }
      }
      if (changed) {
        schedule();
      }
    });
    update();
    document.fonts?.addEventListener('loadingdone', schedule);
    void document.fonts?.ready.then(schedule);
  });

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    frame = 0;
    observer?.disconnect();
    observer = undefined;
    observed.clear();
    document.fonts?.removeEventListener('loadingdone', schedule);
    mirror?.remove();
    mirror = undefined;
  });

  return { expanded, overflowing, update: () => update() };
}
