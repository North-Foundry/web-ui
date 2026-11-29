import { defineComponent, type PropType } from 'vue';
import { injectCalendar } from './context';

/**
 * Renders one of the `CalendarRoot` slots from deep inside the calendar, falling back to its own
 * default content when the host did not supply that slot.
 */
export const CalendarSlotOutlet = defineComponent({
  name: 'CalendarSlotOutlet',
  props: {
    name: { type: String, required: true },
    scope: { type: Object as PropType<Record<string, unknown>>, default: () => ({}) },
  },
  /**
   * Resolves the host slot on every render, so slots added later are picked up.
   */
  setup(props, { slots }) {
    const calendar = injectCalendar();
    return () => {
      const slot = calendar?.slots[props.name];
      return slot ? slot(props.scope) : slots.default?.();
    };
  },
});

/**
 * Tests whether the host supplied a `CalendarRoot` slot.
 */
export function hasCalendarSlot(name: string): boolean {
  return Boolean(injectCalendar()?.slots[name]);
}
