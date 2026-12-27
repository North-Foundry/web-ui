import { useEventListener, useMutationObserver, useResizeObserver, useScroll } from '@vueuse/core'
import { computed, type ComputedRef, type CSSProperties, onMounted, type Ref, shallowRef } from 'vue'

/** Room kept beside a revealed tab, so an arrow never covers it and part of the next one shows. */
const REVEAL_MARGIN = 48

/** Width of an arrow with the part of the row that fades under it, in pixels. */
const ARROW_WIDTH = 44

/** Room an arrow takes from whole folder tabs, which do not fade under it. */
const ARROW_ROOM = 28

/** How much of the visible width one press of an arrow moves. */
const PAGE_FRACTION = 0.7

/**
 * Pause after which the wheel counts as a new gesture, in milliseconds: a trackpad keeps sending
 * events for a while after the fingers leave it.
 */
const WHEEL_GESTURE_PAUSE = 200

/** Height of a line for the mice that count the wheel in lines, in pixels. */
const WHEEL_LINE = 16

/** Where a row of tabs is scrolled to, and its sizes. */
export type TabsScrollPosition = Pick<HTMLElement, 'scrollLeft' | 'scrollWidth' | 'clientWidth'>

/**
 * Returns how far to move a row so a tab shows with some room beside it, or 0 when it already does.
 * A tab wider than the row shows its start.
 */
export function revealDistance(
  row: Pick<DOMRect, 'left' | 'right'>,
  tab: Pick<DOMRect, 'left' | 'right'>
): number {
  const before = tab.left - REVEAL_MARGIN - row.left
  const after = tab.right + REVEAL_MARGIN - row.right
  if (before < 0) {
    return before
  }
  return Math.max(0, Math.min(after, before))
}

/**
 * Says whether a tab sticks out of the room left between the arrows. One that could never fit in it
 * does not count, or it would never show.
 */
export function isTabCut(
  room: Pick<DOMRect, 'left' | 'right'>,
  tab: Pick<DOMRect, 'left' | 'right'>
): boolean {
  const fits = tab.right - tab.left <= room.right - room.left
  return fits && (tab.left < room.left - 1 || tab.right > room.right + 1)
}

/**
 * Returns how far a turn of the wheel moves the row, or null to leave it to the browser: when it
 * zooms, already moves sideways, or the row has nothing more on that side. A gesture that has moved
 * the row and reaches its end keeps returning a distance, so it does not go on to the page.
 */
export function wheelDistance(
  event: Pick<WheelEvent, 'deltaX' | 'deltaY' | 'deltaMode' | 'ctrlKey'>,
  row: TabsScrollPosition,
  continued: boolean
): number | null {
  if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
    return null
  }
  const furthest = row.scrollWidth - row.clientWidth
  const movable = event.deltaY > 0 ? row.scrollLeft < furthest - 1 : row.scrollLeft > 1
  if (furthest <= 1 || (!movable && !continued)) {
    return null
  }
  // The modes of the DOM: 0 counts pixels, 1 lines and 2 pages.
  const unit = [1, WHEEL_LINE, row.clientWidth][event.deltaMode] ?? 1
  return event.deltaY * unit
}

/**
 * Scrolls a row of tabs sideways: says on which sides tabs are hidden, moves by a page, keeps the
 * active tab in sight and turns a vertical wheel over the row into sideways movement. It does
 * nothing while `enabled` is false.
 *
 * Folder tabs, whose row overlaps the panel, have a frame that looks broken when cut: those that
 * would stick out get `data-cut`, and only whole ones show.
 */
export function useTabsScroll(row: Ref<HTMLElement | undefined>, enabled: () => boolean): {
  hiddenBefore: ComputedRef<boolean>,
  hiddenAfter: ComputedRef<boolean>,
  arrowStyles: Readonly<Ref<{ left: CSSProperties, right: CSSProperties }>>,
  folders: Readonly<Ref<boolean>>,
  scrollPage: (direction: -1 | 1) => void
} {
  const target = computed(() => (enabled() ? row.value : undefined))
  const { arrivedState, measure } = useScroll(target, { offset: { left: 1, right: 1 }, onScroll: markCutTabs })
  const arrowStyles = shallowRef<{ left: CSSProperties, right: CSSProperties }>({ left: {}, right: {} })
  const folders = shallowRef(false)
  let lastWheel = Number.NEGATIVE_INFINITY

  /**
   * Marks the folder tabs that stick out, and clears the mark from every other tab.
   */
  function markCutTabs(): void {
    const element = target.value
    if (!element) {
      return
    }
    const bounds = element.getBoundingClientRect()
    const furthest = element.scrollWidth - element.clientWidth
    const room = {
      left: bounds.left + (element.scrollLeft > 1 ? ARROW_ROOM : 0),
      right: bounds.right - (element.scrollLeft < furthest - 1 ? ARROW_ROOM : 0)
    }
    for (const tab of element.querySelectorAll('[role="tab"]')) {
      tab.toggleAttribute('data-cut', folders.value && isTabCut(room, tab.getBoundingClientRect()))
    }
  }

  /**
   * Moves the row, at once with reduced motion.
   */
  function move(distance: number, animate: boolean): void {
    const smooth = animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.value?.scrollBy({ left: distance, behavior: smooth ? 'smooth' : 'instant' })
  }

  /**
   * Brings the active tab in sight, moving only the row and never the page around it.
   */
  function revealActive(animate: boolean): void {
    const active = target.value?.querySelector('[role="tab"][data-state="active"]')
    if (target.value && active) {
      const distance = revealDistance(target.value.getBoundingClientRect(), active.getBoundingClientRect())
      if (distance !== 0) {
        move(distance, animate)
      }
    }
  }

  /**
   * Reads the row again after its size or its tabs changed.
   */
  function refresh(): void {
    measure()
    if (target.value) {
      // Themes choose these: the arrows take no room, reach over the row's padding up to its ends, and
      // stop above the edge of a panel that the row overlaps. One pixel more covers what a position
      // between two pixels would leave showing.
      const { paddingLeft, paddingRight, marginBottom, columnGap } = getComputedStyle(target.value)
      const overlap = Math.max(0, -Number.parseFloat(marginBottom))
      const inset = `${-ARROW_WIDTH - (Number.parseFloat(columnGap) || 0)}px`
      const shared = { width: `${ARROW_WIDTH}px`, marginBottom: `${overlap}px` }
      folders.value = overlap > 0
      arrowStyles.value = {
        left: { ...shared, left: `calc(-1px - ${paddingLeft})`, marginRight: inset },
        right: { ...shared, right: `calc(-1px - ${paddingRight})`, marginLeft: inset }
      }
    }
    markCutTabs()
    revealActive(false)
  }

  onMounted(refresh)
  useResizeObserver(target, refresh)

  // Tabs come and go, and their labels change, without resizing the row.
  useMutationObserver(target, (changes) => {
    measure()
    markCutTabs()
    if (changes.some((change) => change.type === 'attributes')) {
      revealActive(true)
    }
  }, { subtree: true, childList: true, characterData: true, attributeFilter: ['data-state'] })

  useEventListener(target, 'wheel', (event: WheelEvent) => {
    const continued = event.timeStamp - lastWheel < WHEEL_GESTURE_PAUSE
    const distance = target.value ? wheelDistance(event, target.value, continued) : null
    if (distance !== null) {
      lastWheel = event.timeStamp
      event.preventDefault()
      move(distance, false)
    }
  }, { passive: false })

  return {
    hiddenBefore: computed(() => target.value !== undefined && !arrivedState.left),
    hiddenAfter: computed(() => target.value !== undefined && !arrivedState.right),
    arrowStyles,
    folders,
    /**
     * Shows the tabs hidden on one side.
     */
    scrollPage(direction) {
      move(direction * (target.value?.clientWidth ?? 0) * PAGE_FRACTION, true)
    }
  }
}
